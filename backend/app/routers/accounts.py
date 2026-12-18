from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/accounts", response_model=list[s.AccountOut])
def list_accounts(db: Session = Depends(get_db)):
    return db.query(m.Account).all()

@router.post("/accounts", response_model=s.AccountOut)
def create_account(payload: s.AccountIn, db: Session = Depends(get_db)):
    a = m.Account(**payload.dict()); db.add(a); db.commit(); db.refresh(a); return a

@router.put("/accounts/{id}", response_model=s.AccountOut)
def update_account(id: int, payload: s.AccountIn, db: Session = Depends(get_db)):
    a = db.query(m.Account).get(id)
    if not a: raise HTTPException(404)
    for k, v in payload.dict().items(): setattr(a, k, v)
    db.commit(); db.refresh(a); return a

@router.delete("/accounts/{id}")
def delete_account(id: int, db: Session = Depends(get_db)):
    a = db.query(m.Account).get(id)
    if a: db.delete(a); db.commit()
    return {"ok": True}