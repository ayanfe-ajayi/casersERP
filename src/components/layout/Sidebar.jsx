import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth.jsx";

const NAV = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "▦",
    roles: ["admin", "finance", "hr", "bizdev", "pm", "staff"],
  },
  {
    id: "projects",
    label: "Client Projects",
    icon: "◈",
    roles: ["admin", "finance", "hr", "bizdev", "pm", "staff"],
  },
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
  { id: "users", label: "User Management", icon: "◫", roles: ["admin"] },
];

const ROLE_LABELS = {
  admin: "Admin",
  finance: "Finance",
  hr: "HR / Admin",
  bizdev: "Biz Dev",
  pm: "Project Manager",
  staff: "Staff",
};

export default function Layout({ page, setPage }) {
  const { profile, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const role = profile?.role || "staff";
  const visible = NAV.filter((n) => n.roles.includes(role));

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#0a0a0f",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: collapsed ? "64px" : "240px",
          minHeight: "100vh",
          background: "rgba(255,255,255,0.02)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s ease",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 100,
          overflow: "hidden",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: collapsed ? "20px 16px" : "24px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              background: "#eab308",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                color: "#0a0a0f",
                fontWeight: "800",
                fontSize: "14px",
                fontFamily: "'Syne', sans-serif",
              }}
            >
              CG
            </span>
          </div>
          {!collapsed && (
            <div>
              <div
                style={{
                  color: "#fff",
                  fontWeight: "700",
                  fontSize: "14px",
                  fontFamily: "'Syne', sans-serif",
                  lineHeight: 1.2,
                }}
              >
                Casers Group
              </div>
              <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "11px" }}>
                Workspace
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
          {visible.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: collapsed ? "10px 16px" : "10px 12px",
                background:
                  page === item.id ? "rgba(234,179,8,0.12)" : "transparent",
                border:
                  page === item.id
                    ? "1px solid rgba(234,179,8,0.2)"
                    : "1px solid transparent",
                borderRadius: "10px",
                cursor: "pointer",
                marginBottom: "2px",
                color: page === item.id ? "#eab308" : "rgba(255,255,255,0.45)",
                fontSize: "13px",
                fontWeight: page === item.id ? "600" : "400",
                textAlign: "left",
                transition: "all 0.15s",
                fontFamily: "'DM Sans', sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ fontSize: "16px", flexShrink: 0 }}>
                {item.icon}
              </span>
              {!collapsed && item.label}
            </button>
          ))}
        </nav>

        {/* Profile */}
        <div
          style={{
            padding: "12px 8px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {!collapsed && (
            <div style={{ padding: "10px 12px", marginBottom: "6px" }}>
              <div
                style={{
                  color: "#fff",
                  fontSize: "13px",
                  fontWeight: "500",
                  marginBottom: "2px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {profile?.full_name || "User"}
              </div>
              <div
                style={{
                  color: "#eab308",
                  fontSize: "11px",
                  fontWeight: "600",
                }}
              >
                {ROLE_LABELS[role] || role}
              </div>
            </div>
          )}
          <button
            onClick={signOut}
            style={{
              width: "100%",
              padding: collapsed ? "10px 16px" : "9px 12px",
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.15)",
              borderRadius: "10px",
              color: "rgba(239,68,68,0.7)",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              justifyContent: collapsed ? "center" : "flex-start",
              fontFamily: "'DM Sans', sans-serif",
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
            top: "50%",
            right: "-12px",
            width: "24px",
            height: "24px",
            background: "#1a1a2e",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "50%",
            cursor: "pointer",
            color: "rgba(255,255,255,0.4)",
            fontSize: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 101,
          }}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </div>

      {/* Main content */}
      <div
        style={{
          marginLeft: collapsed ? "64px" : "240px",
          flex: 1,
          transition: "margin-left 0.25s ease",
          minHeight: "100vh",
        }}
      >
        {/* Topbar */}
        <div
          style={{
            height: "60px",
            background: "rgba(255,255,255,0.02)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 28px",
            position: "sticky",
            top: 0,
            zIndex: 50,
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{
              color: "#fff",
              fontSize: "15px",
              fontWeight: "600",
              fontFamily: "'Syne', sans-serif",
            }}
          >
            {visible.find((n) => n.id === page)?.label || "Dashboard"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "8px",
                height: "8px",
                background: "#22c55e",
                borderRadius: "50%",
              }}
            />
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>
              Live
            </span>
          </div>
        </div>
        <div style={{ padding: "28px" }}>
          {/* Page content injected here */}
        </div>
      </div>
    </div>
  );
}
