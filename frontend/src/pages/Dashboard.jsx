import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import FloatingHouseCard from "../components/FloatingHouseCard.jsx";

export default function Dashboard() {
  const [data, setData] = useState({ year: "2026-27", is_locked: false, standings: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/scoreboard?year=2026-27")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">House Standings</h1>
          <p className="page-subtitle">
            Academic Year {data.year} · {data.is_locked ? "Locked" : "Active"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="btn" to="/scoreboard">Full Scoreboard</Link>
          <Link className="btn" to="/events/manage">Enter Points</Link>
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "var(--accent-danger)", marginBottom: 24 }}>
          Could not load standings: {error}
        </div>
      )}

      <div className="grid-4">
        {data.standings.map((h) => (
          <FloatingHouseCard key={h.house_code} houseCode={h.house_code}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className={`house-badge house-${h.house_code}`}>{h.house_code}</span>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 600 }}>
                Rank #{h.rank}
              </span>
            </div>
            <div style={{ fontSize: "2.25rem", fontWeight: 700, letterSpacing: "-0.03em", margin: "18px 0 8px" }}>
              {h.total} <span style={{ fontSize: "0.95rem", fontWeight: 500, color: "var(--text-secondary)" }}>pts</span>
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              Sports {h.SPORTS} · Cultural {h.CULTURAL} · Outside {h.OUTSIDE}
            </div>
          </FloatingHouseCard>
        ))}
      </div>
    </div>
  );
}