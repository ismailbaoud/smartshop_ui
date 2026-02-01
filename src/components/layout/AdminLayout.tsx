import React, { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";

interface AdminLayoutProps {
  children: React.ReactNode;
}

interface NavigationItem {
  icon: string;
  label: string;
  route: string;
  description?: string;
}

const sidebarBaseStyle: React.CSSProperties = {
  transition: "width 240ms ease, transform 240ms ease",
  zIndex: 950,
};

const collapsedSidebarStyle: React.CSSProperties = {
  width: "92px",
};

const expandedSidebarStyle: React.CSSProperties = {
  width: "280px",
};

const topBarStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "1.25rem 2rem",
  gap: "1.5rem",
  position: "sticky",
  top: 0,
  zIndex: 40,
  background: "var(--color-surface-0)",
  boxShadow: "var(--shadow-sm)",
  borderBottom: "1px solid rgba(16, 20, 34, 0.08)",
};

const searchContainerStyle: React.CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  width: "min(320px, 100%)",
};

const searchInputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.75rem 1rem 0.75rem 3rem",
  borderRadius: "var(--radius-sm)",
  border: "1px solid rgba(16, 20, 34, 0.12)",
  background: "var(--color-surface-50)",
  color: "var(--color-text-700)",
  fontSize: "0.95rem",
};

