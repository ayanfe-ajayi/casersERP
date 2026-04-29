import React, { useState } from "react";
import { AuthProvider, useAuth } from "./hooks/useAuth.jsx";
import AuthPage from "./components/auth/AuthPage.jsx";
import Dashboard from "./components/dashboard/Dashboard.jsx";
import Projects from "./components/projects/Projects.jsx";
import Finance from "./components/finance/Finance.jsx";
import Pipeline from "./components/pipeline/Pipeline.jsx";
import HR from "./components/hr/HR.jsx";
import ExecutiveReport from "./components/reports/ExecutiveReport.jsx";
import UserManagement from "./components/auth/UserManagement.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "⊞", roles: null },
  { id: "projects", label: "Client Projects", icon: "◈", roles: null },
  { id: "finance", label: "Finance", icon: "◎", roles: ["admin", "finance"] },
  {
    id: "pipeline",
    label: "Biz Dev Pipeline",
    icon: "◑",
    roles: ["admin", "bizdev", "pm"],
  },
  { id: "hr", label: "HR & Admin Ops", icon: "◐", roles: ["admin", "hr"] },
  {
    id: "report",
    label: "Executive Report",
    icon: "◉",
    roles: ["admin", "pm"],
  },
  { id: "users", label: "User Management", icon: "⊡", roles: ["admin"] },
];

const ROLE_LABELS = {
  admin: "Admin",
  finance: "Finance",
  hr: "HR / Admin",
  bizdev: "Biz Dev",
  pm: "Project Manager",
  staff: "Staff",
};

