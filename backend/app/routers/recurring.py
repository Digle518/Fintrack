from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s
from ..services import generate_occurrences, confirm_occurrence, skip_occurrence

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/recurring", response_model=list[s.RecurringOut])
def list_rec(db: Session = Depends(get_db)):
    return db.query(m.RecurringPayment).all()

@router.post("/recurring", response_model=s.RecurringOut)
def create_rec(payload: s.RecurringIn, db: Session = Depends(get_db)):
    r = m.RecurringPayment(**payload.dict()); db.add(r); db.commit(); db.refresh(r); return r

@router.put("/recurring/{id}", response_model=s.RecurringOut)
def update_rec(id: int, payload: s.RecurringIn, db: Session = Depends(get_db)):
    r = db.query(m.RecurringPayment).get(id)
    if not r: raise HTTPException(404)
    for k, v in payload.dict().items(): setattr(r, k, v)
    db.commit(); db.refresh(r); return r

@router.delete("/recurring/{id}")
def delete_rec(id: int, db: Session = Depends(get_db)):
    r = db.query(m.RecurringPayment).get(id)
    if r: db.delete(r); db.commit()
    return {"ok": True}

@router.post("/recurring/generate", response_model=list[s.OccurrenceOut])
def generate(db: Session = Depends(get_db)):
    return generate_occurrences(db)

@router.get("/recurring/occurrences", response_model=list[s.OccurrenceOut])
def list_occ(db: Session = Depends(get_db)):
    return db.query(m.RecurringOccurrence).order_by(m.RecurringOccurrence.due_date.desc()).all()

@router.post("/recurring/occurrences/{id}/confirm", response_model=s.OccurrenceOut)
def confirm(id: int, db: Session = Depends(get_db)):
    occ = confirm_occurrence(db, id)
    if not occ: raise HTTPException(404)
    return occ

@router.post("/recurring/occurrences/{id}/skip", response_model=s.OccurrenceOut)
def skip(id: int, db: Session = Depends(get_db)):
    occ = skip_occurrence(db, id)
    if not occ: raise HTTPException(404)
    return occ