import os
from pathlib import Path

os.environ.setdefault("LOCAL_RANK", "0")

from fastapi import FastAPI
from dotenv import load_dotenv

from src.db.session import Base, engine
from src.utils.labels import load_labels
from src.services.swinv2_loader import load_swinv2_msrepo

load_dotenv()

app = FastAPI(title="SwinV2 Fish API", version="0.1.0")

# API root: .../apps/api  (works both local and in Docker)
API_ROOT = Path(__file__).resolve().parents[1]

# global state
app_state = {
    "model": None,
    "img_size": None,
    "labels": [],
}


def _path_from_env(env_key: str, default_path: Path) -> str:
    """
    Returns a string path. If env var is set, use it.
    If it's relative, resolve relative to API_ROOT.
    """
    v = os.getenv(env_key)
    if v:
        p = Path(v)
        return str(p if p.is_absolute() else (API_ROOT / p))
    return str(default_path)


@app.on_event("startup")
def startup():
    # 1) DB tables
    Base.metadata.create_all(bind=engine)

    # 2) Default paths (API-root relative)
    default_repo_dir = API_ROOT / "vendor" / "Swin-Transformer"
    default_cfg_path = API_ROOT / "models" / "swinv2_base_patch4_window12to24_192to384_22kto1k_ft.yaml"
    default_ckpt_path = API_ROOT / "models" / "ckpt_epoch_23.pth"
    default_labels_path = API_ROOT / "assets" / "labels.txt"

    # 3) Allow overriding via env vars (absolute or relative-to-API_ROOT)
    repo_dir = _path_from_env("MODEL_REPO_DIR", default_repo_dir)
    cfg_path = _path_from_env("MODEL_CFG_PATH", default_cfg_path)
    ckpt_path = _path_from_env("MODEL_CKPT_PATH", default_ckpt_path)
    labels_path = _path_from_env("LABELS_PATH", default_labels_path)

    # 4) Load labels
    labels = load_labels(labels_path)

    # 5) Load model (CPU)
    model, config = load_swinv2_msrepo(
        ms_repo_dir=repo_dir,
        cfg_path=cfg_path,
        ckpt_path=ckpt_path,
        device="cpu",
        # If your loader supports it, set num_classes=86 to avoid head mismatch:
        # num_classes=86,
    )

    app_state["model"] = model
    app_state["img_size"] = int(config.DATA.IMG_SIZE)
    app_state["labels"] = labels


# Routers (mounted under /api)
from src.api.routes.health import router as health_router
from src.api.routes.predict import router as predict_router
from src.api.routes.history import router as history_router
from src.api.routes.labels import router as labels_router

app.include_router(health_router, prefix="/api", tags=["health"])
app.include_router(predict_router, prefix="/api", tags=["predict"])
app.include_router(history_router, prefix="/api", tags=["history"])
app.include_router(labels_router, prefix="/api", tags=["labels"])
