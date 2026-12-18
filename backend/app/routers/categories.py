from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/categories", response_model=list[s.CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(m.Category).all()

@router.post("/categories", response_model=s.CategoryOut)
def create_category(payload: s.CategoryIn, db: Session = Depends(get_db)):
    c = m.Category(**payload.dict()); db.add(c); db.commit(); db.refresh(c); return c

@router.put("/categories/{id}", response_model=s.CategoryOut)
def update_category(id: int, payload: s.CategoryIn, db: Session = Depends(get_db)):
    c = db.query(m.Category).get(id)
    if not c: raise HTTPException(404)
    for k, v in payload.dict().items(): setattr(c, k, v)
    db.commit(); db.refresh(c); return c

@router.delete("/categories/{id}")
def delete_category(id: int, db: Session = Depends(get_db)):
    c = db.query(m.Category).get(id)
    if c: db.delete(c); db.commit()
    return {"ok": True}