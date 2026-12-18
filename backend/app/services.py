from datetime import date
from sqlalchemy.orm import Session
from . import models as m

def money_round(x: float) -> int:
    return int(round(x))

def months_between_inclusive(current: date, last_month: str) -> int:
    y, mo = map(int, last_month.split("-"))
    start = current.year * 12 + current.month
    end = y * 12 + mo
    return max(end - start + 1, 1)

def installment_monthly(inst: m.Installment, today: date | None = None) -> dict:
    today = today or date.today()
    n = months_between_inclusive(today, inst.last_payment_month)
    monthly = inst.remaining_amount // n
    last = inst.remaining_amount - monthly * (n - 1)
    return {"months_left": n, "monthly": monthly, "last_payment": last}

def generate_occurrences(db: Session, today: date | None = None) -> list[m.RecurringOccurrence]:
    today = today or date.today()
    recs = db.query(m.RecurringPayment).filter(m.RecurringPayment.active == True).all()
    created = []
    for r in recs:
        if r.end_date and r.end_date < today:
            continue
        # ближайшая дата в текущем/прошлом месяце, начиная с start_date
        y, mo = today.year, today.month
        day = r.day_of_month or r.start_date.day
        try:
            due = date(y, mo, day)
        except ValueError:
            due = date(y, mo, 28)
        if due < r.start_date:
            continue
        exists = db.query(m.RecurringOccurrence).filter(
            m.RecurringOccurrence.recurring_id == r.id,
            m.RecurringOccurrence.due_date == due,
        ).first()
        if not exists:
            occ = m.RecurringOccurrence(recurring_id=r.id, due_date=due, status="pending")
            db.add(occ); db.commit(); db.refresh(occ)
            created.append(occ)
    return created

def confirm_occurrence(db: Session, occ_id: int):
    occ = db.query(m.RecurringOccurrence).get(occ_id)
    if not occ or occ.status != "pending":
        return occ
    r = db.query(m.RecurringPayment).get(occ.recurring_id)
    tx = m.Transaction(
        date=occ.due_date, amount=r.amount, currency=r.currency, kind="expense",
        account_id=r.account_id, category_id=r.category_id,
        comment=f"[auto] {r.name}", source="recurring", source_id=r.id,
    )
    db.add(tx); db.commit(); db.refresh(tx)
    occ.status = "confirmed"; occ.transaction_id = tx.id
    db.commit(); db.refresh(occ)
    return occ

def skip_occurrence(db: Session, occ_id: int):
    occ = db.query(m.RecurringOccurrence).get(occ_id)
    if occ and occ.status == "pending":
        occ.status = "skipped"; db.commit(); db.refresh(occ)
    return occ

def fx_convert(amount_minor: int, from_cur: str, to_cur: str, db: Session) -> int:
    if from_cur == to_cur:
        return amount_minor
    base = db.query(m.Setting).get("base_currency")
    base_cur = base.value if base else "BYN"
    def to_base(a, c):
        if c == base_cur: return a
        r = db.query(m.FxRate).filter(m.FxRate.currency == c).first()
        if not r: return a
        return int(a * r.rate_to_base / 10000)
    if to_cur == base_cur:
        return to_base(amount_minor, from_cur)
    # from -> base -> to
    in_base = to_base(amount_minor, from_cur)
    r_to = db.query(m.FxRate).filter(m.FxRate.currency == to_cur).first()
    if not r_to: return in_base
    return int(in_base * 10000 / r_to.rate_to_base)