function AppInner() {
  const { user, profile, loading, signOut } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  if (loading)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#F7F5FA",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ marginBottom: "16px" }}>
            <span
              style={{
                fontWeight: "800",
                fontSize: "28px",
                color: "#5C2D6E",
                letterSpacing: "-0.5px",
              }}
            >
              casers
            </span>
            <span
              style={{
                fontWeight: "800",
                fontSize: "28px",
                color: "#9B2FA0",
                letterSpacing: "-0.5px",
              }}
            >
              {" "}
              group
            </span>
          </div>
          <div style={{ color: "#A896B8", fontSize: "13px" }}>
            Loading workspace…
          </div>
        </div>
      </div>
    );

  if (!user) return <AuthPage />;

  const role = profile?.role || "staff";
  const visible = NAV.filter((n) => !n.roles || n.roles.includes(role));
  const activePage = visible.find((n) => n.id === page) ? page : "dashboard";

  const pages = {
    dashboard: <Dashboard />,
    projects: <Projects />,
    finance: <Finance />,
    pipeline: <Pipeline />,
    hr: <HR />,
    report: <ExecutiveReport />,
    users: <UserManagement />,
  };

  const sideW = collapsed ? 64 : 240;

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#F7F5FA",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* ── Sidebar ── */}
      <div
        style={{
          width: sideW,
          minHeight: "100vh",
          background: "#fff",
          borderRight: "1px solid #E2D9EB",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s ease",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 100,
          overflow: "hidden",
          boxShadow: "2px 0 12px rgba(92,45,110,0.05)",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: collapsed ? "20px 14px" : "22px 20px",
            borderBottom: "1px solid #F0ECF5",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexShrink: 0,
          }}
        >
          {collapsed ? (
            <div
              style={{
                width: "32px",
                height: "32px",
                background: "#5C2D6E",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <span
                style={{ color: "#fff", fontWeight: "800", fontSize: "12px" }}
              >
                CG
              </span>
            </div>
          ) : (
            <div style={{ overflow: "hidden" }}>
              <div style={{ whiteSpace: "nowrap", lineHeight: 1.1 }}>
                <span
                  style={{
                    fontWeight: "800",
                    fontSize: "20px",
                    color: "#5C2D6E",
                    letterSpacing: "-0.3px",
                  }}
                >
                  casers
                </span>
              </div>
              <div style={{ whiteSpace: "nowrap", lineHeight: 1.1 }}>
                <span
                  style={{
                    fontWeight: "800",
                    fontSize: "20px",
                    color: "#9B2FA0",
                    letterSpacing: "-0.3px",
                  }}
                >
                  group
                </span>
              </div>
              <div
                style={{
                  color: "#A896B8",
                  fontSize: "10px",
                  fontWeight: "500",
                  marginTop: "2px",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Workspace
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav
          style={{
            flex: 1,
            padding: "12px 8px",
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          {visible.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: collapsed ? "10px" : "9px 12px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  background: active ? "#F3EAF7" : "transparent",
                  border: active
                    ? "1.5px solid #C9A8DC"
                    : "1.5px solid transparent",
                  borderRadius: "10px",
                  cursor: "pointer",
                  marginBottom: "2px",
                  color: active ? "#5C2D6E" : "#7A6885",
                  fontSize: "13px",
                  fontWeight: active ? "600" : "400",
                  textAlign: "left",
                  fontFamily: "'Poppins', sans-serif",
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ fontSize: "16px", flexShrink: 0 }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span
                    style={{ overflow: "hidden", textOverflow: "ellipsis" }}
                  >
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Profile + Sign out */}
        <div
          style={{
            padding: "10px 8px",
            borderTop: "1px solid #F0ECF5",
            flexShrink: 0,
          }}
        >
          {!collapsed && (
            <div
              style={{
                padding: "8px 12px",
                marginBottom: "6px",
                background: "#F7F5FA",
                borderRadius: "10px",
              }}
            >
              <div
                style={{
                  color: "#2D1535",
                  fontSize: "13px",
                  fontWeight: "600",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {profile?.full_name || user?.email}
              </div>
              <div
                style={{
                  color: "#9B2FA0",
                  fontSize: "11px",
                  fontWeight: "600",
                  marginTop: "2px",
                }}
              >
                {ROLE_LABELS[role] || role}
              </div>
            </div>
          )}
          <button
            onClick={signOut}
            title="Sign Out"
            style={{
              width: "100%",
              padding: collapsed ? "9px" : "8px 12px",
              background: "#FEF0EE",
              border: "1px solid #F5B7B1",
              borderRadius: "10px",
              color: "#C0392B",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              justifyContent: collapsed ? "center" : "flex-start",
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            <span>⎋</span>
            {!collapsed && "Sign Out"}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            position: "absolute",
            top: "55px",
            right: "-1px",
            width: "24px",
            height: "24px",
            background: "#fff",
            border: "1.5px solid #E2D9EB",
            borderRadius: "20%",
            cursor: "pointer",
            color: "#9B2FA0",
            fontSize: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 101,
            boxShadow: "0 2px 8px rgba(92,45,110,0.12)",
          }}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </div>

      {/* ── Main Content ── */}
      <div
        style={{
          marginLeft: sideW,
          flex: 1,
          transition: "margin-left 0.25s ease",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Topbar */}
        <div
          style={{
            height: "56px",
            background: "#fff",
            borderBottom: "1px solid #E2D9EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 28px",
            position: "sticky",
            top: 0,
            zIndex: 50,
            boxShadow: "0 1px 4px rgba(92,45,110,0.05)",
          }}
        >
          <div
            style={{ color: "#5C2D6E", fontSize: "15px", fontWeight: "600" }}
          >
            {visible.find((n) => n.id === activePage)?.label || "Dashboard"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div
              style={{
                width: "7px",
                height: "7px",
                background: "#1A7F45",
                borderRadius: "50%",
              }}
            />
            <span
              style={{ color: "#A896B8", fontSize: "11px", fontWeight: "500" }}
            >
              Live
            </span>
          </div>
        </div>

        {/* Page */}
        <div style={{ flex: 1, padding: "28px 28px 48px", overflowY: "auto" }}>
          {pages[activePage]}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
