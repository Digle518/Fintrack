from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date
from ..database import get_db
from ..auth import check_token
from .. import models as m
from ..services import fx_convert

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/analytics")
def analytics(
    db: Session = Depends(get_db),
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
):
    base = db.query(m.Setting).get("base_currency")
    base_cur = base.value if base else "BYN"
    q = db.query(m.Transaction)
    if date_from: q = q.filter(m.Transaction.date >= date_from)
    if date_to: q = q.filter(m.Transaction.date <= date_to)
    txs = q.all()

    by_cat = {}
    by_month = {}
    for t in txs:
        amt = fx_convert(t.amount, t.currency, base_cur, db)
        cat = db.query(m.Category).get(t.category_id) if t.category_id else None
        cat_name = cat.name if cat else ("Без категории" if t.kind == "expense" else "Доход")
        key = (t.kind, cat_name)
        by_cat[key] = by_cat.get(key, 0) + amt
        ym = f"{t.date.year}-{t.date.month:02d}"
        by_month.setdefault(ym, {"income": 0, "expense": 0})
        by_month[ym][t.kind] += amt

    categories = [{"kind": k[0], "name": k[1], "amount": v} for k, v in by_cat.items()]
    months = [{"month": k, "income": v["income"], "expense": v["expense"]} for k, v in sorted(by_month.items())]
    return {"base_currency": base_cur, "categories": categories, "months": months}