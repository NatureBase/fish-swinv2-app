from fastapi import APIRouter
from src.main import app_state

router = APIRouter()

@router.get("/labels")
def labels():
    return {"count": len(app_state["labels"]), "labels": app_state["labels"]}
