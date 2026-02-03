import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchPromos,
  createPromo,
  clearError,
  clearSuccess,
} from "../../store/slices/promoSlice";
import { PromoRequest, PromoResponse } from "../../types/promo";
import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  summaryBarStyles,
} from "../../styles/dataCardStyles";
import "./PromosPage.css";

type SortablePromoField =
  | "code"
  | "discountPercent"
  | "dateDebut"
  | "dateFin"
  | "usageCount";

type PromoFiltersState = {
  searchTerm: string;
  activeFilter: boolean | "";
  minDiscount?: number;
  maxDiscount?: number;
  limitReachedOnly: boolean;
};

const createDefaultFilters = (): PromoFiltersState => ({
  searchTerm: "",
  activeFilter: "",
  minDiscount: undefined,
  maxDiscount: undefined,
  limitReachedOnly: false,
});

const createDefaultFormData = (): PromoRequest => {
  const today = new Date();
  const oneMonthLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  return {
    code: "",
    discountPercent: 10,
    dateDebut: today.toISOString().split("T")[0],
    dateFin: oneMonthLater.toISOString().split("T")[0],
    usageLimit: 100,
  };
};

const PAGE_SIZE = 12;

const PromosPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { promos, loading, error, success } = useAppSelector(
    (state) => state.promos,
  );

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filters, setFilters] = useState<PromoFiltersState>(
    createDefaultFilters(),
  );
  const [sortBy, setSortBy] = useState<SortablePromoField>("dateDebut");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [formData, setFormData] = useState<PromoRequest>(
    createDefaultFormData(),
  );
  const [page, setPage] = useState(1);

  const cardStyles = defaultDataCardStyles;
  const summaryStyles = summaryBarStyles;

  useEffect(() => {
    dispatch(fetchPromos());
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

  useEffect(() => {
    if (success) {
      setShowCreateForm(false);
      setFormData(createDefaultFormData());
    }
  }, [success]);

  const anyFilterActive = useMemo(() => {
    return (
      !!filters.searchTerm ||
      filters.activeFilter !== "" ||
      filters.minDiscount !== undefined ||
      filters.maxDiscount !== undefined ||
      filters.limitReachedOnly ||
      sortBy !== "dateDebut" ||
      sortOrder !== "asc"
    );
  }, [filters, sortBy, sortOrder]);

  const formatDate = (value: string): string => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "N/A";
    }
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateRange = (promo: PromoResponse): string => {
    return `${formatDate(promo.dateDebut)} → ${formatDate(promo.dateFin)}`;
  };

  const getPromoStatus = (
    promo: PromoResponse,
  ): { label: string; badgeClass: string } => {
    const now = new Date();
    const end = new Date(promo.dateFin);
    const limitReached =
      promo.usageLimit !== undefined &&
      promo.usageLimit !== null &&
      promo.usageLimit > 0 &&
      promo.usageCount >= promo.usageLimit;

    if (!promo.isActive) {
      return {
        label: "Inactive",
        badgeClass: "data-status-badge data-status-badge--danger",
      };
    }

    if (now > end) {
      return {
        label: "Expired",
        badgeClass: "data-status-badge data-status-badge--warning",
      };
    }

    if (limitReached) {
      return {
        label: "Limit reached",
        badgeClass: "data-status-badge data-status-badge--warning",
      };
    }

    return {
      label: "Active",
      badgeClass: "data-status-badge data-status-badge--success",
    };
  };

  const handleFilterChange = <Key extends keyof PromoFiltersState>(
    field: Key,
    value: PromoFiltersState[Key],
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(createDefaultFilters());
    setSortBy("dateDebut");
    setSortOrder("asc");
  };

  const getSortValue = (
    promo: PromoResponse,
    field: SortablePromoField,
  ): string | number => {
    switch (field) {
      case "code":
        return promo.code.toLowerCase();
      case "discountPercent":
        return promo.discountPercent;
      case "dateDebut":
        return new Date(promo.dateDebut).getTime();
      case "dateFin":
        return new Date(promo.dateFin).getTime();
      case "usageCount":
        return promo.usageCount;
      default:
        return "";
    }
  };

  const filteredPromos = useMemo(() => {
    const term = filters.searchTerm.trim().toLowerCase();

    return promos
      .filter((promo) => {
        if (term) {
          const matchesCode = promo.code.toLowerCase().includes(term);
          if (!matchesCode) {
            return false;
          }
        }

        if (
          filters.activeFilter !== "" &&
          promo.isActive !== filters.activeFilter
        ) {
          return false;
        }

        if (
          filters.minDiscount !== undefined &&
          promo.discountPercent < filters.minDiscount
        ) {
          return false;
        }

        if (
          filters.maxDiscount !== undefined &&
          promo.discountPercent > filters.maxDiscount
        ) {
          return false;
        }

        if (filters.limitReachedOnly) {
          const limitReached =
            promo.usageLimit !== undefined &&
            promo.usageLimit !== null &&
            promo.usageLimit > 0 &&
            promo.usageCount >= promo.usageLimit;
          if (!limitReached) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const valueA = getSortValue(a, sortBy);
        const valueB = getSortValue(b, sortBy);

        if (valueA === valueB) {
          return 0;
        }

        if (typeof valueA === "number" && typeof valueB === "number") {
          return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
        }

        const stringA = String(valueA);
        const stringB = String(valueB);

        if (sortOrder === "asc") {
          return stringA.localeCompare(stringB);
        }
        return stringB.localeCompare(stringA);
      });
  }, [filters, promos, sortBy, sortOrder]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredPromos.length / PAGE_SIZE)),
    [filteredPromos],
  );

  const pagedPromos = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredPromos.slice(start, start + PAGE_SIZE);
  }, [filteredPromos, page]);

  const pageStart =
    filteredPromos.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(filteredPromos.length, page * PAGE_SIZE);

  const stats = useMemo(() => {
    const total = filteredPromos.length;
    const active = filteredPromos.filter(
      (promo) => getPromoStatus(promo).label === "Active",
    ).length;
    const expired = filteredPromos.filter(
      (promo) => getPromoStatus(promo).label === "Expired",
    ).length;
    const totalUsage = filteredPromos.reduce(
      (sum, promo) => sum + promo.usageCount,
      0,
    );
    const averageDiscount =
      total > 0
        ? filteredPromos.reduce(
            (sum, promo) => sum + promo.discountPercent,
            0,
          ) / total
        : 0;

    return {
      total,
      active,
      expired,
      totalUsage,
      averageDiscount,
    };
  }, [filteredPromos]);

  const sortLabel = useMemo(() => {
    switch (sortBy) {
      case "code":
        return "Promo code";
      case "discountPercent":
        return "Discount %";
      case "dateFin":
        return "End date";
      case "usageCount":
        return "Usage count";
      case "dateDebut":
      default:
        return "Start date";
    }
  }, [sortBy]);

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

  const handleToggleCreateForm = () => {
    setShowCreateForm((prev) => !prev);
    if (!showCreateForm) {
      setFormData(createDefaultFormData());
    }
  };

  const handleFormInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "discountPercent" || name === "usageLimit"
          ? value === ""
            ? undefined
            : Number(value)
          : value,
    }));
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: PromoRequest = {
      ...formData,
      dateDebut: new Date(formData.dateDebut).toISOString(),
      dateFin: new Date(formData.dateFin).toISOString(),
    };

    await dispatch(createPromo(payload));
    dispatch(fetchPromos());
  };

  if (loading && promos.length === 0) {
    return (
      <AdminLayout>
        <div className="admin-data-page promos-page">
          <div className="loading-surface">
            <div className="spinner-large" />
            <p className="subtitle">Loading promo codes…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-data-page promos-page">
        <header className="data-page-header">
          <div className="data-page-header__main">
            <h1>Promo codes management</h1>
            <p className="subtitle">
              Create, audit, and track promotional codes across the catalogue.
            </p>
          </div>

          <div className="data-page-header__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleToggleCreateForm}
            >
              <span className="material-symbols-outlined">
                {showCreateForm ? "close" : "add"}
              </span>
              {showCreateForm ? "Close form" : "New promo code"}
            </button>
          </div>
        </header>

        {(error || success || loading) && (
          <div className="data-alerts">
            {error && (
              <div className="data-alert data-alert--error">
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="data-alert data-alert--success">
                <span>{success}</span>
              </div>
            )}
            {loading && promos.length > 0 && (
              <div className="data-alert data-alert--info">
                Refreshing promo catalogue…
              </div>
            )}
          </div>
        )}

        {showCreateForm && (
          <section className="promos-create-panel data-controls-surface">
            <header className="promos-create-panel__header">
              <h2>Create a promo code</h2>
              <p className="subtitle">
                Define the discount window, usage limits, and availability.
              </p>
            </header>

            <form className="promos-form" onSubmit={handleFormSubmit}>
              <div className="promos-form-grid">
                <div className="promos-form-group">
                  <label className="promos-form-label" htmlFor="promo-code">
                    Promo code
                  </label>
                  <input
                    id="promo-code"
                    name="code"
                    className="promos-form-input"
                    type="text"
                    placeholder="e.g. SUMMER24"
                    value={formData.code}
                    onChange={handleFormInputChange}
                    required
                  />
                </div>

                <div className="promos-form-group">
                  <label
                    className="promos-form-label"
                    htmlFor="promo-discountPercent"
                  >
                    Discount %
                  </label>
                  <input
                    id="promo-discountPercent"
                    name="discountPercent"
                    className="promos-form-input"
                    type="number"
                    min={1}
                    max={100}
                    value={formData.discountPercent ?? ""}
                    onChange={handleFormInputChange}
                    required
                  />
                  <span className="promos-form-hint">Range: 1 – 100%</span>
                </div>

                <div className="promos-form-group">
                  <label
                    className="promos-form-label"
                    htmlFor="promo-dateDebut"
                  >
                    Start date
                  </label>
                  <input
                    id="promo-dateDebut"
                    name="dateDebut"
                    className="promos-form-input"
                    type="date"
                    value={formData.dateDebut}
                    onChange={handleFormInputChange}
                    required
                  />
                </div>

                <div className="promos-form-group">
                  <label className="promos-form-label" htmlFor="promo-dateFin">
                    End date
                  </label>
                  <input
                    id="promo-dateFin"
                    name="dateFin"
                    className="promos-form-input"
                    type="date"
                    value={formData.dateFin}
                    onChange={handleFormInputChange}
                    required
                  />
                </div>

                <div className="promos-form-group">
                  <label
                    className="promos-form-label"
                    htmlFor="promo-usageLimit"
                  >
                    Usage limit
                  </label>
                  <input
                    id="promo-usageLimit"
                    name="usageLimit"
                    className="promos-form-input"
                    type="number"
                    min={0}
                    value={formData.usageLimit ?? ""}
                    onChange={handleFormInputChange}
                  />
                  <span className="promos-form-hint">
                    Set to 0 for unlimited uses.
                  </span>
                </div>
              </div>

              <div className="promos-form-actions">
                <button
                  type="submit"
                  className="btn btn--primary btn--compact"
                  disabled={loading}
                >
                  {loading ? "Creating…" : "Create promo code"}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--compact"
                  onClick={handleToggleCreateForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="data-controls-surface">
          <div className="data-controls-header">
            <div>
              <h2>Filters</h2>
              <p className="subtitle">
                Narrow promo codes by status, discount band, and usage.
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
              <label className="data-filter-label" htmlFor="promo-search">
                Search
              </label>
              <input
                id="promo-search"
                className="data-filter-input"
                type="search"
                placeholder="Search by code"
                value={filters.searchTerm}
                onChange={(event) =>
                  handleFilterChange("searchTerm", event.target.value)
                }
              />
            </div>

            <div className="data-controls__group">
              <label
                className="data-filter-label"
                htmlFor="promo-active-filter"
              >
                Status
              </label>
              <select
                id="promo-active-filter"
                className="data-filter-select"
                value={
                  filters.activeFilter === ""
                    ? ""
                    : filters.activeFilter
                      ? "true"
                      : "false"
                }
                onChange={(event) => {
                  const value = event.target.value;
                  handleFilterChange(
                    "activeFilter",
                    value === "" ? "" : value === "true",
                  );
                }}
              >
                <option value="">All statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="data-controls__group">
              <label className="data-filter-label" htmlFor="promo-min-discount">
                Minimum discount %
              </label>
              <input
                id="promo-min-discount"
                className="data-filter-input"
                type="number"
                min={0}
                max={100}
                value={filters.minDiscount ?? ""}
                onChange={(event) =>
                  handleFilterChange(
                    "minDiscount",
                    event.target.value
                      ? parseFloat(event.target.value)
                      : undefined,
                  )
                }
              />
            </div>

            <div className="data-controls__group">
              <label className="data-filter-label" htmlFor="promo-max-discount">
                Maximum discount %
              </label>
              <input
                id="promo-max-discount"
                className="data-filter-input"
                type="number"
                min={0}
                max={100}
                value={filters.maxDiscount ?? ""}
                onChange={(event) =>
                  handleFilterChange(
                    "maxDiscount",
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
                checked={filters.limitReachedOnly}
                onChange={(event) =>
                  handleFilterChange("limitReachedOnly", event.target.checked)
                }
              />
              <span>Limit reached only</span>
            </label>

            <div className="data-controls__group">
              <label className="data-filter-label" htmlFor="promo-sort">
                Sort by
              </label>
              <select
                id="promo-sort"
                className="data-filter-select"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortablePromoField)
                }
              >
                <option value="dateDebut">Start date</option>
                <option value="dateFin">End date</option>
                <option value="code">Promo code</option>
                <option value="discountPercent">Discount %</option>
                <option value="usageCount">Usage count</option>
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
              confirmation_number
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Total promos</span>
              <span className="data-stat-card__value">{stats.total}</span>
              <span className="data-stat-card__hint">
                Matching current filters
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              task_alt
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Active promos</span>
              <span className="data-stat-card__value">{stats.active}</span>
              <span className="data-stat-card__hint">Currently redeemable</span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              schedule
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Expired promos</span>
              <span className="data-stat-card__value">{stats.expired}</span>
              <span className="data-stat-card__hint">
                Past their validity window
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              percent
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Average discount</span>
              <span className="data-stat-card__value">
                {stats.averageDiscount.toFixed(1)}%
              </span>
              <span className="data-stat-card__hint">
                Across filtered promo set
              </span>
            </div>
          </article>

          <article className="data-stat-card">
            <span className="data-stat-card__icon material-symbols-outlined">
              trending_up
            </span>
            <div className="data-stat-card__content">
              <span className="data-stat-card__label">Total usage</span>
              <span className="data-stat-card__value">{stats.totalUsage}</span>
              <span className="data-stat-card__hint">
                Redemption count to date
              </span>
            </div>
          </article>
        </section>

        <section className="data-table-surface">
          {filteredPromos.length === 0 ? (
            <div className="data-empty-state">
              <span className="data-empty-state__icon">🎟️</span>
              <span>No promo codes match your filters.</span>
            </div>
          ) : (
            <>
              <div style={cardStyles.grid}>
                {pagedPromos.map((promo) => {
                  const status = getPromoStatus(promo);
                  const limitDisplay =
                    promo.usageLimit && promo.usageLimit > 0
                      ? `${promo.usageCount} / ${promo.usageLimit}`
                      : `${promo.usageCount}`;

                  return (
                    <article key={promo.id} style={cardStyles.card}>
                      <header style={cardStyles.header}>
                        <h3 style={cardStyles.title}>
                          {promo.code || "Auto-generated"}
                        </h3>
                        <p style={cardStyles.subtitle}>
                          {formatDateRange(promo)}
                        </p>
                        <div style={cardStyles.metaRow}>
                          <span style={cardStyles.metaChip}>
                            {promo.discountPercent}% discount
                          </span>
                          <span style={cardStyles.metaChip}>
                            Usage: {limitDisplay}
                          </span>
                        </div>
                      </header>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>Status</span>
                        <span className={status.badgeClass}>
                          {status.label}
                        </span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>Total usage</span>
                        <span style={cardStyles.sectionValue}>
                          {promo.usageCount}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div
                style={summaryStyles.container}
                className="promos-summary-bar"
              >
                <span>
                  Showing{" "}
                  <strong style={summaryStyles.highlight}>{pageStart}</strong>–
                  <strong style={summaryStyles.highlight}>{pageEnd}</strong> of{" "}
                  <strong style={summaryStyles.highlight}>
                    {filteredPromos.length}
                  </strong>{" "}
                  matching promo{filteredPromos.length === 1 ? "" : "s"} out of{" "}
                  <strong style={summaryStyles.highlight}>
                    {promos.length}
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

export default PromosPage;
