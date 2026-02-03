import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchOrders } from "../../store/slices/orderSlice";
import { PaymentMethod, PaymentStatus } from "../../types/enums";
import { OrderResponse } from "../../types/order";
import { getOrderDetailRoute } from "../../constants/routes";
import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  summaryBarStyles,
} from "../../styles/dataCardStyles";
import "./PaymentsPage.css";

type DerivedPayment = {
  id: number;
  orderId: number;
  clientName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  banque: string;
  datePaiement: string | null;
  dateEncaissement: string | null;
  remainingAmount: number;
};

type SortablePaymentField =
  | "orderId"
  | "clientName"
  | "amount"
  | "method"
  | "status"
  | "datePaiement";

type PaymentFiltersState = {
  searchTerm: string;
  status: PaymentStatus | "";
  method: PaymentMethod | "";
  minAmount?: number;
  maxAmount?: number;
  outstandingOnly: boolean;
};

const defaultFilters: PaymentFiltersState = {
  searchTerm: "",
  status: "",
  method: "",
  minAmount: undefined,
  maxAmount: undefined,
  outstandingOnly: false,
};

const sortOptions: Array<{ value: SortablePaymentField; label: string }> = [
  { value: "datePaiement", label: "Payment date" },
  { value: "amount", label: "Amount" },
  { value: "clientName", label: "Client name" },
  { value: "orderId", label: "Order ID" },
  { value: "method", label: "Method" },
  { value: "status", label: "Status" },
];

const PAGE_SIZE = 12;

const PaymentsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { orders, loading } = useAppSelector((state) => state.orders);

  const [filters, setFilters] = useState<PaymentFiltersState>(defaultFilters);
  const [sortBy, setSortBy] = useState<SortablePaymentField>("datePaiement");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const cardStyles = defaultDataCardStyles;
  const summaryStyles = summaryBarStyles;

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const payments: DerivedPayment[] = useMemo(() => {
    return (orders ?? []).reduce<DerivedPayment[]>((acc, order) => {
      const payment = buildPaymentFromOrder(order);
      if (payment) {
        acc.push(payment);
      }
      return acc;
    }, []);
  }, [orders]);

  const anyFilterActive = useMemo(() => {
    return (
      !!filters.searchTerm ||
      filters.status !== "" ||
      filters.method !== "" ||
      filters.minAmount !== undefined ||
      filters.maxAmount !== undefined ||
      filters.outstandingOnly ||
      sortBy !== "datePaiement" ||
      sortOrder !== "desc"
    );
  }, [filters, sortBy, sortOrder]);

  const filteredPayments = useMemo(() => {
    const term = filters.searchTerm.trim().toLowerCase();

    const filtered = payments.filter((payment) => {
      if (term) {
        const matchesTerm =
          payment.clientName.toLowerCase().includes(term) ||
          String(payment.orderId).includes(term) ||
          payment.method.toLowerCase().includes(term);
        if (!matchesTerm) {
          return false;
        }
      }

      if (filters.status && payment.status !== filters.status) {
        return false;
      }

      if (filters.method && payment.method !== filters.method) {
        return false;
      }

      if (
        filters.minAmount !== undefined &&
        payment.amount < filters.minAmount
      ) {
        return false;
      }

      if (
        filters.maxAmount !== undefined &&
        payment.amount > filters.maxAmount
      ) {
        return false;
      }

      if (filters.outstandingOnly && payment.remainingAmount <= 0) {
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

      if (typeof valueA === "number" && typeof valueB === "number") {
        return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
      }

      const stringA = String(valueA).toLowerCase();
      const stringB = String(valueB).toLowerCase();

      return sortOrder === "asc"
        ? stringA.localeCompare(stringB)
        : stringB.localeCompare(stringA);
    });

    return sorted;
  }, [payments, filters, sortBy, sortOrder]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE)),
    [filteredPayments],
  );

  const pagedPayments = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredPayments.slice(start, start + PAGE_SIZE);
  }, [filteredPayments, page]);

  const pageStart =
    filteredPayments.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(filteredPayments.length, page * PAGE_SIZE);

  const stats = useMemo(() => {
    const totalPayments = filteredPayments.length;
    const totalAmount = filteredPayments.reduce(
      (sum, payment) => sum + payment.amount,
      0,
    );
    const pendingPayments = filteredPayments.filter(
      (payment) => payment.status === PaymentStatus.PENDING,
    );
    const completedPayments = filteredPayments.filter(
      (payment) => payment.status === PaymentStatus.ENCAISSE,
    );
    const rejectedPayments = filteredPayments.filter(
      (payment) => payment.status === PaymentStatus.REJETÉ,
    );

    return {
      totalPayments,
      totalAmount,
      pendingCount: pendingPayments.length,
      pendingAmount: pendingPayments.reduce(
        (sum, payment) => sum + payment.remainingAmount,
        0,
      ),
      completedCount: completedPayments.length,
      rejectedCount: rejectedPayments.length,
    };
  }, [filteredPayments]);

  const sortLabel = useMemo(
    () =>
      sortOptions.find((option) => option.value === sortBy)?.label ??
      "Payment date",
    [sortBy],
  );

  useEffect(() => {
    setPage(1);
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const goToPage = (target: number) => {
    if (target < 1 || target > totalPages) {
      return;
    }
    setPage(target);
  };

  const handleFilterChange = <Key extends keyof PaymentFiltersState>(
    field: Key,
    value: PaymentFiltersState[Key],
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSortBy("datePaiement");
    setSortOrder("desc");
  };

  const handleNavigateToOrder = (orderId: number) => {
    navigate(getOrderDetailRoute(orderId));
  };

  if (loading && payments.length === 0) {
    return (
      <AdminLayout>
        <div className="admin-data-page payments-page">
          <div className="loading-surface">
            <div className="spinner-large" />
            <p className="subtitle">Loading payments…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-data-page payments-page">
        <header className="data-page-header">
          <div className="data-page-header__main">
            <h1>Payments oversight</h1>
            <p className="subtitle">
              Track captured amounts, pending balances, and payment status
              across all orders.
            </p>
          </div>
        </header>

        {loading && payments.length > 0 && (
          <div className="data-alerts">
            <div className="data-alert data-alert--info">
              Refreshing payment records…
            </div>
          </div>
        )}

        <section className="data-controls-surface">
          <div className="data-controls-header">
            <div>
              <h2>Filters</h2>
              <p className="subtitle">
                Narrow payments by status, method, or captured amounts.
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
              <label className="data-filter-label" htmlFor="payments-search">
                Search
              </label>
              <input
                id="payments-search"
                className="data-filter-input"
                type="search"
                placeholder="Client name, order ID, or method"
                value={filters.searchTerm}
                onChange={(event) =>
                  handleFilterChange("searchTerm", event.target.value)
                }
              />
            </div>

            <div className="data-controls__group">
              <label className="data-filter-label" htmlFor="payments-status">
                Status
              </label>
              <select
                id="payments-status"
                className="data-filter-select"
                value={filters.status}
                onChange={(event) =>
                  handleFilterChange(
                    "status",
                    event.target.value as PaymentStatus | "",
                  )
                }
              >
                <option value="">All statuses</option>
                <option value={PaymentStatus.PENDING}>Pending</option>
                <option value={PaymentStatus.ENCAISSE}>Completed</option>
                <option value={PaymentStatus.REJETÉ}>Rejected</option>
              </select>
            </div>

            <div className="data-controls__group">
              <label className="data-filter-label" htmlFor="payments-method">
                Method
              </label>
              <select
                id="payments-method"
                className="data-filter-select"
                value={filters.method}
                onChange={(event) =>
                  handleFilterChange(
                    "method",
                    event.target.value as PaymentMethod | "",
                  )
                }
              >
                <option value="">All methods</option>
                <option value={PaymentMethod.ESPECES}>Cash</option>
                <option value={PaymentMethod.CHEQUE}>Cheque</option>
                <option value={PaymentMethod.VIREMENT}>Transfer</option>
              </select>
            </div>

            <div className="data-controls__group">
              <label
                className="data-filter-label"
                htmlFor="payments-min-amount"
              >
                Minimum amount €
              </label>
              <input
                id="payments-min-amount"
                className="data-filter-input"
                type="number"
                min={0}
                step={0.01}
                value={filters.minAmount ?? ""}
                onChange={(event) =>
                  handleFilterChange(
                    "minAmount",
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
                htmlFor="payments-max-amount"
              >
                Maximum amount €
              </label>
              <input
                id="payments-max-amount"
                className="data-filter-input"
                type="number"
                min={0}
                step={0.01}
                value={filters.maxAmount ?? ""}
                onChange={(event) =>
                  handleFilterChange(
                    "maxAmount",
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
              <label className="data-filter-label" htmlFor="payments-sort">
                Sort by
              </label>
              <select
                id="payments-sort"
                className="data-filter-select"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortablePaymentField)
                }
              >
                {sortOptions.map((option) => (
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
              credit_card
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Total payments</span>
              <span className="data-stat-card__value">
                {stats.totalPayments}
              </span>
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
              <span className="data-stat-card__label">Total amount</span>
              <span className="data-stat-card__value">
                {formatCurrency(stats.totalAmount)}
              </span>
              <span className="data-stat-card__hint">
                Sum of captured payments
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              hourglass_top
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Pending</span>
              <span className="data-stat-card__value">
                {stats.pendingCount}
              </span>
              <span className="data-stat-card__hint">
                {formatCurrency(stats.pendingAmount)} remaining
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              task_alt
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Completed</span>
              <span className="data-stat-card__value">
                {stats.completedCount}
              </span>
              <span className="data-stat-card__hint">Marked as encashed</span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              report
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Rejected</span>
              <span className="data-stat-card__value">
                {stats.rejectedCount}
              </span>
              <span className="data-stat-card__hint">
                Require follow-up action
              </span>
            </div>
          </article>
        </section>

        <section className="data-table-surface">
          {filteredPayments.length === 0 ? (
            <div className="data-empty-state">
              <span className="data-empty-state__icon">💳</span>
              <span>No payments match your current filters.</span>
            </div>
          ) : (
            <>
              <div style={cardStyles.grid}>
                {pagedPayments.map((payment) => {
                  const outstanding = payment.remainingAmount;
                  return (
                    <article key={payment.id} style={cardStyles.card}>
                      <header style={cardStyles.header}>
                        <h3 style={cardStyles.title}>
                          Order #{payment.orderId}
                        </h3>
                        <p style={cardStyles.subtitle}>
                          {formatDate(payment.datePaiement)}
                        </p>
                        <div style={cardStyles.metaRow}>
                          <span style={cardStyles.metaChip}>
                            {payment.clientName || "N/A"}
                          </span>
                          <span style={cardStyles.metaChip}>
                            {formatMethodLabel(payment.method)}
                          </span>
                        </div>
                      </header>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>Amount</span>
                        <span style={cardStyles.sectionValue}>
                          {formatCurrency(payment.amount)}
                        </span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>Status</span>
                        <span className={getStatusBadgeClass(payment.status)}>
                          {formatStatusLabel(payment.status)}
                        </span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>
                          Outstanding balance
                        </span>
                        <span style={cardStyles.sectionValue}>
                          {outstanding > 0
                            ? formatCurrency(outstanding)
                            : "Paid"}
                        </span>
                      </div>

                      <div style={cardStyles.actions}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--compact"
                          onClick={() => handleNavigateToOrder(payment.orderId)}
                        >
                          View order
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div style={summaryStyles.container}>
                <span>
                  Showing{" "}
                  <strong style={summaryStyles.highlight}>{pageStart}</strong>–
                  <strong style={summaryStyles.highlight}>{pageEnd}</strong> of{" "}
                  <strong style={summaryStyles.highlight}>
                    {filteredPayments.length}
                  </strong>{" "}
                  matching payments out of{" "}
                  <strong style={summaryStyles.highlight}>
                    {payments.length}
                  </strong>{" "}
                  total
                </span>
                <span>
                  Sorted by{" "}
                  <strong style={summaryStyles.highlight}>{sortLabel}</strong> (
                  <span style={summaryStyles.highlight}>
                    {sortOrder === "asc" ? "ascending" : "descending"}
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

function buildPaymentFromOrder(order: OrderResponse): DerivedPayment | null {
  if (!order) {
    return null;
  }

  const amountCaptured = Math.max(0, order.totalTTC - order.montant_restant);
  const status =
    order.montant_restant === 0
      ? PaymentStatus.ENCAISSE
      : PaymentStatus.PENDING;

  return {
    id: order.id,
    orderId: order.id,
    clientName: order.client?.nom ?? "N/A",
    amount: amountCaptured,
    method: PaymentMethod.ESPECES,
    status,
    banque: "",
    datePaiement: order.dateOrder,
    dateEncaissement:
      status === PaymentStatus.ENCAISSE ? order.dateOrder : null,
    remainingAmount: Math.max(0, order.montant_restant ?? 0),
  };
}

function getSortValue(
  payment: DerivedPayment,
  field: SortablePaymentField,
): number | string {
  switch (field) {
    case "orderId":
      return payment.orderId;
    case "clientName":
      return payment.clientName;
    case "amount":
      return payment.amount;
    case "method":
      return payment.method;
    case "status":
      return payment.status;
    case "datePaiement":
      return payment.datePaiement
        ? new Date(payment.datePaiement).getTime()
        : 0;
    default:
      return "";
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

function formatDate(value: string | null): string {
  if (!value) {
    return "N/A";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case PaymentMethod.CHEQUE:
      return "Cheque";
    case PaymentMethod.VIREMENT:
      return "Transfer";
    case PaymentMethod.ESPECES:
    default:
      return "Cash";
  }
}

function formatStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case PaymentStatus.ENCAISSE:
      return "Completed";
    case PaymentStatus.REJETÉ:
      return "Rejected";
    case PaymentStatus.PENDING:
    default:
      return "Pending";
  }
}

function getStatusBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case PaymentStatus.ENCAISSE:
      return "data-status-badge data-status-badge--success";
    case PaymentStatus.REJETÉ:
      return "data-status-badge data-status-badge--danger";
    case PaymentStatus.PENDING:
    default:
      return "data-status-badge data-status-badge--warning";
  }
}

export default PaymentsPage;
