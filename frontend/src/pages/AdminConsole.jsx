import { useState } from "react";
import { apiRequest } from "../api/client.js";

export default function AdminConsole() {
  const [currentYear, setCurrentYear] = useState("2026-27");
  const [nextYear, setNextYear] = useState("2027-28");
  const [lockCurrent, setLockCurrent] = useState(true);
  const [message, setMessage] = useState("");

  async function handleYearReset(e) {
    e.preventDefault();
    setMessage("");
    try {
      const res = await apiRequest("/admin/year-reset", {
        method: "POST",
        body: JSON.stringify({
          current_year_label: currentYear.trim(),
          next_year_label: nextYear.trim() || null,
          lock_current: lockCurrent,
        }),
      });
      setMessage(
        `Updated: locked "${res.locked_year}", active year is now "${res.active_year}".`
      );
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 style={{ marginTop: 0 }}>Admin — Year Reset &amp; Lock</h1>
      <form onSubmit={handleYearReset} style={{ display: "grid", gap: 14 }}>
        <label>
          Ending Academic Year
          <input
            className="input"
            value={currentYear}
            onChange={(e) => setCurrentYear(e.target.value)}
            required
          />
        </label>
        <label>
          New Academic Year Label (leave blank to keep current year)
          <input
            className="input"
            value={nextYear}
            onChange={(e) => setNextYear(e.target.value)}
          />
        </label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="checkbox"
            checked={lockCurrent}
            onChange={(e) => setLockCurrent(e.target.checked)}
          />
          Lock ending academic year
        </label>
        <button className="btn" type="submit">Apply Year Reset</button>
      </form>
      {message && <p style={{ marginTop: 14 }}>{message}</p>}
    </div>
  );
}