from sqlalchemy import (
    Column, Integer, String, Boolean, Date, DateTime, ForeignKey, Text, UniqueConstraint
)
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

# Все суммы — в минорных единицах (копейки/центы), Integer.
# Валюта — строка 'BYN' | 'RUB' | 'USD'.


class Account(Base):
    __tablename__ = "accounts"
    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    type = Column(String(32), nullable=False, default="card")  # cash|card|deposit|credit
    currency = Column(String(3), nullable=False, default="BYN")
    initial_balance = Column(Integer, nullable=False, default=0)
    archived = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    kind = Column(String(16), nullable=False)  # income|expense
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    color = Column(String(16), nullable=True)
    icon = Column(String(32), nullable=True)
    children = relationship("Category", backref="parent", remote_side=[id])


class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True)
    date = Column(Date, nullable=False)
    amount = Column(Integer, nullable=False)  # положительная сумма
    currency = Column(String(3), nullable=False, default="BYN")
    kind = Column(String(16), nullable=False)  # income|expense
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    comment = Column(Text, nullable=True)
    tags = Column(String(255), nullable=True)  # comma-separated
    source = Column(String(32), nullable=True)  # manual|recurring|installment
    source_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Transfer(Base):
    __tablename__ = "transfers"
    id = Column(Integer, primary_key=True)
    date = Column(Date, nullable=False)
    amount = Column(Integer, nullable=False)
    from_account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    to_account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    comment = Column(Text, nullable=True)


class RecurringPayment(Base):
    __tablename__ = "recurring_payments"
    id = Column(Integer, primary_key=True)
    name = Column(String(160), nullable=False)
    amount = Column(Integer, nullable=False)
    currency = Column(String(3), nullable=False, default="BYN")
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    period = Column(String(16), nullable=False, default="month")  # month|week|year
    day_of_month = Column(Integer, nullable=True)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)
    active = Column(Boolean, nullable=False, default=True)
    comment = Column(Text, nullable=True)


class RecurringOccurrence(Base):
    """Сгенерированные, но ещё не подтверждённые платежи."""
    __tablename__ = "recurring_occurrences"
    id = Column(Integer, primary_key=True)
    recurring_id = Column(Integer, ForeignKey("recurring_payments.id"), nullable=False)
    due_date = Column(Date, nullable=False)
    status = Column(String(16), nullable=False, default="pending")  # pending|confirmed|skipped
    transaction_id = Column(Integer, ForeignKey("transactions.id"), nullable=True)
    __table_args__ = (UniqueConstraint("recurring_id", "due_date", name="uq_rec_due"),)


class Installment(Base):
    __tablename__ = "installments"
    id = Column(Integer, primary_key=True)
    name = Column(String(160), nullable=False)
    total_amount = Column(Integer, nullable=False)      # изначальная сумма
    remaining_amount = Column(Integer, nullable=False)  # остаток
    currency = Column(String(3), nullable=False, default="BYN")
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    last_payment_month = Column(String(7), nullable=False)  # 'YYYY-MM', включительно
    active = Column(Boolean, nullable=False, default=True)


class Wish(Base):
    __tablename__ = "wishes"
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    price = Column(Integer, nullable=False)
    currency = Column(String(3), nullable=False, default="BYN")
    priority = Column(Integer, nullable=False, default=3)  # 1..5
    status = Column(String(16), nullable=False, default="want")  # want|saving|bought|dropped
    url = Column(String(500), nullable=True)
    note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Setting(Base):
    __tablename__ = "settings"
    key = Column(String(64), primary_key=True)
    value = Column(String(255), nullable=False)


class FxRate(Base):
    __tablename__ = "fx_rates"
    id = Column(Integer, primary_key=True)
    currency = Column(String(3), nullable=False)
    rate_to_base = Column(Integer, nullable=False)  # сколько минорных единиц базовой за 1 единицу валюты? храним *10000
    updated_at = Column(DateTime, default=datetime.utcnow)
    __table_args__ = (UniqueConstraint("currency", name="uq_fx_currency"),)