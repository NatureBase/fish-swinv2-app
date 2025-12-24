import os
import sys
from types import SimpleNamespace
from collections import OrderedDict

import torch

def _strip_prefix(state_dict: dict, prefix: str) -> dict:
    if not any(k.startswith(prefix) for k in state_dict.keys()):
        return state_dict
    return OrderedDict((k.replace(prefix, "", 1), v) for k, v in state_dict.items())

def load_swinv2_msrepo(
    ms_repo_dir: str,
    cfg_path: str,
    ckpt_path: str,
    device: str = "cpu",
):
    ms_repo_dir = os.path.abspath(ms_repo_dir)
    cfg_path = os.path.abspath(cfg_path)
    ckpt_path = os.path.abspath(ckpt_path)

    if ms_repo_dir not in sys.path:
        sys.path.insert(0, ms_repo_dir)

    from config import get_config
    from models import build_model

    # Microsoft repo expects args.opts to exist (can be None or [])
    args = SimpleNamespace(
        cfg=cfg_path,
        opts=["MODEL.NUM_CLASSES", "86"],
        batch_size=1,
        data_path="",
        zip=False,
        cache_mode="part",
        pretrained="",
        resume="",
        accumulation_steps=0,
        use_checkpoint=False,
        amp_opt_level="O1",
        output=".",
        tag="infer",
        eval=True,
        throughput=False,
        local_rank=0,
    )

    os.environ.setdefault("LOCAL_RANK", "0")
    print("DEBUG LOCAL_RANK =", os.environ.get("LOCAL_RANK"))

    config = get_config(args)
    model = build_model(config)
    model.to(device)

    ckpt = torch.load(ckpt_path, map_location=device, weights_only=False)
    if "model" not in ckpt:
        raise KeyError("Checkpoint does not contain key 'model'. Did you load the right .pth?")

    state_dict = ckpt["model"]

    # Handle DDP/DataParallel prefix
    state_dict = _strip_prefix(state_dict, "module.")
    # Sometimes checkpoints store 'model.xxx'
    state_dict = _strip_prefix(state_dict, "model.")

    model.load_state_dict(state_dict, strict=True)
    model.eval()

    return model, config
