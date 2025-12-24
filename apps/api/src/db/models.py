from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.sql import func
from .session import Base

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    image_name = Column(String(255), nullable=False)
    top1_label = Column(String(255), nullable=False)
    top1_score = Column(Float, nullable=False)

    # store topK as JSON string for simplicity (SQLite friendly)
    topk_json = Column(Text, nullable=False)
