from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/wishes", response_model=list[s.WishOut])
def list_wishes(db: Session = Depends(get_db)):
    return db.query(m.Wish).order_by(m.Wish.priority.desc(), m.Wish.id.desc()).all()

@router.post("/wishes", response_model=s.WishOut)
def create_wish(payload: s.WishIn, db: Session = Depends(get_db)):
    w = m.Wish(**payload.dict()); db.add(w); db.commit(); db.refresh(w); return w

@router.put("/wishes/{id}", response_model=s.WishOut)
def update_wish(id: int, payload: s.WishIn, db: Session = Depends(get_db)):
    w = db.query(m.Wish).get(id)
    if not w: raise HTTPException(404)
    for k, v in payload.dict().items(): setattr(w, k, v)
    db.commit(); db.refresh(w); return w

@router.delete("/wishes/{id}")
def delete_wish(id: int, db: Session = Depends(get_db)):
    w = db.query(m.Wish).get(id)
    if w: db.delete(w); db.commit()
    return {"ok": True}