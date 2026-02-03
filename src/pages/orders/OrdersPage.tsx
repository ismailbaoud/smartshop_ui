import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchOrders,
  confirmOrder,
  cancelOrder,
  clearError,
  clearSuccess,
} from "../../store/slices/orderSlice";
import { OrderStatus } from "../../types/enums";
import { ROUTES, getOrderDetailRoute } from "../../constants/routes";
import { OrderResponse } from "../../types/order";
import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  summaryBarStyles,
} from "../../styles/dataCardStyles";
import "./OrdersPage.css";

type SortableOrderField =
  | "id"
  | "dateOrder"
  | "subTotal"
  | "totalTTC"
  | "montant_restant";

type OrderPageFilters = {
  searchTerm: string;
  status: OrderStatus | "";
  minTotal?: number;
  maxTotal?: number;
  outstandingOnly: boolean;
};

const defaultFilters: Readonly<OrderPageFilters> = {
  searchTerm: "",
  status: "",
  minTotal: undefined,
  maxTotal: undefined,
  outstandingOnly: false,
};

const sortFieldOptions: Array<{ value: SortableOrderField; label: string }> = [
  { value: "dateOrder", label: "Order date" },
  { value: "totalTTC", label: "Total (TTC)" },
  { value: "subTotal", label: "Subtotal (HT)" },
  { value: "montant_restant", label: "Outstanding balance" },
  { value: "id", label: "Order ID" },
];

const PAGE_SIZE = 12;

