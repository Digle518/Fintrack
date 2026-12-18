from pydantic import BaseModel
from datetime import date
from typing import Optional, List

class AccountIn(BaseModel):
    name: str
    type: str = "card"
    currency: str = "BYN"
    initial_balance: int = 0
    archived: bool = False

class AccountOut(AccountIn):
    id: int
    class Config: from_attributes = True

class CategoryIn(BaseModel):
    name: str
    kind: str
    parent_id: Optional[int] = None
    color: Optional[str] = None
    icon: Optional[str] = None

class CategoryOut(CategoryIn):
    id: int
    class Config: from_attributes = True

class TransactionIn(BaseModel):
    date: date
    amount: int
    currency: str = "BYN"
    kind: str
    account_id: int
    category_id: Optional[int] = None
    comment: Optional[str] = None
    tags: Optional[str] = None

class TransactionOut(TransactionIn):
    id: int
    source: Optional[str] = None
    source_id: Optional[int] = None
    class Config: from_attributes = True

class TransferIn(BaseModel):
    date: date
    amount: int
    from_account_id: int
    to_account_id: int
    comment: Optional[str] = None

class TransferOut(TransferIn):
    id: int
    class Config: from_attributes = True

class RecurringIn(BaseModel):
    name: str
    amount: int
    currency: str = "BYN"
    account_id: int
    category_id: Optional[int] = None
    period: str = "month"
    day_of_month: Optional[int] = None
    start_date: date
    end_date: Optional[date] = None
    active: bool = True
    comment: Optional[str] = None

class RecurringOut(RecurringIn):
    id: int
    class Config: from_attributes = True

class OccurrenceOut(BaseModel):
    id: int
    recurring_id: int
    due_date: date
    status: str
    transaction_id: Optional[int] = None
    class Config: from_attributes = True

class InstallmentIn(BaseModel):
    name: str
    total_amount: int
    remaining_amount: int
    currency: str = "BYN"
    account_id: int
    category_id: Optional[int] = None
    last_payment_month: str  # YYYY-MM
    active: bool = True

class InstallmentOut(InstallmentIn):
    id: int
    class Config: from_attributes = True

class WishIn(BaseModel):
    name: str
    price: int
    currency: str = "BYN"
    priority: int = 3
    status: str = "want"
    url: Optional[str] = None
    note: Optional[str] = None

class WishOut(WishIn):
    id: int
    class Config: from_attributes = True

class FxIn(BaseModel):
    currency: str
    rate: float  # человеческий курс: 1 единица валюты = rate базовой

class SettingsIn(BaseModel):
    base_currency: str = "BYN"