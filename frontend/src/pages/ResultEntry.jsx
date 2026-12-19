import { useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";

export default function ResultEntry() {
  const { id } = useParams();
  const [houseCode, setHouseCode] = useState("PRITHVI");
  const [stream, setStream] = useState("SPORTS");
  const [points, setPoints] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  async function handleDraftSave(e) {
    e.preventDefault();
    try {
      const res = await apiRequest("/events/quick-entry", {
        method: "POST",
        body: JSON.stringify({
          year_label: "2026-27",
          house_code: houseCode,
          stream,
          title: `Event #${id || "Draft"} Result`,
          points: Number(points),
          approve_now: false,
        }),
      });
      setStatusMsg(`${res.status}: ${res.message}`);
      setPoints("");
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 style={{ marginTop: 0 }}>Result Entry — Event #{id}</h1>
      <p style={{ color: "var(--text-secondary)" }}>
        Drafts add 0 live points until reviewed and approved by a teacher or admin[cite: 38, 48].
      </p>
      <form onSubmit={handleDraftSave} style={{ display: "grid", gap: 14 }}>
        <label>
          House
          <select
            className="select"
            value={houseCode}
            onChange={(e) => setHouseCode(e.target.value)}
          >
            <option value="PRITHVI">PRITHVI</option>
            <option value="VAAYU">VAAYU</option>
            <option value="AGNI">AGNI</option>
            <option value="AAKASH">AAKASH</option>
          </select>
        </label>
        <label>
          Stream
          <select
            className="select"
            value={stream}
            onChange={(e) => setStream(e.target.value)}
          >
            <option value="SPORTS">SPORTS</option>
            <option value="CULTURAL">CULTURAL</option>
            <option value="OUTSIDE">OUTSIDE</option>
          </select>
        </label>
        <label>
          Proposed Points
          <input
            className="input"
            type="number"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            required
            placeholder="Enter points"
          />
        </label>
        <button className="btn" type="submit">
          Save Draft
        </button>
      </form>
      {statusMsg && <p style={{ marginTop: 12 }}>{statusMsg}</p>}
    </div>
  );
}