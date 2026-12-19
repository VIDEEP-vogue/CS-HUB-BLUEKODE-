from fastapi import APIRouter, Depends, Query
import sqlite3
from database import get_db

router = APIRouter(prefix="/scoreboard", tags=["Scoreboard"])

HOUSES = ["PRITHVI", "VAAYU", "AGNI", "AAKASH"]


@router.get("")
def get_scoreboard(
    year: str = Query("2026-27"),
    db: sqlite3.Connection = Depends(get_db),
):
    year_row = db.execute(
        "SELECT id, year_label, is_locked FROM academic_years WHERE year_label = ?",
        (year,),
    ).fetchone()

    totals = {
        h: {"house_code": h, "SPORTS": 0, "CULTURAL": 0, "OUTSIDE": 0, "total": 0}
        for h in HOUSES
    }

    if year_row:
        rows = db.execute(
            """
            SELECT house_code, stream, COALESCE(SUM(points), 0) AS pts
            FROM point_ledger
            WHERE year_id = ? AND is_active = 1
            GROUP BY house_code, stream
            """,
            (year_row["id"],),
        ).fetchall()
        for r in rows:
            h = r["house_code"]
            s = r["stream"]
            if h in totals and s in totals[h]:
                totals[h][s] += r["pts"]
                totals[h]["total"] += r["pts"]

    standings = sorted(totals.values(), key=lambda x: x["total"], reverse=True)
    for idx, item in enumerate(standings, start=1):
        item["rank"] = idx

    return {
        "year": year,
        "is_locked": bool(year_row["is_locked"]) if year_row else False,
        "standings": standings,
    }