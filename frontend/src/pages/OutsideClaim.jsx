import { useState } from "react";

export default function OutsideClaim() {
  const [tournament, setTournament] = useState("");
  const [houseCode, setHouseCode] = useState("PRITHVI");
  const [medal, setMedal] = useState("1st");
  const [fileName, setFileName] = useState("");
  const [submittedNote, setSubmittedNote] = useState("");

  function handleClaimSubmit(e) {
    e.preventDefault();
    if (!fileName) {
      setSubmittedNote("Attach a certificate scan or photo before submitting[cite: 43, 60].");
      return;
    }
    setSubmittedNote(
      `Claim staged for "${tournament}" (${medal}, ${houseCode}) with proof "${fileName}" — pending teacher verification (0 live points yet)[cite: 48, 53].`
    );
    setTournament("");
    setFileName("");
  }

  return (
    <div className="card" style={{ maxWidth: 580 }}>
      <h1 style={{ marginTop: 0 }}>Submit Outside Tournament Claim</h1>
      <form onSubmit={handleClaimSubmit} style={{ display: "grid", gap: 14 }}>
        <label>
          Tournament Name
          <input
            className="input"
            value={tournament}
            onChange={(e) => setTournament(e.target.value)}
            required
            placeholder="e.g., District Athletics Meet"
          />
        </label>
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
          Placement / Medal
          <select
            className="select"
            value={medal}
            onChange={(e) => setMedal(e.target.value)}
          >
            <option value="1st">1st Place</option>
            <option value="2nd">2nd Place</option>
            <option value="3rd">3rd Place</option>
          </select>
        </label>
        <label>
          Certificate Proof (JPG, PNG, or PDF)
          <input
            className="input"
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
          />
        </label>
        <button className="btn" type="submit">
          Submit Claim for Review
        </button>
      </form>
      {submittedNote && <p style={{ marginTop: 14 }}>{submittedNote}</p>}
    </div>
  );
}