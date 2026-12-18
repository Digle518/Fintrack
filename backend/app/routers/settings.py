from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import check_token
from .. import models as m, schemas as s

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/settings")
def get_settings(db: Session = Depends(get_db)):
    rows = db.query(m.Setting).all()
    data = {r.key: r.value for r in rows}
    rates = db.query(m.FxRate).all()
    return {
        "base_currency": data.get("base_currency", "BYN"),
        "rates": [{"currency": r.currency, "rate": r.rate_to_base / 10000} for r in rates],
    }

@router.put("/settings")
def put_settings(payload: s.SettingsIn, db: Session = Depends(get_db)):
    row = db.query(m.Setting).get("base_currency")
    if row: row.value = payload.base_currency
    else: db.add(m.Setting(key="base_currency", value=payload.base_currency))
    db.commit()
    return {"ok": True}

@router.put("/settings/fx")
def put_fx(payload: s.FxIn, db: Session = Depends(get_db)):
    r = db.query(m.FxRate).filter(m.FxRate.currency == payload.currency).first()
    val = int(round(payload.rate * 10000))
    if r: r.rate_to_base = val
    else: db.add(m.FxRate(currency=payload.currency, rate_to_base=val))
    db.commit()
    return {"ok": True}