const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { orders, loading, error, success } = useAppSelector(
    (state) => state.orders,
  );

  const [filters, setFilters] = useState<OrderPageFilters>(defaultFilters);
  const [sortBy, setSortBy] = useState<SortableOrderField>("dateOrder");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const cardStyles = defaultDataCardStyles;
  const summaryStyles = summaryBarStyles;

  const styles = {
    cardGrid: cardStyles.grid,
    card: cardStyles.card,
    header: cardStyles.header,
    title: cardStyles.title,
    subtitle: cardStyles.subtitle,
    metaRow: cardStyles.metaRow,
    metaChip: cardStyles.metaChip,
    section: cardStyles.section,
    sectionLabel: cardStyles.sectionLabel,
    sectionValue: cardStyles.sectionValue,
    badgeRow: cardStyles.badgeRow,
    actions: cardStyles.actions,
    summaryBar: summaryStyles.container,
    summaryHighlight: summaryStyles.highlight,
    summaryPagination: summaryStyles.paginationRow,
  };

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      const timer = window.setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [dispatch, error]);

  useEffect(() => {
    if (success) {
      const timer = window.setTimeout(() => {
        dispatch(clearSuccess());
      }, 3500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [dispatch, success]);

  const anyFilterActive = useMemo(() => {
    return (
      !!filters.searchTerm ||
      filters.status !== "" ||
      filters.minTotal !== undefined ||
      filters.maxTotal !== undefined ||
      filters.outstandingOnly ||
      sortBy !== "dateOrder" ||
      sortOrder !== "desc"
    );
  }, [filters, sortBy, sortOrder]);

  const formatCurrency = (amount: number | undefined | null): string => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount ?? 0);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return "N/A";
    }
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadgeClass = (status: OrderStatus): string => {
    switch (status) {
      case OrderStatus.CONFIRMED:
        return "data-status-badge data-status-badge--success";
      case OrderStatus.PANDING:
        return "data-status-badge data-status-badge--warning";
      case OrderStatus.CANCELED:
      case OrderStatus.REJECTED:
        return "data-status-badge data-status-badge--danger";
      default:
        return "data-status-badge";
    }
  };

  const getStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case OrderStatus.CONFIRMED:
        return "Confirmed";
      case OrderStatus.PANDING:
        return "Pending";
      case OrderStatus.CANCELED:
        return "Canceled";
      case OrderStatus.REJECTED:
        return "Rejected";
      default:
        return status;
    }
  };

  const handleFilterChange = <Key extends keyof OrderPageFilters>(
    field: Key,
    value: OrderPageFilters[Key],
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSortBy("dateOrder");
    setSortOrder("desc");
  };

  const getSortValue = (
    order: OrderResponse,
    field: SortableOrderField,
  ): number => {
    switch (field) {
      case "id":
        return order.id;
      case "dateOrder": {
        const time = new Date(order.dateOrder).getTime();
        return Number.isNaN(time) ? 0 : time;
      }
      case "subTotal":
        return order.subTotal ?? 0;
      case "totalTTC":
        return order.totalTTC ?? 0;
      case "montant_restant":
        return order.montant_restant ?? 0;
      default:
        return 0;
    }
  };

  const filteredAndSortedOrders = useMemo(() => {
    const term = filters.searchTerm.trim().toLowerCase();

    const filtered = orders.filter((order) => {
      if (term) {
        const clientName = order.client?.nom?.toLowerCase() ?? "";
        const orderId = String(order.id);
        const promo = order.promo?.toLowerCase() ?? "";
        const matchesTerm =
          clientName.includes(term) ||
          orderId.includes(term) ||
          promo.includes(term);
        if (!matchesTerm) {
          return false;
        }
      }

      if (filters.status && order.status !== filters.status) {
        return false;
      }

      const total = order.totalTTC ?? 0;

      if (filters.minTotal !== undefined && total < filters.minTotal) {
        return false;
      }

      if (filters.maxTotal !== undefined && total > filters.maxTotal) {
        return false;
      }

      if (filters.outstandingOnly && (order.montant_restant ?? 0) <= 0) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const valueA = getSortValue(a, sortBy);
      const valueB = getSortValue(b, sortBy);

      if (valueA === valueB) {
        return 0;
      }

      return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
    });

    return sorted;
  }, [filters, orders, sortBy, sortOrder]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredAndSortedOrders.length / PAGE_SIZE)),
    [filteredAndSortedOrders],
  );

  const currentPageOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAndSortedOrders.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedOrders, page]);

  const pageStart =
    filteredAndSortedOrders.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(filteredAndSortedOrders.length, page * PAGE_SIZE);

  const stats = useMemo(() => {
    const totalOrders = filteredAndSortedOrders.length;
    const confirmedRevenue = filteredAndSortedOrders
      .filter((order) => order.status === OrderStatus.CONFIRMED)
      .reduce((sum, order) => sum + (order.totalTTC ?? 0), 0);
    const outstandingBalance = filteredAndSortedOrders.reduce(
      (sum, order) => sum + (order.montant_restant ?? 0),
      0,
    );
    const pendingCount = filteredAndSortedOrders.filter(
      (order) => order.status === OrderStatus.PANDING,
    ).length;
    const averageOrder = totalOrders > 0 ? confirmedRevenue / totalOrders : 0;

    return {
      totalOrders,
      confirmedRevenue,
      outstandingBalance,
      pendingCount,
      averageOrder,
    };
  }, [filteredAndSortedOrders]);

  const sortLabel = useMemo(
    () =>
      sortFieldOptions.find((option) => option.value === sortBy)?.label ??
      "Order date",
    [sortBy],
  );

  useEffect(() => {
    setPage(1);
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const goToPage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) {
      return;
    }
    setPage(newPage);
  };

  const handleConfirm = async (orderId: number) => {
    if (window.confirm("Are you sure you want to confirm this order?")) {
      await dispatch(confirmOrder(orderId));
      dispatch(fetchOrders());
    }
  };

  const handleCancel = async (orderId: number) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      await dispatch(cancelOrder(orderId));
      dispatch(fetchOrders());
    }
  };

  if (loading && orders.length === 0) {
    return (
      <AdminLayout>
        <div className="admin-data-page orders-page">
          <div className="loading-surface">
            <div className="spinner-large" />
            <p className="subtitle">Loading orders…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-data-page orders-page">
        <header className="data-page-header">
          <div className="data-page-header__main">
            <h1>Orders management</h1>
            <p className="subtitle">
              Audit the full order lifecycle, outstanding balances, and
              fulfillment status.
            </p>
          </div>
          <div className="data-page-header__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => navigate(ROUTES.ORDER_CREATE)}
            >
              <span className="material-symbols-outlined">add</span>
              New order
            </button>
          </div>
        </header>

        {(error || success || loading) && (
          <div className="data-alerts">
            {error && (
              <div className="data-alert data-alert--error">{error}</div>
            )}
            {success && (
              <div className="data-alert data-alert--success">{success}</div>
            )}
            {loading && orders.length > 0 && (
              <div className="data-alert data-alert--info">
                Refreshing orders…
              </div>
            )}
          </div>
        )}

        <section className="data-controls-surface">
          <div className="data-controls-header">
            <div>
              <h2>Filters</h2>
              <p className="subtitle">
                Narrow the list by status, totals, or outstanding balances.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={resetFilters}
              disabled={!anyFilterActive}
            >
              Clear all
            </button>
          </div>

          <div className="data-controls">
            <div className="data-controls__group">
              <label
                className="data-filter-label"
                htmlFor="order-filter-search"
              >
                Search
              </label>
              <input
                id="order-filter-search"
                className="data-filter-input"
                type="search"
                placeholder="Client name, order ID, or promo code"
                value={filters.searchTerm}
                onChange={(event) =>
                  handleFilterChange("searchTerm", event.target.value)
                }
              />
            </div>

            <div className="data-controls__group">
              <label
                className="data-filter-label"
                htmlFor="order-filter-status"
              >
                Status
              </label>
              <select
                id="order-filter-status"
                className="data-filter-select"
                value={filters.status}
                onChange={(event) =>
                  handleFilterChange(
                    "status",
                    event.target.value as OrderStatus | "",
                  )
                }
              >
                <option value="">All statuses</option>
                <option value={OrderStatus.PANDING}>Pending</option>
                <option value={OrderStatus.CONFIRMED}>Confirmed</option>
                <option value={OrderStatus.CANCELED}>Canceled</option>
                <option value={OrderStatus.REJECTED}>Rejected</option>
              </select>
            </div>

            <div className="data-controls__group">
              <label
                className="data-filter-label"
                htmlFor="order-filter-min-total"
              >
                Minimum total €
              </label>
              <input
                id="order-filter-min-total"
                className="data-filter-input"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={filters.minTotal ?? ""}
                onChange={(event) =>
                  handleFilterChange(
                    "minTotal",
                    event.target.value
                      ? parseFloat(event.target.value)
                      : undefined,
                  )
                }
              />
            </div>

            <div className="data-controls__group">
              <label
                className="data-filter-label"
                htmlFor="order-filter-max-total"
              >
                Maximum total €
              </label>
              <input
                id="order-filter-max-total"
                className="data-filter-input"
                type="number"
                min="0"
                step="0.01"
                placeholder="1000.00"
                value={filters.maxTotal ?? ""}
                onChange={(event) =>
                  handleFilterChange(
                    "maxTotal",
                    event.target.value
                      ? parseFloat(event.target.value)
                      : undefined,
                  )
                }
              />
            </div>

            <label className="data-filter-checkbox">
              <input
                type="checkbox"
                checked={filters.outstandingOnly}
                onChange={(event) =>
                  handleFilterChange("outstandingOnly", event.target.checked)
                }
              />
              <span>Outstanding balance only</span>
            </label>

            <div className="data-controls__group">
              <label className="data-filter-label" htmlFor="order-sort-field">
                Sort by
              </label>
              <select
                id="order-sort-field"
                className="data-filter-select"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortableOrderField)
                }
              >
                {sortFieldOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={() =>
                setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
              }
            >
              <span className="material-symbols-outlined">swap_vert</span>
              {sortOrder === "asc" ? "Ascending" : "Descending"}
            </button>
          </div>
        </section>

        <section className="data-stats-grid">
          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              checklist_rtl
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Total orders</span>
              <span className="data-stat-card__value">{stats.totalOrders}</span>
              <span className="data-stat-card__hint">
                Matching current filters
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              payments
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Confirmed revenue</span>
              <span className="data-stat-card__value">
                {formatCurrency(stats.confirmedRevenue)}
              </span>
              <span className="data-stat-card__hint">
                Sum of confirmed orders (TTC)
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              warning
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Outstanding balance</span>
              <span className="data-stat-card__value">
                {formatCurrency(stats.outstandingBalance)}
              </span>
              <span className="data-stat-card__hint">
                Remaining to collect across orders
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              query_stats
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Average order value</span>
              <span className="data-stat-card__value">
                {formatCurrency(stats.averageOrder)}
              </span>
              <span className="data-stat-card__hint">
                Based on confirmed orders
              </span>
            </div>
          </article>
        </section>

        <section className="data-table-surface">
          {filteredAndSortedOrders.length === 0 ? (
            <div className="data-empty-state">
              <span className="data-empty-state__icon">🗒️</span>
              <span>No orders match your current filters.</span>
            </div>
          ) : (
            <>
              <div style={styles.cardGrid}>
                {currentPageOrders.map((order) => {
                  const itemsCount = order.orderItems?.length ?? 0;
                  const outstanding = order.montant_restant ?? 0;

                  return (
                    <article key={order.id} style={styles.card}>
                      <header style={styles.header}>
                        <h3 style={styles.title}>Order #{order.id}</h3>
                        <p style={styles.subtitle}>
                          {formatDate(order.dateOrder)}
                        </p>
                        <div style={styles.metaRow}>
                          <span style={styles.metaChip}>
                            {itemsCount} {itemsCount === 1 ? "item" : "items"}
                          </span>
                          {order.promo && (
                            <span style={styles.metaChip}>
                              Promo: {order.promo}
                            </span>
                          )}
                        </div>
                      </header>

                      <div style={styles.section}>
                        <span style={styles.sectionLabel}>Client</span>
                        <span style={styles.sectionValue}>
                          {order.client?.nom ?? "N/A"}
                        </span>
                      </div>

                      <div style={styles.section}>
                        <span style={styles.sectionLabel}>Subtotal (HT)</span>
                        <span style={styles.sectionValue}>
                          {formatCurrency(order.subTotal)}
                        </span>
                      </div>

                      <div style={styles.section}>
                        <span style={styles.sectionLabel}>Total (TTC)</span>
                        <span style={styles.sectionValue}>
                          {formatCurrency(order.totalTTC)}
                        </span>
                      </div>

                      <div style={styles.section}>
                        <span style={styles.sectionLabel}>
                          Outstanding balance
                        </span>
                        <span style={styles.sectionValue}>
                          {outstanding > 0
                            ? formatCurrency(outstanding)
                            : "Paid"}
                        </span>
                      </div>

                      <div style={styles.badgeRow}>
                        <span className={getStatusBadgeClass(order.status)}>
                          {getStatusLabel(order.status)}
                        </span>
                        {outstanding > 0 && (
                          <span className="data-chip">Balance due</span>
                        )}
                      </div>

                      <div style={styles.actions}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--compact"
                          onClick={() =>
                            navigate(getOrderDetailRoute(order.id))
                          }
                        >
                          View
                        </button>
                        {order.status === OrderStatus.PANDING && (
                          <>
                            <button
                              type="button"
                              className="btn btn--secondary btn--compact"
                              onClick={() => handleConfirm(order.id)}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="btn btn--danger btn--compact"
                              onClick={() => handleCancel(order.id)}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {order.status === OrderStatus.CONFIRMED && (
                          <button
                            type="button"
                            className="btn btn--danger btn--compact"
                            onClick={() => handleCancel(order.id)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div style={styles.summaryBar}>
                <span>
                  Showing{" "}
                  <strong style={styles.summaryHighlight}>{pageStart}</strong>–
                  <strong style={styles.summaryHighlight}>{pageEnd}</strong> of{" "}
                  <strong style={styles.summaryHighlight}>
                    {filteredAndSortedOrders.length}
                  </strong>{" "}
                  matching orders
                </span>
                <span>
                  Sorted by{" "}
                  <strong style={styles.summaryHighlight}>{sortLabel}</strong> (
                  <span style={styles.summaryHighlight}>
                    {sortOrder === "asc" ? "ascending" : "descending"}
                  </span>
                  )
                </span>
                <div style={styles.summaryPagination}>
                  <button
                    type="button"
                    className="btn btn--ghost btn--compact"
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                  >
                    Previous
                  </button>
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--compact"
                    onClick={() => goToPage(page + 1)}
                    disabled={page === totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};

export default OrdersPage;
