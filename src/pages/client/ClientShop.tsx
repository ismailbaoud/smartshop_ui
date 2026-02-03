import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import productService from "../../services/productService";
import { ProductResponse } from "../../types/product";
import ClientLayout from "../../components/layout/ClientLayout";
import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  summaryBarStyles,
  hoverAccentStyles,
} from "../../styles/dataCardStyles";

type SortableField = "nom" | "prixUnit" | "stockQuantitie" | "id";
type SortOption = { value: SortableField; label: string };

const PAGE_SIZE = 12;

const cardStyles = defaultDataCardStyles;
const summaryStyles = summaryBarStyles;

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
  infoBanner: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "1rem 1.25rem",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(13, 70, 242, 0.25)",
    background: "rgba(13, 70, 242, 0.08)",
    boxShadow: "var(--shadow-sm)",
    color: "var(--color-primary-700)",
  },
  infoEmoji: { fontSize: "1.4rem" },
  infoText: { flex: 1, lineHeight: 1.5 },
  searchSurface: {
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
  alertRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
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

const sortOptions: SortOption[] = [
  { value: "nom", label: "Nom du produit" },
  { value: "prixUnit", label: "Prix unitaire" },
  { value: "stockQuantitie", label: "Stock disponible" },
  { value: "id", label: "Référence" },
];

const ClientShop: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<SortableField>("nom");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getAllProducts();
      setProducts(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : null;
      setError(
        message && message.trim()
          ? message
          : "Erreur lors du chargement des produits.",
      );
      console.error("Error loading products:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, sortBy, sortOrder]);

  const filteredProducts = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (!keyword) {
        return true;
      }
      const reference = String(product.id);
      return (
        product.nom.toLowerCase().includes(keyword) ||
        reference.includes(keyword)
      );
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === "nom") {
        const labelA = a.nom.toLowerCase();
        const labelB = b.nom.toLowerCase();
        return sortOrder === "asc"
          ? labelA.localeCompare(labelB)
          : labelB.localeCompare(labelA);
      }
      if (sortBy === "prixUnit") {
        return sortOrder === "asc"
          ? a.prixUnit - b.prixUnit
          : b.prixUnit - a.prixUnit;
      }
      if (sortBy === "stockQuantitie") {
        return sortOrder === "asc"
          ? a.stockQuantitie - b.stockQuantitie
          : b.stockQuantitie - a.stockQuantitie;
      }
      return sortOrder === "asc" ? a.id - b.id : b.id - a.id;
    });

    return sorted;
  }, [products, searchTerm, sortBy, sortOrder]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE)),
    [filteredProducts.length],
  );

  useEffect(() => {
    setPage((previous) => Math.min(previous, totalPages));
  }, [totalPages]);

  const pagedProducts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, page]);

  const pageStart =
    filteredProducts.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(filteredProducts.length, page * PAGE_SIZE);

  const stats = useMemo(() => {
    const aggregate = filteredProducts.reduce(
      (acc, product) => {
        const stock = Math.max(0, product.stockQuantitie);
        const price = Math.max(0, product.prixUnit);

        acc.totalProducts += 1;
        acc.totalPrice += price;
        acc.inventoryValue += price * stock;

        if (stock === 0) {
          acc.outOfStock += 1;
        } else if (stock <= 10) {
          acc.lowStock += 1;
        } else {
          acc.inStock += 1;
        }

        return acc;
      },
      {
        totalProducts: 0,
        totalPrice: 0,
        inventoryValue: 0,
        inStock: 0,
        lowStock: 0,
        outOfStock: 0,
      },
    );

    const averagePrice =
      aggregate.totalProducts > 0
        ? aggregate.totalPrice / aggregate.totalProducts
        : 0;

    return {
      totalProducts: aggregate.totalProducts,
      inventoryValue: aggregate.inventoryValue,
      averagePrice,
      inStock: aggregate.inStock,
      lowStock: aggregate.lowStock,
      outOfStock: aggregate.outOfStock,
    };
  }, [filteredProducts]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-MA", {
      style: "currency",
      currency: "MAD",
    }).format(amount);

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
    });
  };

  const getStockBadgeClass = (stock: number) => {
    if (stock === 0) {
      return "data-status-badge data-status-badge--danger";
    }
    if (stock <= 10) {
      return "data-status-badge data-status-badge--warning";
    }
    return "data-status-badge data-status-badge--success";
  };

  const getStockBadgeLabel = (stock: number) => {
    if (stock === 0) {
      return "Rupture de stock";
    }
    if (stock <= 10) {
      return "Stock limité";
    }
    return "Disponible";
  };

  const goToPage = (target: number) => {
    if (target < 1 || target > totalPages) {
      return;
    }
    setPage(target);
  };

  const resetControls = () => {
    setSearchTerm("");
    setSortBy("nom");
    setSortOrder("asc");
  };

  if (loading) {
    return (
      <ClientLayout>
        <div className="admin-data-page" style={styles.root}>
          <div className="loading-surface">
            <div className="spinner-large" />
            <p style={styles.subtitle}>Chargement du catalogue…</p>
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
            <h1 style={styles.title}>Catalogue produits</h1>
            <p style={styles.subtitle}>
              Consultez les articles disponibles et préparez vos demandes auprès
              de l'équipe commerciale.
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

        <div style={styles.infoBanner}>
          <span aria-hidden="true" style={styles.infoEmoji}>
            ℹ️
          </span>
          <p style={styles.infoText}>
            Catalogue en lecture seule. Contactez votre conseiller pour passer
            une commande ou obtenir des informations complémentaires.
          </p>
        </div>

        {error && (
          <div className="data-alert data-alert--error" style={styles.alertRow}>
            <span aria-hidden="true">⚠️</span>
            <span>{error}</span>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={loadProducts}
            >
              Réessayer
            </button>
          </div>
        )}

        <section style={styles.searchSurface}>
          <div className="data-controls-header">
            <div>
              <h2 style={styles.sectionTitle}>Filtrer le catalogue</h2>
              <p style={styles.sectionHint}>
                Recherchez par nom ou référence et organisez l'affichage selon
                vos besoins.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={resetControls}
              disabled={!searchTerm && sortBy === "nom" && sortOrder === "asc"}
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
                placeholder="Nom du produit ou référence"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Rechercher un produit"
              />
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
                  setSortOrder(event.target.value as "asc" | "desc")
                }
                aria-label="Choisir l'ordre de tri"
              >
                <option value="asc">Ascendant</option>
                <option value="desc">Descendant</option>
              </select>
            </label>
          </div>
        </section>

        <section style={styles.statsGrid}>
          <article style={cardStyles.card}>
            <span style={styles.statLabel}>Produits affichés</span>
            <span style={styles.statValue}>{stats.totalProducts}</span>
            <span style={styles.statHint}>
              Correspondant à vos critères actuels
            </span>
          </article>
          <article style={cardStyles.card}>
            <span style={styles.statLabel}>Valeur du stock</span>
            <span style={styles.statValue}>
              {formatCurrency(stats.inventoryValue)}
            </span>
            <span style={styles.statHint}>
              Prix unitaire × quantité disponible
            </span>
          </article>
          <article style={cardStyles.card}>
            <span style={styles.statLabel}>Prix moyen</span>
            <span style={styles.statValue}>
              {formatCurrency(stats.averagePrice)}
            </span>
            <span style={styles.statHint}>Basé sur les produits listés</span>
          </article>
          <article style={cardStyles.card}>
            <span style={styles.statLabel}>Santé du stock</span>
            <div style={cardStyles.metaRow}>
              <span style={cardStyles.metaChip}>
                Disponibles : {stats.inStock}
              </span>
              <span style={cardStyles.metaChip}>
                Limites : {stats.lowStock}
              </span>
              <span style={cardStyles.metaChip}>
                Ruptures : {stats.outOfStock}
              </span>
            </div>
          </article>
        </section>

        <section>
          {filteredProducts.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={{ fontSize: "2.2rem" }} aria-hidden="true">
                📦
              </span>
              <p>Aucun produit ne correspond à votre recherche.</p>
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
                {pagedProducts.map((product) => {
                  const stock = Math.max(0, product.stockQuantitie);
                  const totalValue = product.prixUnit * stock;
                  const isHovered = hoveredId === product.id;

                  return (
                    <article
                      key={product.id}
                      style={{
                        ...cardStyles.card,
                        cursor: "default",
                        ...(isHovered ? hoverAccentStyles : {}),
                      }}
                      onMouseEnter={() => setHoveredId(product.id)}
                      onMouseLeave={() =>
                        setHoveredId((current) =>
                          current === product.id ? null : current,
                        )
                      }
                    >
                      <header style={cardStyles.header}>
                        <h3 style={cardStyles.title}>{product.nom}</h3>
                        <div style={cardStyles.metaRow}>
                          <span style={cardStyles.metaChip}>
                            Réf. #{product.id}
                          </span>
                          <span style={cardStyles.metaChip}>
                            Ajouté le {formatDate(product.createdAt)}
                          </span>
                        </div>
                      </header>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>
                          Prix unitaire
                        </span>
                        <span style={cardStyles.sectionValue}>
                          {formatCurrency(product.prixUnit)}
                        </span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>
                          Quantité disponible
                        </span>
                        <span style={cardStyles.sectionValue}>{stock}</span>
                      </div>

                      <div style={cardStyles.section}>
                        <span style={cardStyles.sectionLabel}>
                          Valeur du stock
                        </span>
                        <span style={cardStyles.sectionValue}>
                          {formatCurrency(totalValue)}
                        </span>
                      </div>

                      <div style={cardStyles.badgeRow}>
                        <span className={getStockBadgeClass(stock)}>
                          {getStockBadgeLabel(stock)}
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
                    {filteredProducts.length}
                  </strong>
                  {" produit(s)"}
                </span>
                <span>
                  Tri :{" "}
                  <strong style={summaryStyles.highlight}>
                    {
                      sortOptions.find((option) => option.value === sortBy)
                        ?.label
                    }
                  </strong>
                  {" ("}
                  <span style={summaryStyles.highlight}>
                    {sortOrder === "asc" ? "ascendant" : "descendant"}
                  </span>
                  {" )"}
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

export default ClientShop;