const mainContentWrapperStyle: React.CSSProperties = {
  minHeight: "100vh",
  background:
    "linear-gradient(135deg, rgba(14, 70, 242, 0.04), rgba(16, 20, 34, 0.02))",
  paddingBottom: "3rem",
};

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, loading } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigationItems: NavigationItem[] = useMemo(
    () => [
      {
        icon: "grid_view",
        label: "Dashboard",
        route: ROUTES.DASHBOARD,
        description: "Analytics overview",
      },
      {
        icon: "group",
        label: "Clients",
        route: ROUTES.CLIENTS,
        description: "CRM & loyalty",
      },
      {
        icon: "inventory_2",
        label: "Products",
        route: ROUTES.PRODUCTS,
        description: "Catalog & stock",
      },
      {
        icon: "shopping_cart",
        label: "Orders",
        route: ROUTES.ORDERS,
        description: "Sales pipeline",
      },
      {
        icon: "credit_card",
        label: "Payments",
        route: ROUTES.PAYMENTS,
        description: "Cash flow",
      },
      {
        icon: "confirmation_number",
        label: "Promos",
        route: ROUTES.PROMOS,
        description: "Programs & rewards",
      },
    ],
    [],
  );

  const isActiveRoute = useCallback(
    (route: string) => {
      if (route === ROUTES.DASHBOARD) {
        return location.pathname === route;
      }
      return location.pathname.startsWith(route);
    },
    [location.pathname],
  );

  const handleNavigate = useCallback(
    (route: string) => {
      navigate(route);
      setMobileNavOpen(false);
    },
    [navigate],
  );

  const handleLogout = useCallback(async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  }, [logout, navigate]);

  return (
    <div
      className={`app-shell${sidebarCollapsed ? " app-shell--collapsed" : ""}`}
      style={{ position: "relative" }}
    >
      <aside
        className={`sidebar${mobileNavOpen ? " sidebar--open" : ""}`}
        style={{
          ...sidebarBaseStyle,
          ...(sidebarCollapsed ? collapsedSidebarStyle : expandedSidebarStyle),
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.75rem",
            height: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
            }}
          >
            <div className="sidebar__brand">
              <span className="sidebar__brand-icon material-symbols-outlined">
                hardware
              </span>
              {!sidebarCollapsed && (
                <div>
                  <div className="sidebar__brand-text">SmartShop B2B</div>
                  <div
                    className="subtitle"
                    style={{ fontSize: "0.7rem", marginTop: "0.2rem" }}
                  >
                    Hardware Distribution
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label={sidebarCollapsed ? "Expand menu" : "Collapse menu"}
              className="btn btn--ghost"
              style={{
                padding: "0.5rem",
                minWidth: "unset",
                borderRadius: "var(--radius-sm)",
              }}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
            >
              <span className="material-symbols-outlined">
                {sidebarCollapsed ? "menu_open" : "chevron_left"}
              </span>
            </button>
          </div>

          <nav className="sidebar__nav">
            {navigationItems.map((item) => {
              const active = isActiveRoute(item.route);
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavigate(item.route)}
                  className={`sidebar__item${
                    active ? " sidebar__item--active" : ""
                  }`}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    width: "100%",
                    flexDirection: "column",
                    alignItems: sidebarCollapsed ? "center" : "flex-start",
                    textAlign: sidebarCollapsed ? "center" : "left",
                    padding: sidebarCollapsed ? "0.85rem 0.5rem" : undefined,
                    gap: sidebarCollapsed ? "0.35rem" : "0.35rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: sidebarCollapsed ? "0" : "0.75rem",
                      width: "100%",
                    }}
                  >
                    <span className="material-symbols-outlined">
                      {item.icon}
                    </span>
                    {!sidebarCollapsed && (
                      <span style={{ fontWeight: 600 }}>{item.label}</span>
                    )}
                  </div>
                  {!sidebarCollapsed && item.description && (
                    <span
                      className="text-muted"
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        marginLeft: "2.3rem",
                      }}
                    >
                      {item.description}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div style={{ marginTop: "auto" }}>
            <button
              type="button"
              className="btn btn--primary"
              style={{
                width: "100%",
                justifyContent: "center",
                marginBottom: "1rem",
              }}
              onClick={() => handleNavigate(ROUTES.PRODUCT_CREATE)}
            >
              <span className="material-symbols-outlined">add_circle</span>
              {!sidebarCollapsed && "New Product"}
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.85rem",
                borderRadius: "var(--radius-sm)",
                background: "rgba(255, 255, 255, 0.08)",
              }}
            >
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "var(--radius-sm)",
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.12))",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                  fontSize: "1rem",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                {user?.userName?.charAt(0) ?? "A"}
              </div>
              {!sidebarCollapsed && (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontWeight: 600 }}>
                    {user?.userName ?? "Admin"}
                  </span>
                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                    {user?.role ?? "Administrator"}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn btn--ghost"
              style={{
                width: "100%",
                justifyContent: "center",
                marginTop: "0.75rem",
              }}
              onClick={handleLogout}
              disabled={loading}
            >
              <span className="material-symbols-outlined">logout</span>
              {!sidebarCollapsed && "Logout"}
            </button>
          </div>
        </div>
      </aside>

      <main style={mainContentWrapperStyle}>
        <header style={topBarStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1.25rem",
              flex: 1,
            }}
          >
            <button
              type="button"
              className="btn btn--ghost"
              style={{
                padding: "0.6rem",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              <span className="material-symbols-outlined">menu</span>
            </button>

            <div style={searchContainerStyle}>
              <span
                className="material-symbols-outlined"
                style={{
                  position: "absolute",
                  left: "0.9rem",
                  color: "var(--color-text-300)",
                }}
              >
                search
              </span>
              <input
                type="search"
                placeholder="Search orders, clients or products..."
                style={searchInputStyle}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
            }}
          >
            <span className="badge badge--info">
              {user?.role?.toUpperCase() ?? "ADMIN"}
            </span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <button
                type="button"
                className="btn btn--ghost"
                style={{ padding: "0.55rem" }}
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined">notifications</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                style={{ padding: "0.55rem" }}
                aria-label="Account settings"
              >
                <span className="material-symbols-outlined">settings</span>
              </button>
            </div>
          </div>
        </header>

        <section
          className="page-surface"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
            marginTop: "2rem",
          }}
        >
          <div
            className="surface panel fade-up"
            style={{
              padding: "2.25rem",
              boxShadow: "var(--shadow-md)",
              border: "1px solid rgba(16, 20, 34, 0.06)",
            }}
          >
            {children}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminLayout;
