from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s
from ..services import installment_monthly

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/installments")
def list_inst(db: Session = Depends(get_db)):
    items = db.query(m.Installment).all()
    out = []
    for i in items:
        d = s.InstallmentOut.model_validate(i).model_dump()
        d["monthly_plan"] = installment_monthly(i)
        out.append(d)
    return out

@router.post("/installments", response_model=s.InstallmentOut)
def create_inst(payload: s.InstallmentIn, db: Session = Depends(get_db)):
    i = m.Installment(**payload.dict()); db.add(i); db.commit(); db.refresh(i); return i

@router.put("/installments/{id}", response_model=s.InstallmentOut)
def update_inst(id: int, payload: s.InstallmentIn, db: Session = Depends(get_db)):
    i = db.query(m.Installment).get(id)
    if not i: raise HTTPException(404)
    for k, v in payload.dict().items(): setattr(i, k, v)
    db.commit(); db.refresh(i); return i

@router.delete("/installments/{id}")
def delete_inst(id: int, db: Session = Depends(get_db)):
    i = db.query(m.Installment).get(id)
    if i: db.delete(i); db.commit()
    return {"ok": True}

@router.post("/installments/{id}/pay", response_model=s.InstallmentOut)
def pay_inst(id: int, db: Session = Depends(get_db)):
    i = db.query(m.Installment).get(id)
    if not i: raise HTTPException(404)
    plan = installment_monthly(i)
    amount = min(plan["monthly"], i.remaining_amount)
    tx = m.Transaction(
        date=__import__("datetime").date.today(), amount=amount, currency=i.currency,
        kind="expense", account_id=i.account_id, category_id=i.category_id,
        comment=f"[installment] {i.name}", source="installment", source_id=i.id,
    )
    db.add(tx)
    i.remaining_amount -= amount
    if i.remaining_amount <= 0: i.active = False
    db.commit(); db.refresh(i); return i