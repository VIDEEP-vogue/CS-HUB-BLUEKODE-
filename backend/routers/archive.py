from fastapi import APIRouter, Depends, Query
import sqlite3
from database import get_db

router = APIRouter(prefix="/archive", tags=["Archive"])


@router.get("/events")
def list_archive_events(
    year: str = Query("2026-27"),
    category: str = Query("ALL"),
    limit: int = Query(50, ge=1, le=200),
    db: sqlite3.Connection = Depends(get_db),
):
    year_row = db.execute(
        "SELECT id FROM academic_years WHERE year_label = ?",
        (year,),
    ).fetchone()
    if not year_row:
        return {"year": year, "events": []}

    params = [year_row["id"]]
    category_sql = ""
    if category in ("SPORTS", "CULTURAL"):
        category_sql = " AND e.category = ?"
        params.append(category)

    params.append(limit)
    rows = db.execute(
        f"""
        SELECT e.id, e.title, e.category, e.discipline, e.age_group,
               e.event_date, e.status, e.is_team
        FROM events e
        WHERE e.year_id = ? AND e.status = 'APPROVED' {category_sql}
        ORDER BY e.event_date DESC, e.id DESC
        LIMIT ?
        """,
        params,
    ).fetchall()

    return {"year": year, "events": [dict(r) for r in rows]}