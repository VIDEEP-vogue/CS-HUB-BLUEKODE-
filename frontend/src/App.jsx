import { useMemo, useState } from "react";

const HOUSES = [
  { code: "PRITHVI", name: "Prithvi", element: "Earth", accent: "#2e7d32" },
  { code: "VAAYU", name: "Vaayu", element: "Wind", accent: "#c99700" },
  { code: "AGNI", name: "Agni", element: "Fire", accent: "#d84315" },
  { code: "AAKASH", name: "Aakash", element: "Sky", accent: "#1565c0" },
];

const INITIAL_LEDGER = [];
const INITIAL_ARCHIVE = [];

export default function App() {
  const [role, setRole] = useState("COUNCIL");
  const [academicYear, setAcademicYear] = useState("2026-27");
  const [isYearLocked, setIsYearLocked] = useState(false);
  const [streamFilter, setStreamFilter] = useState("ALL");

  const [ledger, setLedger] = useState(INITIAL_LEDGER);
  const [archiveEvents, setArchiveEvents] = useState(INITIAL_ARCHIVE);

  const [houseCode, setHouseCode] = useState("PRITHVI");
  const [stream, setStream] = useState("SPORTS");
  const [eventTitle, setEventTitle] = useState("");
  const [pointsInput, setPointsInput] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const standings = useMemo(() => {
    const totals = Object.fromEntries(
      HOUSES.map((h) => [
        h.code,
        { total: 0, SPORTS: 0, CULTURAL: 0, OUTSIDE: 0 },
      ])
    );

    for (const row of ledger) {
      if (row.year !== academicYear || !row.isActive) continue;
      if (!totals[row.houseCode]) continue;
      totals[row.houseCode].total += row.points;
      totals[row.houseCode][row.stream] += row.points;
    }

    return HOUSES.map((h) => ({
      ...h,
      ...totals[h.code],
    })).sort((a, b) => b.total - a.total);
  }, [ledger, academicYear]);

  const filteredEvents = useMemo(() => {
    return archiveEvents.filter((ev) => {
      if (ev.year !== academicYear) return false;
      if (streamFilter !== "ALL" && ev.stream !== streamFilter) return false;
      return true;
    });
  }, [archiveEvents, academicYear, streamFilter]);

  function handleAddEntry(e) {
    e.preventDefault();
    if (isYearLocked) {
      setStatusMessage(`Academic year ${academicYear} is locked.`);
      return;
    }

    const trimmedTitle = eventTitle.trim();
    const numericPoints = Number(pointsInput);

    if (!trimmedTitle || Number.isNaN(numericPoints)) {
      setStatusMessage("Enter an event or claim title and a valid point number.");
      return;
    }

    const entryId = Date.now();
    const shouldPublishDirectly = role === "TEACHER" || role === "ADMIN";

    const newEvent = {
      id: entryId,
      year: academicYear,
      title: trimmedTitle,
      houseCode,
      stream,
      points: numericPoints,
      status: shouldPublishDirectly ? "APPROVED" : "DRAFT (0 PTS UNTIL APPROVED)",
      submittedBy: role,
    };

    setArchiveEvents((prev) => [newEvent, ...prev]);

    if (shouldPublishDirectly) {
      setLedger((prev) => [
        ...prev,
        {
          id: entryId,
          year: academicYear,
          houseCode,
          stream,
          points: numericPoints,
          isActive: true,
        },
      ]);
      setStatusMessage(
        `Added ${numericPoints} ${stream} points to ${houseCode} for "${trimmedTitle}".`
      );
    } else {
      setStatusMessage(
        `Saved draft "${trimmedTitle}" (${numericPoints} pts staged; 0 live points added until approved by TEACHER or ADMIN).`
      );
    }

    setEventTitle("");
    setPointsInput("");
  }

  function handleApproveDraft(eventId) {
    if (isYearLocked) {
      setStatusMessage(`Academic year ${academicYear} is locked.`);
      return;
    }
    if (role !== "TEACHER" && role !== "ADMIN") {
      setStatusMessage("Only TEACHER or ADMIN can approve drafts into live points.");
      return;
    }

    const target = archiveEvents.find((ev) => ev.id === eventId);
    if (!target || target.status === "APPROVED") return;

    setArchiveEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, status: "APPROVED" } : ev))
    );
    setLedger((prev) => [
      ...prev,
      {
        id: target.id,
        year: target.year,
        houseCode: target.houseCode,
        stream: target.stream,
        points: target.points,
        isActive: true,
      },
    ]);
    setStatusMessage(`Approved "${target.title}" for ${target.houseCode}.`);
  }

  function handleYearResetOrLock() {
    if (role !== "ADMIN") {
      setStatusMessage("Only ADMIN can lock or reset an academic year.");
      return;
    }
    const nextLocked = !isYearLocked;
    setIsYearLocked(nextLocked);
    setStatusMessage(
      nextLocked
        ? `Academic year ${academicYear} standings are now locked.`
        : `Academic year ${academicYear} unlocked.`
    );
  }

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0 }}>CS:house-hub Dashboard</h1>
          <p style={{ margin: "4px 0 0", opacity: 0.75 }}>
            Inter-House Standings &amp; School Archive — Academic Year {academicYear}
            {isYearLocked ? " (LOCKED)" : " (ACTIVE)"}
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <label>
            Role:{" "}
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="STUDENT">STUDENT</option>
              <option value="COUNCIL">COUNCIL</option>
              <option value="HOUSE_INCHARGE">HOUSE_INCHARGE</option>
              <option value="TEACHER">TEACHER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>

          <label>
            Year:{" "}
            <input
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              style={{ width: 90 }}
            />
          </label>

          <button type="button" onClick={handleYearResetOrLock}>
            {isYearLocked ? "Unlock Year" : "Lock Year"}
          </button>
        </div>
      </header>

      {statusMessage && (
        <div style={{ padding: 12, marginBottom: 20, border: "1px solid currentColor", borderRadius: 6 }}>
          {statusMessage}
        </div>
      )}

      <section style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>House Standings</h2>
          <div style={{ display: "flex", gap: 6 }}>
            {["ALL", "SPORTS", "CULTURAL", "OUTSIDE"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStreamFilter(tab)}
                style={{ fontWeight: streamFilter === tab ? 700 : 400 }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {standings.map((house, idx) => (
            <div
              key={house.code}
              style={{
                border: `2px solid ${house.accent}`,
                borderRadius: 8,
                padding: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>#{idx + 1} {house.name}</strong>
                <span>{house.element}</span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>
                {house.total} pts
              </div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>
                Sports: {house.SPORTS} · Cultural: {house.CULTURAL} · Outside: {house.OUTSIDE}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        <form onSubmit={handleAddEntry} style={{ border: "1px solid #444", borderRadius: 8, padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>Enter Points / Draft</h2>
          <p style={{ fontSize: 13, opacity: 0.8 }}>
            COUNCIL entries save as drafts until a TEACHER or ADMIN approves them. Enter any point value you want—no defaults are pre-filled.
          </p>

          <div style={{ display: "grid", gap: 10 }}>
            <label>
              House
              <select
                value={houseCode}
                onChange={(e) => setHouseCode(e.target.value)}
                style={{ width: "100%", marginTop: 4 }}
              >
                {HOUSES.map((h) => (
                  <option key={h.code} value={h.code}>
                    {h.name} ({h.code})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Category
              <select
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                style={{ width: "100%", marginTop: 4 }}
              >
                <option value="SPORTS">SPORTS</option>
                <option value="CULTURAL">CULTURAL</option>
                <option value="OUTSIDE">OUTSIDE</option>
              </select>
            </label>

            <label>
              Event or Claim Title
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="e.g., Inter-House Relay"
                style={{ width: "100%", marginTop: 4 }}
              />
            </label>

            <label>
              Points
              <input
                type="number"
                value={pointsInput}
                onChange={(e) => setPointsInput(e.target.value)}
                placeholder="Enter points"
                style={{ width: "100%", marginTop: 4 }}
              />
            </label>

            <button type="submit">
              {role === "TEACHER" || role === "ADMIN" ? "Record Points" : "Submit Draft"}
            </button>
          </div>
        </form>

        <div style={{ border: "1px solid #444", borderRadius: 8, padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>School Archive &amp; Submissions</h2>
          {filteredEvents.length === 0 ? (
            <p style={{ opacity: 0.75 }}>No entries recorded yet for {academicYear}.</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              {filteredEvents.map((ev) => (
                <li
                  key={ev.id}
                  style={{
                    border: "1px solid #555",
                    borderRadius: 6,
                    padding: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div>
                    <strong>{ev.title}</strong>
                    <div style={{ fontSize: 13, opacity: 0.85 }}>
                      {ev.houseCode} · {ev.stream} · {ev.points} pts · {ev.status}
                    </div>
                  </div>
                  {ev.status !== "APPROVED" && (
                    <button type="button" onClick={() => handleApproveDraft(ev.id)}>
                      Approve
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}