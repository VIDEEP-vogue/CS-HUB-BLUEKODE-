from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
import sqlite3
from datetime import datetime, timezone
from database import get_db

router = APIRouter(prefix="/events", tags=["Events"])


class QuickLedgerEntry(BaseModel):
    year_label: str = "2026-27"
    house_code: str = Field(..., pattern="^(PRITHVI|VAAYU|AGNI|AAKASH)$")
    stream: str = Field(..., pattern="^(SPORTS|CULTURAL|OUTSIDE)$")
    title: str = Field(..., min_length=1)
    points: int
    approve_now: bool = False


@router.get("")
def list_all_events(db: sqlite3.Connection = Depends(get_db)):
    rows = db.execute(
        """
        SELECT id, title, category, discipline, age_group, event_date, status
        FROM events
        ORDER BY id DESC
        LIMIT 100
        """
    ).fetchall()
    return {"events": [dict(r) for r in rows]}


@router.post("/quick-entry")
def create_quick_entry(payload: QuickLedgerEntry, db: sqlite3.Connection = Depends(get_db)):
    year_row = db.execute(
        "SELECT id, is_locked FROM academic_years WHERE year_label = ?",
        (payload.year_label,),
    ).fetchone()
    if not year_row:
        cur = db.execute(
            "INSERT INTO academic_years (year_label, is_active, is_locked) VALUES (?, 1, 0)",
            (payload.year_label,),
        )
        year_id = cur.lastrowid
        is_locked = 0
    else:
        year_id = year_row["id"]
        is_locked = year_row["is_locked"]

    if is_locked:
        raise HTTPException(status_code=409, detail="Academic year is locked.")

    now_iso = datetime.now(timezone.utc).isoformat()
    if payload.approve_now:
        db.execute(
            """
            INSERT INTO point_ledger
              (year_id, house_code, stream, source_type, source_id, points, is_active, created_at)
            VALUES (?, ?, ?, 'EVENT_INDIV', 0, ?, 1, ?)
            """,
            (year_id, payload.house_code, payload.stream, payload.points, now_iso),
        )
        db.commit()
        return {"status": "APPROVED", "message": "Points recorded on scoreboard."}

    return {"status": "DRAFT", "message": "Draft staged (0 live points until approved)."}