import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import orderService from "../../services/orderService";
import { OrderResponse } from "../../types/order";
import ClientLayout from "../../components/layout/ClientLayout";

import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  summaryBarStyles,
  hoverAccentStyles,
} from "../../styles/dataCardStyles";

type SortableField =
  | "dateOrder"
  | "totalTTC"
  | "montant_restant"
  | "status"
  | "id";
type SortOrder = "asc" | "desc";

type SortOption = {
  value: SortableField;
  label: string;
};

type StatusFilter = "ALL" | "CONFIRMED" | "PANDING" | "CANCELED" | "REJECTED";

const PAGE_SIZE = 12;

const cardStyles = defaultDataCardStyles;
const summaryStyles = summaryBarStyles;

const sortOptions: SortOption[] = [
  { value: "dateOrder", label: "Date de commande" },
  { value: "totalTTC", label: "Montant total" },
  { value: "montant_restant", label: "Montant restant" },
  { value: "status", label: "Statut" },
  { value: "id", label: "Référence" },
];

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "Tous les statuts" },
  { value: "CONFIRMED", label: "Confirmées" },
  { value: "PANDING", label: "En attente" },
  { value: "CANCELED", label: "Annulées" },
  { value: "REJECTED", label: "Rejetées" },
];

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "1.75rem",
    minHeight: "100%",
    padding: "clamp(1.5rem, 3vw, 2.75rem)",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "1rem",
  },
  title: {
    margin: 0,
    fontSize: "clamp(2rem, 3vw, 2.4rem)",
    fontWeight: 800,
    color: "var(--color-text-900)",
  },
  subtitle: {
    margin: "0.35rem 0 0",
    fontSize: "0.95rem",
    color: "var(--color-text-400)",
  },
  headerActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  alertRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
  },
  controlsSurface: {
    background: "var(--color-surface-0)",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    boxShadow: "var(--shadow-sm)",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.35rem",
    fontWeight: 700,
    color: "var(--color-text-900)",
  },
  sectionHint: {
    margin: "0.35rem 0 0",
    fontSize: "0.92rem",
    color: "var(--color-text-400)",
  },
  controlsGrid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  },
  controlGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
  },
  statsGrid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  },
  statCard: {
    background: "var(--color-surface-0)",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    boxShadow: "var(--shadow-sm)",
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  statLabel: {
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "0.72rem",
    color: "var(--color-text-400)",
    fontWeight: 700,
  },
  statValue: {
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "var(--color-text-900)",
  },
  statHint: {
    fontSize: "0.9rem",
    color: "var(--color-text-400)",
  },
  emptyState: {
    display: "grid",
    placeItems: "center",
    gap: "0.85rem",
    padding: "2.75rem",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    background: "var(--color-surface-0)",
    boxShadow: "var(--shadow-sm)",
    color: "var(--color-text-300)",
    textAlign: "center",
  },
};

