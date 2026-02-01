import React, { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";

import { getFidelityLabel } from "../../utils/fidelity";

interface ClientLayoutProps {
  children: React.ReactNode;
}

type NavigationItem = {
  icon: string;
  label: string;
  description?: string;
  route: string;
};

const sidebarBaseStyle: React.CSSProperties = {
  transition: "width 240ms ease, transform 240ms ease",
  zIndex: 950,
};

const collapsedSidebarStyle: React.CSSProperties = {
  width: "92px",
};

const expandedSidebarStyle: React.CSSProperties = {
  width: "260px",
};

const topBarStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "1.1rem 2rem",
  gap: "1.5rem",
  position: "sticky",
  top: 0,
  background: "var(--color-surface-0)",
  boxShadow: "var(--shadow-sm)",
  borderBottom: "1px solid rgba(16, 20, 34, 0.08)",
  zIndex: 40,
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

const ClientLayout: React.FC<ClientLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, loading } = useAuth();
  const hasLinkedProfile = Boolean(user?.client);
  const fidelityLabel = getFidelityLabel(user?.client?.niveauDeFidelite);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigationItems: NavigationItem[] = useMemo(
    () => [
      {
        icon: "dashboard",
        label: "Dashboard",
        description: "Vue d’ensemble",
        route: ROUTES.CLIENT_DASHBOARD,
      },
      {
        icon: "shopping_bag",
        label: "Catalogue",
        description: "Parcourir les produits",
        route: ROUTES.CLIENT_SHOP,
      },
      {
        icon: "receipt_long",
        label: "Mes commandes",
        description: "Historique & détails",
        route: ROUTES.CLIENT_ORDERS,
      },
      {
        icon: "badge",
        label: "Mon profil",
        description: "Informations et fidélité",
        route: ROUTES.CLIENT_PROFILE,
      },
    ],
    [],
  );

  const isActiveRoute = useCallback(
    (route: string) => location.pathname.startsWith(route),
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
                loyalty
              </span>
              {!sidebarCollapsed && (
                <div>
                  <div className="sidebar__brand-text">SmartShop Client</div>
                  <div
                    className="subtitle"
                    style={{ fontSize: "0.7rem", marginTop: "0.2rem" }}
                  >
                    Accès B2B sécurisé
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
              onClick={() => handleNavigate(ROUTES.CLIENT_SHOP)}
            >
              <span className="material-symbols-outlined">shopping_cart</span>
              {!sidebarCollapsed && "Accéder au catalogue"}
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
                {user?.userName?.charAt(0) ?? "C"}
              </div>
              {!sidebarCollapsed && (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontWeight: 600 }}>
                    {user?.userName ?? "Client"}
                  </span>
                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                    {user?.role ?? "CLIENT"}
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
              {!sidebarCollapsed && "Se déconnecter"}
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
                placeholder="Rechercher une commande ou un produit…"
                style={searchInputStyle}
                aria-label="Recherche client"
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
            <span className="badge badge--info">{fidelityLabel}</span>

            <button
              type="button"
              className="btn btn--ghost"
              style={{ padding: "0.55rem" }}
              onClick={() => handleNavigate(ROUTES.CLIENT_PROFILE)}
              disabled={!hasLinkedProfile}
            >
              <span className="material-symbols-outlined">account_circle</span>
            </button>
          </div>
        </header>

        <div className="layout-content">{children}</div>
      </main>
    </div>
  );
};

export default ClientLayout;
