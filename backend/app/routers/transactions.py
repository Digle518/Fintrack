from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/transactions", response_model=list[s.TransactionOut])
def list_tx(
    db: Session = Depends(get_db),
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
    category_id: Optional[int] = Query(None),
    account_id: Optional[int] = Query(None),
    kind: Optional[str] = Query(None),
):
    q = db.query(m.Transaction)
    if date_from: q = q.filter(m.Transaction.date >= date_from)
    if date_to: q = q.filter(m.Transaction.date <= date_to)
    if category_id: q = q.filter(m.Transaction.category_id == category_id)
    if account_id: q = q.filter(m.Transaction.account_id == account_id)
    if kind: q = q.filter(m.Transaction.kind == kind)
    return q.order_by(m.Transaction.date.desc(), m.Transaction.id.desc()).all()

@router.post("/transactions", response_model=s.TransactionOut)
def create_tx(payload: s.TransactionIn, db: Session = Depends(get_db)):
    t = m.Transaction(**payload.dict(), source="manual"); db.add(t); db.commit(); db.refresh(t); return t

@router.put("/transactions/{id}", response_model=s.TransactionOut)
def update_tx(id: int, payload: s.TransactionIn, db: Session = Depends(get_db)):
    t = db.query(m.Transaction).get(id)
    if not t: raise HTTPException(404)
    for k, v in payload.dict().items(): setattr(t, k, v)
    db.commit(); db.refresh(t); return t

@router.delete("/transactions/{id}")
def delete_tx(id: int, db: Session = Depends(get_db)):
    t = db.query(m.Transaction).get(id)
    if t: db.delete(t); db.commit()
    return {"ok": True}

@router.get("/transfers", response_model=list[s.TransferOut])
def list_transfers(db: Session = Depends(get_db)):
    return db.query(m.Transfer).order_by(m.Transfer.date.desc()).all()

@router.post("/transfers", response_model=s.TransferOut)
def create_transfer(payload: s.TransferIn, db: Session = Depends(get_db)):
    t = m.Transfer(**payload.dict()); db.add(t); db.commit(); db.refresh(t); return t

@router.delete("/transfers/{id}")
def delete_transfer(id: int, db: Session = Depends(get_db)):
    t = db.query(m.Transfer).get(id)
    if t: db.delete(t); db.commit()
    return {"ok": True}