const ClientOrders: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortableField>("dateOrder");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState(1);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!user?.client?.id) {
        setOrders([]);
        setError(
          "Votre profil client n'est pas encore lié. Contactez un administrateur pour accéder à vos commandes.",
        );
        return;
      }

      const data = await orderService.getOrdersByClient(user.client.id);
      setOrders(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : null;
      setError(
        message && message.trim()
          ? message
          : "Erreur lors du chargement des commandes.",
      );
      console.error("Error loading orders:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, sortBy, sortOrder]);

  const filteredOrders = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    const filtered = orders.filter((order) => {
      const matchesKeyword =
        !keyword ||
        String(order.id).includes(keyword) ||
        (order.promo ?? "").toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "ALL" ? true : order.status === statusFilter;

      return matchesKeyword && matchesStatus;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      const direction = sortOrder === "asc" ? 1 : -1;

      if (sortBy === "dateOrder") {
        const dateA = a.dateOrder ? new Date(a.dateOrder).getTime() : 0;
        const dateB = b.dateOrder ? new Date(b.dateOrder).getTime() : 0;
        return (dateA - dateB) * direction;
      }

      if (sortBy === "totalTTC") {
        return (a.totalTTC - b.totalTTC) * direction;
      }

      if (sortBy === "montant_restant") {
        return (a.montant_restant - b.montant_restant) * direction;
      }

      if (sortBy === "status") {
        return a.status.localeCompare(b.status) * direction;
      }

      return (a.id - b.id) * direction;
    });

    return sorted;
  }, [orders, searchTerm, statusFilter, sortBy, sortOrder]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE)),
    [filteredOrders.length],
  );

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pagedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, page]);

  const pageStart =
    filteredOrders.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(filteredOrders.length, page * PAGE_SIZE);

  const stats = useMemo(() => {
    return filteredOrders.reduce(
      (acc, order) => {
        acc.totalOrders += 1;
        acc.totalAmount += order.totalTTC;
        acc.remainingAmount += order.montant_restant;
        acc.confirmed += order.status === "CONFIRMED" ? 1 : 0;
        acc.pending += order.status === "PANDING" ? 1 : 0;
        acc.canceled += order.status === "CANCELED" ? 1 : 0;
        acc.rejected += order.status === "REJECTED" ? 1 : 0;
        return acc;
      },
      {
        totalOrders: 0,
        totalAmount: 0,
        remainingAmount: 0,
        confirmed: 0,
        pending: 0,
        canceled: 0,
        rejected: 0,
      },
    );
  }, [filteredOrders]);

  const formatDate = (value: string | null | undefined) => {
    if (!value) {
      return "Date inconnue";
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "Date inconnue";
    }

    return date.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-MA", {
      style: "currency",
      currency: "MAD",
    }).format(amount);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "data-status-badge data-status-badge--success";
      case "PANDING":
        return "data-status-badge data-status-badge--warning";
      case "CANCELED":
      case "REJECTED":
        return "data-status-badge data-status-badge--danger";
      default:
        return "data-status-badge";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "Confirmée";
      case "PANDING":
        return "En attente";
      case "CANCELED":
        return "Annulée";
      case "REJECTED":
        return "Rejetée";
      default:
        return status;
    }
  };

  const goToPage = (target: number) => {
    if (target < 1 || target > totalPages) {
      return;
    }
    setPage(target);
  };

  const resetControls = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setSortBy("dateOrder");
    setSortOrder("desc");
  };

  if (loading) {
    return (
      <ClientLayout>
        <div className="admin-data-page" style={styles.root}>
          <div className="loading-surface">
            <div className="spinner-large" />
            <p style={styles.subtitle}>Chargement des commandes…</p>
          </div>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <div className="admin-data-page" style={styles.root}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.headerTitle}>Mes commandes</h1>
            <p style={styles.subtitle}>
              Consultez l’historique de vos achats, les montants restants et
              accédez au détail complet de chaque commande.
            </p>
          </div>
          <div style={styles.headerActions}>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={() => navigate("/client/dashboard")}
            >
              ← Retour
            </button>
          </div>
        </header>

        {error && (
          <div className="data-alert data-alert--error" style={styles.alertRow}>
            <span aria-hidden="true">⚠️</span>
            <span>{error}</span>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={loadOrders}
            >
              Réessayer
            </button>
          </div>
        )}

        <section style={styles.controlsSurface}>
          <div className="data-controls-header">
            <div>
              <h2 style={styles.sectionTitle}>Filtrer vos commandes</h2>
              <p style={styles.sectionHint}>
                Recherchez par référence ou code promo, filtrez par statut et
                triez selon vos priorités.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={resetControls}
              disabled={
                !searchTerm &&
                statusFilter === "ALL" &&
                sortBy === "dateOrder" &&
                sortOrder === "desc"
              }
            >
              Réinitialiser
            </button>
          </div>

          <div style={styles.controlsGrid}>
            <label style={styles.controlGroup}>
              <span className="data-filter-label">Recherche</span>
              <input
                type="search"
                className="data-filter-input"
                placeholder="Référence commande ou code promo"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Rechercher une commande"
              />
            </label>

            <label style={styles.controlGroup}>
              <span className="data-filter-label">Statut</span>
              <select
                className="data-filter-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                aria-label="Filtrer par statut de commande"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={styles.controlGroup}>
              <span className="data-filter-label">Trier par</span>
              <select
                className="data-filter-select"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortableField)
                }
                aria-label="Choisir le critère de tri"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={styles.controlGroup}>
              <span className="data-filter-label">Ordre</span>
              <select
                className="data-filter-select"
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(event.target.value as SortOrder)
                }
                aria-label="Choisir l'ordre de tri"
              >
                <option value="desc">Descendant</option>
                <option value="asc">Ascendant</option>
              </select>
            </label>
          </div>
        </section>

        <section style={styles.statsGrid}>
          <article style={styles.statCard}>
            <span style={styles.statLabel}>Commandes affichées</span>
            <span style={styles.statValue}>{stats.totalOrders}</span>
            <span style={styles.statHint}>Correspondant à vos filtres</span>
          </article>
          <article style={styles.statCard}>
            <span style={styles.statLabel}>Total TTC</span>
            <span style={styles.statValue}>
              {formatCurrency(stats.totalAmount)}
            </span>
            <span style={styles.statHint}>Somme des montants TTC</span>
          </article>
          <article style={styles.statCard}>
            <span style={styles.statLabel}>Montant restant</span>
            <span style={styles.statValue}>
              {formatCurrency(stats.remainingAmount)}
            </span>
            <span style={styles.statHint}>Paiements à compléter</span>
          </article>
          <article style={styles.statCard}>
            <span style={styles.statLabel}>Répartition des statuts</span>
            <div style={cardStyles.metaRow}>
              <span style={cardStyles.metaChip}>
                Confirmées : {stats.confirmed}
              </span>
              <span style={cardStyles.metaChip}>
                En attente : {stats.pending}
              </span>
              <span style={cardStyles.metaChip}>
                Annulées : {stats.canceled}
              </span>
              <span style={cardStyles.metaChip}>
                Rejetées : {stats.rejected}
              </span>
            </div>
          </article>
        </section>

        <section>
          {filteredOrders.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={{ fontSize: "2.2rem" }} aria-hidden="true">
                📨
              </span>
              <p>Aucune commande ne correspond à vos critères.</p>
              <button
                type="button"
                className="btn btn--ghost btn--compact"
                onClick={resetControls}
              >
                Effacer les filtres
              </button>
            </div>
          ) : (
            <>
              <div style={cardStyles.grid}>
                {pagedOrders.map((order) => {
                  const isHovered = hoveredId === order.id;
                  const itemsCount = order.orderItems?.length ?? 0;

                  return (
                    <article
                      key={order.id}
                      style={{
                        ...cardStyles.card,
                        cursor: "pointer",
                        ...(isHovered ? hoverAccentStyles : {}),
                      }}
                      tabIndex={0}
                      role="button"
                      onClick={() => navigate(`/client/orders/${order.id}`)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          navigate(`/client/orders/${order.id}`);
                        }
                      }}
                      onMouseEnter={() => setHoveredId(order.id)}
                      onMouseLeave={() =>
                        setHoveredId((current) =>
                          current === order.id ? null : current,
                        )
                      }
                    >
                      <header style={cardStyles.header}>
                        <h3 style={cardStyles.title}>Commande #{order.id}</h3>
                        <div style={cardStyles.metaRow}>
                          <span style={cardStyles.metaChip}>
                            Créée le {formatDate(order.dateOrder)}
                          </span>
                          {order.promo && order.promo !== "NUN" && (
                            <span style={cardStyles.metaChip}>
                              Code promo {order.promo}
                            </span>
                          )}
                        </div>
                      </header>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>Montant TTC</span>
                        <span style={cardStyles.sectionValue}>
                          {formatCurrency(order.totalTTC)}
                        </span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>
                          Montant restant
                        </span>
                        <span style={cardStyles.sectionValue}>
                          {formatCurrency(order.montant_restant)}
                        </span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>Articles</span>
                        <span style={cardStyles.sectionValue}>
                          {itemsCount} article(s)
                        </span>
                      </div>

                      <div style={cardStyles.badgeRow}>
                        <span className={getStatusBadgeClass(order.status)}>
                          {getStatusLabel(order.status)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div style={summaryStyles.container}>
                <span>
                  Affichage des{" "}
                  <strong style={summaryStyles.highlight}>{pageStart}</strong>
                  {" à "}
                  <strong style={summaryStyles.highlight}>{pageEnd}</strong>
                  {" sur "}
                  <strong style={summaryStyles.highlight}>
                    {filteredOrders.length}
                  </strong>{" "}
                  commande(s)
                </span>
                <span>
                  Tri :{" "}
                  <strong style={summaryStyles.highlight}>
                    {
                      sortOptions.find((option) => option.value === sortBy)
                        ?.label
                    }
                  </strong>{" "}
                  (
                  <span style={summaryStyles.highlight}>
                    {sortOrder === "asc" ? "ascendant" : "descendant"}
                  </span>
                  )
                </span>
                <div style={summaryStyles.paginationRow}>
                  <button
                    type="button"
                    className="btn btn--ghost btn--compact"
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                  >
                    Précédent
                  </button>
                  <span>
                    Page {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--compact"
                    onClick={() => goToPage(page + 1)}
                    disabled={page === totalPages}
                  >
                    Suivant
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </ClientLayout>
  );
};

export default ClientOrders;
