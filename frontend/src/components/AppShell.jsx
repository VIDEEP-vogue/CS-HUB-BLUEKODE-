import { NavLink, Outlet } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/scoreboard", label: "Scoreboard" },
  { to: "/archive", label: "Archive" },
  { to: "/events/manage", label: "Events" },
  { to: "/review", label: "Review Inbox" },
  { to: "/claims/new", label: "Outside Claim" },
  { to: "/admin", label: "Admin" },
];

export default function AppShell() {
  return (
    <div className="app-shell">
      <div className="ambient-fx" aria-hidden="true" />
      <header className="topbar">
        <NavLink to="/dashboard" className="brand">
          CS:house-hub
        </NavLink>
        <nav className="nav-links">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="page-container">
        <Outlet />
      </main>
    </div>
  );
}