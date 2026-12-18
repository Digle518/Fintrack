import os
from fastapi import Header, HTTPException

TOKEN = os.getenv("FTRACK_TOKEN", "changeme")

def check_token(x_token: str | None = Header(default=None)):
    if not x_token or x_token != TOKEN:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True