import json
from sqlalchemy.orm import Session
from .models import Prediction

def create_prediction(
    db: Session,
    image_name: str,
    top1_label: str,
    top1_score: float,
    topk: list[dict],
):
    row = Prediction(
        image_name=image_name,
        top1_label=top1_label,
        top1_score=float(top1_score),
        topk_json=json.dumps(topk, ensure_ascii=False),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row

def list_predictions(db: Session, limit: int = 50):
    return db.query(Prediction).order_by(Prediction.id.desc()).limit(limit).all()

def clear_predictions(db: Session):
    db.query(Prediction).delete()
    db.commit()
