import torch
from PIL import Image
from torchvision import transforms

IMAGENET_MEAN = (0.485, 0.456, 0.406)
IMAGENET_STD  = (0.229, 0.224, 0.225)

def build_transform(img_size: int):
    return transforms.Compose([
        transforms.Resize((img_size, img_size)),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])

@torch.inference_mode()
def predict_topk(model, img_size: int, pil_img: Image.Image, labels: list[str], topk: int = 5):
    x = build_transform(img_size)(pil_img.convert("RGB")).unsqueeze(0)  # (1,3,H,W)

    logits = model(x)  # (1,C)
    probs = torch.softmax(logits, dim=1)[0]  # (C,)

    k = min(int(topk), probs.shape[0])
    scores, idx = torch.topk(probs, k=k)

    topk_list = [
        {"label": labels[int(i)], "score": float(s)}
        for s, i in zip(scores, idx)
    ]
    return {
        "top1": topk_list[0],
        "topK": topk_list
    }
