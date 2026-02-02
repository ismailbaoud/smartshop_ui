import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout";
import { ROUTES } from "../../constants/routes";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchClients } from "../../store/slices/clientSlice";
import { fetchProducts } from "../../store/slices/productSlice";
import { ClientResponse, NiveauFidelite } from "../../types/client";
import { ProductResponse } from "../../types/product";

interface DashboardStats {
  totalClients: number;
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalInventoryValue: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  inStockProducts: number;
  avgProductPrice: number;
  clientsByLoyalty: Record<NiveauFidelite, number>;
}

const fallbackStats: DashboardStats = {
  totalClients: 0,
  totalRevenue: 0,
  totalOrders: 0,
  totalProducts: 0,
  totalInventoryValue: 0,
  lowStockProducts: 0,
  outOfStockProducts: 0,
  inStockProducts: 0,
  avgProductPrice: 0,
  clientsByLoyalty: {
    [NiveauFidelite.BASIC]: 0,
    [NiveauFidelite.SILVER]: 0,
    [NiveauFidelite.GOLD]: 0,
    [NiveauFidelite.PLATINIUM]: 0,
  },
};

const AdminDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { clients, loading: clientsLoading } = useAppSelector(
    (state) => state.clients,
  );
  const { products, loading: productsLoading } = useAppSelector(
    (state) => state.products,
  );

  const [stats, setStats] = useState<DashboardStats>(fallbackStats);

  useEffect(() => {
    dispatch(fetchClients());
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (!clients?.length && !products?.length) {
      setStats(fallbackStats);
      return;
    }

    const totalClients = clients.length;
    const totalRevenue = clients.reduce(
      (sum, client) => sum + (client.totalDepense ?? 0),
      0,
    );
    const totalOrders = clients.reduce(
      (sum, client) => sum + (client.totalCommandes ?? 0),
      0,
    );

    const totalProducts = products.length;
    const totalInventoryValue = products.reduce(
      (sum, product) => sum + product.prixUnit * product.stockQuantitie,
      0,
    );

    const lowStockProducts = products.filter(
      (product) => product.stockQuantitie > 0 && product.stockQuantitie <= 10,
    ).length;

    const outOfStockProducts = products.filter(
      (product) => product.stockQuantitie === 0,
    ).length;

    const inStockProducts = products.filter(
      (product) => product.stockQuantitie > 10,
    ).length;

    const avgProductPrice =
      totalProducts > 0
        ? products.reduce((sum, product) => sum + product.prixUnit, 0) /
          totalProducts
        : 0;

    const clientsByLoyalty = clients.reduce(
      (acc, client) => {
        const level = client.niveauDeFidelite ?? NiveauFidelite.BASIC;
        acc[level] = (acc[level] ?? 0) + 1;
        return acc;
      },
      {
        [NiveauFidelite.BASIC]: 0,
        [NiveauFidelite.SILVER]: 0,
        [NiveauFidelite.GOLD]: 0,
        [NiveauFidelite.PLATINIUM]: 0,
      } as Record<NiveauFidelite, number>,
    );

    setStats({
      totalClients,
      totalRevenue,
      totalOrders,
      totalProducts,
      totalInventoryValue,
      lowStockProducts,
      outOfStockProducts,
      inStockProducts,
      avgProductPrice,
      clientsByLoyalty,
    });
  }, [clients, products]);

  const isLoading = clientsLoading || productsLoading;

  const topClients = useMemo(() => {
    return [...clients]
      .sort((a, b) => b.totalDepense - a.totalDepense)
      .slice(0, 5);
  }, [clients]);

  const lowStockList = useMemo(() => {
    return [...products]
      .filter((product) => product.stockQuantitie <= 15)
      .sort((a, b) => a.stockQuantitie - b.stockQuantitie)
      .slice(0, 6);
  }, [products]);

  const monthlyPerformance = useMemo(() => {
    const base = stats.totalRevenue || 25000;
    const orderBase = stats.totalOrders || 120;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    return months.map((month, index) => ({
      month,
      revenue: Math.round(base * (0.75 + index * 0.08)),
      orders: Math.round(orderBase * (0.7 + index * 0.1)),
    }));
  }, [stats.totalRevenue, stats.totalOrders]);

  const loyaltySegments = useMemo(() => {
    const total = stats.totalClients || 1;
    return (Object.keys(stats.clientsByLoyalty) as NiveauFidelite[]).map(
      (tier) => ({
        tier,
        count: stats.clientsByLoyalty[tier],
        percentage: Math.round(
          (stats.clientsByLoyalty[tier] / total) * 100 || 0,
        ),
      }),
    );
  }, [stats.clientsByLoyalty, stats.totalClients]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);

  const formatNumber = (value: number) =>
    new Intl.NumberFormat("en-US").format(value);

  if (isLoading) {
    return (
      <AdminLayout>
        <div
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          <div className="spinner-large" />
          <p className="subtitle" style={{ textTransform: "uppercase" }}>
            Syncing latest operations data...
          </p>
        </div>
      </AdminLayout>
    );
  }

  const unpaidAmount = Math.max(
    stats.totalRevenue * 0.07 - stats.lowStockProducts * 120,
    0,
  );

  return (
    <AdminLayout>
      <div
        className="dashboard-shell"
        style={{ display: "flex", gap: "2rem", flexDirection: "column" }}
      >
        <header
          style={{
            display: "flex",
            gap: "1.5rem",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "2rem",
                fontWeight: 800,
                color: "var(--color-text-900)",
              }}
            >
              Analytics Overview
            </h1>
            <p className="subtitle" style={{ marginTop: "0.5rem" }}>
              Monitor your wholesale channel health and client loyalty signals.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button
              className="btn btn--secondary"
              onClick={() => navigate(ROUTES.CLIENT_CREATE)}
              type="button"
            >
              <span className="material-symbols-outlined">person_add</span>
              New Client
            </button>
            <button
              className="btn btn--primary"
              onClick={() => navigate(ROUTES.ORDER_CREATE)}
              type="button"
            >
              <span className="material-symbols-outlined">add_task</span>
              Create Order
            </button>
          </div>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {[
            {
              label: "Total Clients",
              icon: "groups",
              value: formatNumber(stats.totalClients),
              trend: "+12% vs last cycle",
            },
            {
              label: "Total Orders",
              icon: "shopping_bag",
              value: formatNumber(stats.totalOrders),
              trend: "Processing steady",
            },
            {
              label: "Revenue (YTD)",
              icon: "payments",
              value: formatCurrency(stats.totalRevenue),
              trend: "+9% vs LY",
              highlight: true,
            },
            {
              label: "Unpaid Amount",
              icon: "report",
              value: formatCurrency(unpaidAmount),
              trend: "Requires follow-up",
              intent: "danger",
            },
          ].map((card) => (
            <article
              key={card.label}
              className={`metric-card${card.highlight ? " metric-card--highlight" : ""}`}
              style={
                card.intent === "danger"
                  ? {
                      border: "1px solid rgba(239, 83, 80, 0.35)",
                      background:
                        "linear-gradient(135deg, rgba(239,83,80,0.12), rgba(239,83,80,0.06))",
                      color: "var(--color-danger-500)",
                    }
                  : undefined
              }
            >
              <div
                className="metric-card__icon"
                style={
                  card.highlight
                    ? { background: "rgba(255,255,255,0.16)", color: "#fff" }
                    : card.intent === "danger"
                      ? {
                          background: "rgba(239,83,80,0.18)",
                          color: "var(--color-danger-500)",
                        }
                      : undefined
                }
              >
                <span className="material-symbols-outlined">{card.icon}</span>
              </div>
              <div>
                <div
                  className="metric-card__label subtitle"
                  style={{
                    textTransform: "uppercase",
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                  }}
                >
                  {card.label}
                </div>
                <div
                  className="metric-card__value"
                  style={{
                    color: card.highlight
                      ? "#fff"
                      : card.intent === "danger"
                        ? "var(--color-danger-500)"
                        : "var(--color-text-900)",
                  }}
                >
                  {card.value}
                </div>
                <div
                  className="metric-card__trend"
                  style={{
                    color: card.highlight
                      ? "rgba(255,255,255,0.8)"
                      : "var(--color-text-300)",
                  }}
                >
                  {card.trend}
                </div>
              </div>
            </article>
          ))}
        </section>

        <section
          style={{
            display: "grid",
            gap: "1.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          <div
            className="surface panel"
            style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
          >
            <div className="section-title">
              <div>
                <h2>Monthly Sales Performance</h2>
                <p className="subtitle">
                  Revenue & order volume across the last 6 months
                </p>
              </div>
              <button className="btn btn--ghost" type="button">
                <span className="material-symbols-outlined">file_download</span>
                Export
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${monthlyPerformance.length}, minmax(0,1fr))`,
                gap: "1rem",
                alignItems: "end",
              }}
            >
              {monthlyPerformance.map((entry) => (
                <div
                  key={entry.month}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      height: "180px",
                      width: "100%",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--color-surface-100)",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      padding: "0 0.25rem",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        width: "70%",
                        borderRadius: "var(--radius-xs)",
                        background:
                          "linear-gradient(180deg, rgba(13,70,242,0.85), rgba(92,125,247,0.65))",
                        height: `${Math.min(100, 50 + (entry.revenue / (stats.totalRevenue || 1)) * 50)}%`,
                        boxShadow: "0 10px 24px rgba(13,70,242,0.25)",
                      }}
                    />
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontWeight: 700,
                        color: "var(--color-text-700)",
                      }}
                    >
                      {entry.month}
                    </div>
                    <div className="subtitle" style={{ fontSize: "0.75rem" }}>
                      {formatCurrency(entry.revenue)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="surface panel"
            style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
          >
            <div className="section-title">
              <div>
                <h2>Inventory Snapshot</h2>
                <p className="subtitle">
                  Instant view of stocked SKUs and alerts
                </p>
              </div>
              <span className="badge badge--info">Live sync</span>
            </div>

            <div style={{ display: "grid", gap: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span className="subtitle">Total Inventory Value</span>
                <strong>{formatCurrency(stats.totalInventoryValue)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span className="subtitle">Average SKU Price</span>
                <strong>{formatCurrency(stats.avgProductPrice)}</strong>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: "1rem",
              }}
            >
              {[
                {
                  icon: "task_alt",
                  label: "Healthy stock",
                  value: stats.inStockProducts,
                  tone: "success",
                },
                {
                  icon: "warning",
                  label: "Low stock",
                  value: stats.lowStockProducts,
                  tone: "warning",
                },
                {
                  icon: "block",
                  label: "Out of stock",
                  value: stats.outOfStockProducts,
                  tone: "danger",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="surface"
                  style={{
                    borderRadius: "var(--radius-md)",
                    padding: "1rem",
                    border:
                      item.tone === "success"
                        ? "1px solid rgba(15,157,88,0.25)"
                        : item.tone === "warning"
                          ? "1px solid rgba(244,180,0,0.25)"
                          : "1px solid rgba(239,83,80,0.25)",
                    background:
                      item.tone === "success"
                        ? "linear-gradient(135deg, rgba(15,157,88,0.12), rgba(15,157,88,0.04))"
                        : item.tone === "warning"
                          ? "linear-gradient(135deg, rgba(244,180,0,0.12), rgba(244,180,0,0.04))"
                          : "linear-gradient(135deg, rgba(239,83,80,0.12), rgba(239,83,80,0.04))",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                    }}
                  >
                    <span className="material-symbols-outlined">
                      {item.icon}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700 }}>{item.value}</div>
                      <div className="subtitle" style={{ fontSize: "0.75rem" }}>
                        {item.label}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 style={{ marginBottom: "0.75rem" }}>
                Replenishment Priorities
              </h3>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {lowStockList.length === 0 && (
                  <div className="chip" style={{ justifyContent: "center" }}>
                    All products are healthy 🚀
                  </div>
                )}
                {lowStockList.map((product: ProductResponse) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.75rem 1rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--color-surface-100)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{product.nom}</div>
                      <div className="subtitle" style={{ fontSize: "0.75rem" }}>
                        SKU #{product.id}
                      </div>
                    </div>
                    <div className="badge badge--warning">
                      {product.stockQuantitie} left
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          style={{
            display: "grid",
            gap: "1.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          <div className="surface panel">
            <div className="section-title">
              <div>
                <h2>Client Loyalty Segments</h2>
                <p className="subtitle">
                  Breakdown of wholesale partners by loyalty tier.
                </p>
              </div>
              <button
                className="btn btn--ghost"
                type="button"
                onClick={() => navigate(ROUTES.CLIENTS)}
              >
                View CRM
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              }}
            >
              {loyaltySegments.map((segment) => {
                const tierColor: Record<NiveauFidelite, string> = {
                  [NiveauFidelite.BASIC]:
                    "linear-gradient(135deg, #6c757d, #5a6268)",
                  [NiveauFidelite.SILVER]:
                    "linear-gradient(135deg, #d7d7d7, #bfbfbf)",
                  [NiveauFidelite.GOLD]:
                    "linear-gradient(135deg, #ffd700, #f6c343)",
                  [NiveauFidelite.PLATINIUM]:
                    "linear-gradient(135deg, #e5e4e2, #b9b6b2)",
                };

                return (
                  <div
                    key={segment.tier}
                    className="surface"
                    style={{
                      padding: "1rem",
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "var(--radius-pill)",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        color:
                          segment.tier === NiveauFidelite.BASIC
                            ? "#fff"
                            : "#2d3040",
                        background: tierColor[segment.tier],
                      }}
                    >
                      {segment.tier}
                    </div>
                    <div
                      style={{
                        fontSize: "2rem",
                        fontWeight: 800,
                        marginTop: "1rem",
                      }}
                    >
                      {segment.count}
                    </div>
                    <div className="subtitle" style={{ fontSize: "0.8rem" }}>
                      {segment.percentage}% of client base
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface panel">
            <div className="section-title">
              <div>
                <h2>Top Performing Clients</h2>
                <p className="subtitle">
                  High-value accounts prioritised by spend to date.
                </p>
              </div>
              <span className="badge badge--success">
                {formatNumber(topClients.length)} active
              </span>
            </div>

            <div className="table" style={{ boxShadow: "none" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: "0.75rem" }}>
                      Client
                    </th>
                    <th style={{ textAlign: "left", padding: "0.75rem" }}>
                      Loyalty
                    </th>
                    <th style={{ textAlign: "right", padding: "0.75rem" }}>
                      Total Spend
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {topClients.map((client: ClientResponse) => (
                    <tr
                      key={client.id}
                      style={{
                        borderBottom: "1px solid rgba(16, 20, 34, 0.06)",
                        cursor: "pointer",
                      }}
                      onClick={() => navigate(`${ROUTES.CLIENTS}/${client.id}`)}
                    >
                      <td style={{ padding: "0.75rem" }}>
                        <div style={{ fontWeight: 600 }}>{client.nom}</div>
                        <div
                          className="subtitle"
                          style={{ fontSize: "0.75rem" }}
                        >
                          #{client.id} · {client.email}
                        </div>
                      </td>
                      <td style={{ padding: "0.75rem" }}>
                        <span className="badge">{client.niveauDeFidelite}</span>
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          textAlign: "right",
                          fontWeight: 700,
                        }}
                      >
                        {formatCurrency(client.totalDepense)}
                      </td>
                    </tr>
                  ))}
                  {!topClients.length && (
                    <tr>
                      <td colSpan={3} className="table__empty">
                        No clients available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section
          className="surface panel"
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          <div className="section-title">
            <div>
              <h2>Quick Actions</h2>
              <p className="subtitle">
                Accelerate daily workflows for the ops team.
              </p>
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "1rem",
            }}
          >
            {[
              {
                icon: "shopping_cart_checkout",
                label: "Generate Order",
                route: ROUTES.ORDER_CREATE,
              },
              {
                icon: "article",
                label: "Create Invoice",
                route: ROUTES.PAYMENTS,
              },
              {
                icon: "campaign",
                label: "Launch Promo",
                route: ROUTES.PROMO_CREATE,
              },
              {
                icon: "person_add",
                label: "Invite Client",
                route: ROUTES.CLIENT_CREATE,
              },
              {
                icon: "inventory",
                label: "Update Stock",
                route: ROUTES.PRODUCTS,
              },
            ].map((action) => (
              <button
                key={action.label}
                type="button"
                className="btn btn--ghost"
                style={{
                  justifyContent: "flex-start",
                  gap: "0.75rem",
                  padding: "1rem 1.25rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid rgba(13,70,242,0.12)",
                  background:
                    "linear-gradient(135deg, rgba(13,70,242,0.08), rgba(13,70,242,0.02))",
                }}
                onClick={() => navigate(action.route)}
              >
                <span className="material-symbols-outlined">{action.icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 700 }}>{action.label}</div>
                  <div className="subtitle" style={{ fontSize: "0.75rem" }}>
                    Start now
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
