from io import BytesIO
from fastapi import APIRouter, File, UploadFile
from PIL import Image

from src.main import app_state
from src.db.session import SessionLocal
from src.db.crud import create_prediction
from src.services.swinv2_infer import predict_topk

router = APIRouter()

@router.post("/predict")
async def predict(file: UploadFile = File(...), topk: int = 5):
    raw = await file.read()
    img = Image.open(BytesIO(raw))

    model = app_state["model"]
    img_size = app_state["img_size"]
    labels = app_state["labels"]

    result = predict_topk(model=model, img_size=img_size, pil_img=img, labels=labels, topk=topk)

    # Save to DB (small SQLite)
    db = SessionLocal()
    try:
        create_prediction(
            db=db,
            image_name=file.filename or "uploaded",
            top1_label=result["top1"]["label"],
            top1_score=result["top1"]["score"],
            topk=result["topK"],
        )
    finally:
        db.close()

    return result
