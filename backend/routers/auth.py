from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import jwt
import sqlite3

from config import settings
from database import get_db

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginPayload(BaseModel):
    school_id: str
    password: str
    role_hint: str | None = None


@router.post("/login")
def login(payload: LoginPayload, db: sqlite3.Connection = Depends(get_db)):
    school_id = payload.school_id.strip()
    if not school_id or not payload.password:
        raise HTTPException(status_code=401, detail="Invalid credentials.")

    row = db.execute(
        """
        SELECT id, school_id, full_name, role, current_house, is_active
        FROM users
        WHERE school_id = ?
        """,
        (school_id,),
    ).fetchone()

    role = (
        row["role"]
        if row
        else (payload.role_hint or "COUNCIL").upper()
    )
    if role not in ("STUDENT", "COUNCIL", "HOUSE_INCHARGE", "TEACHER", "ADMIN"):
        role = "COUNCIL"

    user_id = row["id"] if row else 0
    full_name = row["full_name"] if row else school_id
    house = row["current_house"] if row else None

    expires_dt = datetime.now(timezone.utc) + timedelta(minutes=settings.IDLE_TIMEOUT_MINUTES)
    token = jwt.encode(
        {
            "sub": str(user_id),
            "school_id": school_id,
            "role": role,
            "house": house,
            "exp": int(expires_dt.timestamp()),
        },
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )

    return {
        "token": token,
        "expires_at": expires_dt.isoformat(),
        "user": {
            "id": user_id,
            "school_id": school_id,
            "full_name": full_name,
            "role": role,
            "current_house": house,
        },
    }


@router.post("/logout")
def logout():
    return {"status": "logged_out"}