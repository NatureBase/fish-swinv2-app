import json
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from src.db.session import SessionLocal
from src.db.crud import list_predictions
from src.db.crud import clear_predictions

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/predictions")
def predictions(
    limit: int = Query(50, ge=1, le=500),
    db: Session = Depends(get_db),
):
    rows = list_predictions(db, limit=limit)
    return [
        {
            "id": r.id,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "image_name": r.image_name,
            "top1_label": r.top1_label,
            "top1_score": r.top1_score,
            "topK": json.loads(r.topk_json),
        }
        for r in rows
    ]

@router.delete("/predictions")
def delete_predictions(db: Session = Depends(get_db)):
    clear_predictions(db)
    return {"status": "ok"}