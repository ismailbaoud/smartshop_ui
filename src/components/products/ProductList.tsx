import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchProducts,
  deleteProduct,
  clearMessages,
} from "../../store/slices/productSlice";
import {
  ProductFilters,
  ProductResponse,
  StockStatus,
} from "../../types/product";
import {
  ROUTES,
  getProductDetailRoute,
  getProductEditRoute,
} from "../../constants/routes";
import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  summaryBarStyles,
} from "../../styles/dataCardStyles";

type SortableProductField = Extract<
  keyof ProductResponse,
  "id" | "nom" | "prixUnit" | "stockQuantitie" | "createdAt"
>;

type SortOption = {
  value: SortableProductField;
  label: string;
};

const defaultFilters: Readonly<ProductFilters> = {
  searchTerm: "",
  minPrice: undefined,
  maxPrice: undefined,
  minStock: undefined,
  maxStock: undefined,
  inStock: false,
  outOfStock: false,
};

const sortOptions: SortOption[] = [
  { value: "createdAt", label: "Newest first" },
  { value: "nom", label: "Alphabetical" },
  { value: "prixUnit", label: "Price" },
  { value: "stockQuantitie", label: "Stock level" },
  { value: "id", label: "Product ID" },
];

const PAGE_SIZE = 12;

const cardStyles = defaultDataCardStyles;

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "1.75rem",
    minHeight: "100%",
    padding: "clamp(1.5rem, 3vw, 2.5rem)",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "1rem",
    alignItems: "flex-start",
  },
  headerTitle: {
    margin: 0,
    fontSize: "clamp(2rem, 3vw, 2.4rem)",
    fontWeight: 800,
    color: "var(--color-text-900)",
  },
  subtitle: {
    marginTop: "0.35rem",
    color: "var(--color-text-400)",
    fontSize: "0.95rem",
  },
  alertStack: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  filterPanel: {
    background: "var(--color-surface-0)",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    boxShadow: "var(--shadow-sm)",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  filterGrid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  },
  filterGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
  },
  checkboxRow: {
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
  },
  statsGrid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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
  cardGrid: cardStyles.grid,
  card: cardStyles.card,
  cardHeader: cardStyles.header,
  cardTitle: cardStyles.title,
  metaRow: cardStyles.metaRow,
  pill: cardStyles.metaChip,
  amountRow: cardStyles.section,
  amountLabel: cardStyles.sectionLabel,
  amountValue: cardStyles.sectionValue,
  actionsRow: cardStyles.actions,
  summaryBar: summaryBarStyles.container,
  summaryHighlight: summaryBarStyles.highlight,
  summaryPagination: summaryBarStyles.paginationRow,
};

