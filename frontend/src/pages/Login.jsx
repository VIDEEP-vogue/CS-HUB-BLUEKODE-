import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client.js";

export default function Login() {
  const [schoolId, setSchoolId] = useState("");
  const [password, setPassword] = useState("");
  const [roleHint, setRoleHint] = useState("COUNCIL");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          school_id: schoolId.trim(),
          password,
          role_hint: roleHint,
        }),
      });
      localStorage.setItem("cs_hub_token", data.token);
      localStorage.setItem("cs_hub_user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: 440 }}>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>CS:house-hub Sign In</h1>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label>
            School / Admission ID
            <input
              className="input"
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label>
            Role
            <select
              className="select"
              value={roleHint}
              onChange={(e) => setRoleHint(e.target.value)}
            >
              <option value="STUDENT">STUDENT</option>
              <option value="COUNCIL">COUNCIL</option>
              <option value="HOUSE_INCHARGE">HOUSE_INCHARGE</option>
              <option value="TEACHER">TEACHER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
          <button className="btn" type="submit">Sign In</button>
        </form>
        {error && <p style={{ color: "var(--accent-danger)", marginTop: 12 }}>{error}</p>}
      </div>
    </div>
  );
}