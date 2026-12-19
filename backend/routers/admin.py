from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import sqlite3

from database import get_db

router = APIRouter(prefix="/admin", tags=["Admin"])


class YearResetPayload(BaseModel):
    current_year_label: str = "2026-27"
    next_year_label: str | None = None
    lock_current: bool = True


@router.post("/year-reset")
def year_reset(payload: YearResetPayload, db: sqlite3.Connection = Depends(get_db)):
    now_iso = datetime.now(timezone.utc).isoformat()
    existing = db.execute(
        "SELECT id FROM academic_years WHERE year_label = ?",
        (payload.current_year_label,),
    ).fetchone()

    if existing:
        db.execute(
            """
            UPDATE academic_years
            SET is_locked = ?, is_active = ?, locked_at = ?
            WHERE id = ?
            """,
            (
                1 if payload.lock_current else 0,
                0 if payload.next_year_label else 1,
                now_iso if payload.lock_current else None,
                existing["id"],
            ),
        )

    if payload.next_year_label and payload.next_year_label.strip():
        next_label = payload.next_year_label.strip()
        db.execute("UPDATE academic_years SET is_active = 0;")
        db.execute(
            """
            INSERT INTO academic_years (year_label, is_active, is_locked)
            VALUES (?, 1, 0)
            ON CONFLICT(year_label) DO UPDATE SET is_active = 1, is_locked = 0
            """,
            (next_label,),
        )

    db.commit()
    return {
        "status": "ok",
        "locked_year": payload.current_year_label,
        "active_year": (payload.next_year_label or payload.current_year_label).strip(),
    }