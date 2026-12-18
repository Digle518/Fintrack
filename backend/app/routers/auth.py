from fastapi import APIRouter, Depends
from ..auth import check_token

router = APIRouter()

@router.post("/auth")
def auth(_: bool = Depends(check_token)):
    return {"ok": True}