const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { products, loading, error, successMessage } = useAppSelector(
    (state) => state.products,
  );
  const { user } = useAppSelector((state) => state.auth);

  const [filters, setFilters] = useState<ProductFilters>(defaultFilters);
  const [sortBy, setSortBy] = useState<SortableProductField>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error || successMessage) {
      const timer = window.setTimeout(() => {
        dispatch(clearMessages());
      }, 3500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [dispatch, error, successMessage]);

  const handleFilterChange = <Key extends keyof ProductFilters>(
    field: Key,
    value: ProductFilters[Key],
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const handleDelete = (id: number, name: string) => {
    const confirmed = window.confirm(
      `Delete ${name}? This action cannot be undone.`,
    );
    if (!confirmed) {
      return;
    }
    dispatch(deleteProduct(id));
  };

  const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);

  const formatDate = (value: string | null | undefined): string => {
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
  };

  const getStockBadge = (status: StockStatus): string => {
    switch (status) {
      case StockStatus.IN_STOCK:
        return "data-status-badge data-status-badge--success";
      case StockStatus.LOW_STOCK:
        return "data-status-badge data-status-badge--warning";
      case StockStatus.OUT_OF_STOCK:
        return "data-status-badge data-status-badge--danger";
      default:
        return "data-status-badge";
    }
  };

  const getStockStatus = (stock: number): StockStatus => {
    if (stock === 0) return StockStatus.OUT_OF_STOCK;
    if (stock <= 10) return StockStatus.LOW_STOCK;
    return StockStatus.IN_STOCK;
  };

  const filteredProducts = useMemo(() => {
    const keyword = (filters.searchTerm ?? "").trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (
        keyword &&
        !product.nom.toLowerCase().includes(keyword) &&
        !String(product.id).includes(keyword)
      ) {
        return false;
      }

      if (
        filters.minPrice !== undefined &&
        product.prixUnit < filters.minPrice
      ) {
        return false;
      }

      if (
        filters.maxPrice !== undefined &&
        product.prixUnit > filters.maxPrice
      ) {
        return false;
      }

      if (
        filters.minStock !== undefined &&
        product.stockQuantitie < filters.minStock
      ) {
        return false;
      }

      if (
        filters.maxStock !== undefined &&
        product.stockQuantitie > filters.maxStock
      ) {
        return false;
      }

      if (filters.inStock && product.stockQuantitie <= 0) {
        return false;
      }

      if (filters.outOfStock && product.stockQuantitie !== 0) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      }

      const aText = String(aValue).toLowerCase();
      const bText = String(bValue).toLowerCase();

      if (aText === bText) return 0;
      return sortOrder === "asc"
        ? aText.localeCompare(bText)
        : bText.localeCompare(aText);
    });

    return sorted;
  }, [filters, products, sortBy, sortOrder]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE)),
    [filteredProducts],
  );

  const pagedProducts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, page]);

  const pageStart =
    filteredProducts.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(filteredProducts.length, page * PAGE_SIZE);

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

  const stats = useMemo(() => {
    const totalProducts = filteredProducts.length;
    const totalValue = filteredProducts.reduce(
      (sum, product) => sum + product.prixUnit * product.stockQuantitie,
      0,
    );

    const inStock = filteredProducts.filter(
      (product) => product.stockQuantitie > 10,
    ).length;
    const lowStock = filteredProducts.filter(
      (product) => product.stockQuantitie > 0 && product.stockQuantitie <= 10,
    ).length;
    const outOfStock = filteredProducts.filter(
      (product) => product.stockQuantitie === 0,
    ).length;

    return {
      totalProducts,
      totalValue,
      averagePrice: totalProducts > 0 ? totalValue / totalProducts : 0,
      inStock,
      lowStock,
      outOfStock,
    };
  }, [filteredProducts]);

  if (loading && products.length === 0) {
    return (
      <div className="admin-data-page" style={styles.root}>
        <div className="loading-surface">
          <div className="spinner-large" />
          <p className="subtitle">Loading catalogue…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-data-page" style={styles.root}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Inventory overview</h1>
          <p style={styles.subtitle}>
            Browse, filter, and act on every product with a layout that adapts
            to any screen.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate(ROUTES.PRODUCT_CREATE)}
          >
            <span className="material-symbols-outlined">add</span>
            New product
          </button>
        )}
      </header>

      {(error || successMessage) && (
        <div style={styles.alertStack}>
          {error && <div className="data-alert data-alert--error">{error}</div>}
          {successMessage && (
            <div className="data-alert data-alert--success">
              {successMessage}
            </div>
          )}
        </div>
      )}

      <section style={styles.filterPanel}>
        <div className="data-controls-header">
          <div>
            <h2>Filters &amp; sorting</h2>
            <p style={styles.subtitle}>
              Combine filters to focus on a specific segment of your catalogue.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={
              !(
                filters.searchTerm ||
                filters.minPrice !== undefined ||
                filters.maxPrice !== undefined ||
                filters.minStock !== undefined ||
                filters.maxStock !== undefined ||
                filters.inStock ||
                filters.outOfStock
              )
            }
            onClick={resetFilters}
          >
            Clear filters
          </button>
        </div>

        <div style={styles.filterGrid}>
          <label style={styles.filterGroup}>
            <span className="data-filter-label">Search</span>
            <input
              className="data-filter-input"
              type="search"
              placeholder="Name or ID"
              value={filters.searchTerm}
              onChange={(event) =>
                handleFilterChange("searchTerm", event.target.value)
              }
            />
          </label>

          <label style={styles.filterGroup}>
            <span className="data-filter-label">Minimum price (€)</span>
            <input
              className="data-filter-input"
              type="number"
              min={0}
              step="0.01"
              placeholder="0.00"
              value={filters.minPrice ?? ""}
              onChange={(event) =>
                handleFilterChange(
                  "minPrice",
                  event.target.value
                    ? parseFloat(event.target.value)
                    : undefined,
                )
              }
            />
          </label>

          <label style={styles.filterGroup}>
            <span className="data-filter-label">Maximum price (€)</span>
            <input
              className="data-filter-input"
              type="number"
              min={0}
              step="0.01"
              placeholder="500.00"
              value={filters.maxPrice ?? ""}
              onChange={(event) =>
                handleFilterChange(
                  "maxPrice",
                  event.target.value
                    ? parseFloat(event.target.value)
                    : undefined,
                )
              }
            />
          </label>

          <label style={styles.filterGroup}>
            <span className="data-filter-label">Minimum stock</span>
            <input
              className="data-filter-input"
              type="number"
              min={0}
              step={1}
              placeholder="0"
              value={filters.minStock ?? ""}
              onChange={(event) =>
                handleFilterChange(
                  "minStock",
                  event.target.value
                    ? parseInt(event.target.value, 10)
                    : undefined,
                )
              }
            />
          </label>

          <label style={styles.filterGroup}>
            <span className="data-filter-label">Maximum stock</span>
            <input
              className="data-filter-input"
              type="number"
              min={0}
              step={1}
              placeholder="1000"
              value={filters.maxStock ?? ""}
              onChange={(event) =>
                handleFilterChange(
                  "maxStock",
                  event.target.value
                    ? parseInt(event.target.value, 10)
                    : undefined,
                )
              }
            />
          </label>

          <label style={styles.filterGroup}>
            <span className="data-filter-label">Sort by</span>
            <select
              className="data-filter-select"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as SortableProductField)
              }
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.filterGroup}>
            <span className="data-filter-label">Sort direction</span>
            <select
              className="data-filter-select"
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value as "asc" | "desc")
              }
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </label>
        </div>

        <div style={styles.checkboxRow}>
          <label className="data-filter-checkbox">
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={(event) =>
                handleFilterChange("inStock", event.target.checked)
              }
            />
            <span>In stock only</span>
          </label>
          <label className="data-filter-checkbox">
            <input
              type="checkbox"
              checked={filters.outOfStock}
              onChange={(event) =>
                handleFilterChange("outOfStock", event.target.checked)
              }
            />
            <span>Out of stock only</span>
          </label>
        </div>
      </section>

      <section style={styles.statsGrid}>
        <article style={styles.statCard}>
          <span style={styles.statLabel}>Total products</span>
          <span style={styles.amountValue}>{stats.totalProducts}</span>
          <span style={styles.subtitle}>
            Matching the active filters and sort
          </span>
        </article>
        <article style={styles.statCard}>
          <span style={styles.statLabel}>Inventory value</span>
          <span style={styles.amountValue}>
            {formatCurrency(stats.totalValue)}
          </span>
          <span style={styles.subtitle}>
            Sum of unit price multiplied by stock
          </span>
        </article>
        <article style={styles.statCard}>
          <span style={styles.statLabel}>Average price</span>
          <span style={styles.amountValue}>
            {formatCurrency(stats.averagePrice)}
          </span>
          <span style={styles.subtitle}>Across filtered catalogue</span>
        </article>
        <article style={styles.statCard}>
          <span style={styles.statLabel}>Stock health</span>
          <div style={styles.metaRow}>
            <span style={styles.pill}>In stock: {stats.inStock}</span>
            <span style={styles.pill}>Low stock: {stats.lowStock}</span>
            <span style={styles.pill}>Out: {stats.outOfStock}</span>
          </div>
        </article>
      </section>

      <section>
        {filteredProducts.length === 0 ? (
          <div className="data-empty-state">
            <span className="data-empty-state__icon">🗂</span>
            <span>No products match the current filters.</span>
          </div>
        ) : (
          <>
            <div className="product-cards-grid" style={styles.cardGrid}>
              {pagedProducts.map((product) => {
                const stockStatus = getStockStatus(product.stockQuantitie);
                const totalValue = product.prixUnit * product.stockQuantitie;

                return (
                  <article
                    key={product.id}
                    className="product-card"
                    style={styles.card}
                  >
                    <header style={styles.cardHeader}>
                      <h3 style={styles.cardTitle}>{product.nom}</h3>
                      <div style={styles.metaRow}>
                        <span style={styles.pill}>#{product.id}</span>
                        <span style={styles.pill}>
                          Created {formatDate(product.createdAt)}
                        </span>
                      </div>
                    </header>

                    <div style={styles.amountRow}>
                      <span style={styles.amountLabel}>Unit price</span>
                      <span style={styles.amountValue}>
                        {formatCurrency(product.prixUnit)}
                      </span>
                    </div>

                    <div style={styles.amountRow}>
                      <span style={styles.amountLabel}>Total value</span>
                      <span style={styles.amountValue}>
                        {formatCurrency(totalValue)}
                      </span>
                    </div>

                    <div style={styles.metaRow}>
                      <span style={styles.pill}>
                        Stock: {product.stockQuantitie}
                      </span>
                      <span className={getStockBadge(stockStatus)}>
                        {stockStatus === StockStatus.IN_STOCK && "In stock"}
                        {stockStatus === StockStatus.LOW_STOCK && "Low stock"}
                        {stockStatus === StockStatus.OUT_OF_STOCK &&
                          "Out of stock"}
                      </span>
                    </div>

                    <div style={styles.actionsRow}>
                      <button
                        type="button"
                        className="btn btn--ghost btn--compact"
                        onClick={() =>
                          navigate(getProductDetailRoute(product.id))
                        }
                      >
                        View
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            className="btn btn--secondary btn--compact"
                            onClick={() =>
                              navigate(getProductEditRoute(product.id))
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn--danger btn--compact"
                            onClick={() =>
                              handleDelete(product.id, product.nom)
                            }
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="product-cards-summary" style={styles.summaryBar}>
              <span>
                Showing{" "}
                <strong style={styles.summaryHighlight}>{pageStart}</strong>–
                <strong style={styles.summaryHighlight}>{pageEnd}</strong> of{" "}
                <strong style={styles.summaryHighlight}>
                  {filteredProducts.length}
                </strong>{" "}
                matching products
              </span>
              <span>
                Sorted by{" "}
                <strong style={styles.summaryHighlight}>
                  {sortOptions.find((option) => option.value === sortBy)?.label}
                </strong>{" "}
                (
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
  );
};

export default ProductList;
