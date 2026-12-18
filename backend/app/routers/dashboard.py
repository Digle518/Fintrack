from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date
from ..database import get_db
from ..auth import check_token
from .. import models as m
from ..services import installment_monthly, fx_convert

router = APIRouter(dependencies=[Depends(check_token)])

@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    base = db.query(m.Setting).get("base_currency")
    base_cur = base.value if base else "BYN"
    today = date.today()
    y, mo = today.year, today.month

    accounts = db.query(m.Account).filter(m.Account.archived == False).all()
    balances = []
    total_balance = 0
    for a in accounts:
        inc = sum(t.amount for t in db.query(m.Transaction).filter(
            m.Transaction.account_id == a.id, m.Transaction.kind == "income").all())
        exp = sum(t.amount for t in db.query(m.Transaction).filter(
            m.Transaction.account_id == a.id, m.Transaction.kind == "expense").all())
        bal = a.initial_balance + inc - exp
        bal_base = fx_convert(bal, a.currency, base_cur, db)
        total_balance += bal_base
        balances.append({"id": a.id, "name": a.name, "currency": a.currency, "balance": bal})

    # проще: фильтр по месяцу
    month_tx = [t for t in db.query(m.Transaction).all() if t.date.year == y and t.date.month == mo]
    income = sum(fx_convert(t.amount, t.currency, base_cur, db) for t in month_tx if t.kind == "income")
    expense = sum(fx_convert(t.amount, t.currency, base_cur, db) for t in month_tx if t.kind == "expense")

    insts = db.query(m.Installment).filter(m.Installment.active == True).all()
    inst_data = [{"id": i.id, "name": i.name, "remaining": i.remaining_amount,
                  "currency": i.currency, "plan": installment_monthly(i, today)} for i in insts]
    inst_total = sum(fx_convert(i["remaining"], i["currency"], base_cur, db) for i in inst_data)

    upcoming = db.query(m.RecurringOccurrence).filter(
        m.RecurringOccurrence.status == "pending").order_by(m.RecurringOccurrence.due_date).limit(10).all()
    upcoming_out = []
    for o in upcoming:
        r = db.query(m.RecurringPayment).get(o.recurring_id)
        upcoming_out.append({"id": o.id, "due_date": o.due_date.isoformat(),
                             "name": r.name if r else "?", "amount": r.amount if r else 0,
                             "currency": r.currency if r else base_cur})

    return {
        "base_currency": base_cur,
        "total_balance": total_balance,
        "balances": balances,
        "month": {"income": income, "expense": expense},
        "installments": {"total_remaining": inst_total, "items": inst_data},
        "upcoming_payments": upcoming_out,
    }