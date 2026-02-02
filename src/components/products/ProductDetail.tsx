import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchProductById,
  deleteProduct,
  clearSelectedProduct,
  clearMessages,
} from "../../store/slices/productSlice";
import { StockStatus } from "../../types/product";
import "./ProductDetail.css";

const ProductDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { selectedProduct, loading, error, successMessage } = useAppSelector(
    (state) => state.products,
  );
  const { user } = useAppSelector((state) => state.auth);
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(parseInt(id, 10)));
    }

    return () => {
      dispatch(clearSelectedProduct());
      dispatch(clearMessages());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        navigate("/products");
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [successMessage, navigate]);

  const getStockStatus = (stock: number): StockStatus => {
    if (stock === 0) return StockStatus.OUT_OF_STOCK;
    if (stock <= 10) return StockStatus.LOW_STOCK;
    return StockStatus.IN_STOCK;
  };

  const getStockBadgeClass = (status: StockStatus): string => {
    switch (status) {
      case StockStatus.IN_STOCK:
        return "badge--stock-in";
      case StockStatus.LOW_STOCK:
        return "badge--stock-low";
      case StockStatus.OUT_OF_STOCK:
        return "badge--stock-out";
      default:
        return "";
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (value: string | null): string => {
    if (!value) {
      return "N/A";
    }

    return new Date(value).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = async () => {
    if (selectedProduct) {
      const confirmed = window.confirm(
        `Are you sure you want to delete product "${selectedProduct.nom}"? This action cannot be undone.`,
      );

      if (confirmed) {
        await dispatch(deleteProduct(selectedProduct.id));
      }
    }
  };

  const handleEdit = () => {
    if (id) {
      navigate(`/products/${id}/edit`);
    }
  };

  const handleBack = () => {
    navigate("/products");
  };

  if (loading && !selectedProduct) {
    return (
      <div className="product-detail-page">
        <div className="loading-surface">
          <div className="spinner-large" />
          <p className="subtitle">Loading product details...</p>
          <button type="button" className="btn btn--ghost" onClick={handleBack}>
            <span className="material-symbols-outlined">arrow_back</span>
            Back to catalogue
          </button>
        </div>
      </div>
    );
  }

  if (error && !selectedProduct) {
    return (
      <div className="product-detail-page">
        <div className="alerts-stack">
          <div className="alert alert--error">{error}</div>
        </div>
        <button type="button" className="btn btn--ghost" onClick={handleBack}>
          <span className="material-symbols-outlined">arrow_back</span>
          Back to catalogue
        </button>
      </div>
    );
  }

  if (!selectedProduct) {
    return (
      <div className="product-detail-page">
        <div className="alerts-stack">
          <div className="alert alert--error">Product not found</div>
        </div>
        <button type="button" className="btn btn--ghost" onClick={handleBack}>
          <span className="material-symbols-outlined">arrow_back</span>
          Back to catalogue
        </button>
      </div>
    );
  }

  const stockStatus = getStockStatus(selectedProduct.stockQuantitie);
  const stockStatusLabel = stockStatus.replace("_", " ");
  const totalValue = selectedProduct.prixUnit * selectedProduct.stockQuantitie;

  return (
    <div className="product-detail-page">
      <header className="product-detail-page__header">
        <div className="product-detail-page__heading">
          <button type="button" className="btn btn--ghost" onClick={handleBack}>
            <span className="material-symbols-outlined">arrow_back</span>
            Back to catalogue
          </button>
          <h1>Product overview</h1>
          <p className="subtitle">
            Detailed inventory snapshot and valuation for{" "}
            <strong>{selectedProduct.nom}</strong>.
          </p>
        </div>

        <div className="product-detail-page__actions">
          {isAdmin && (
            <>
              <button
                type="button"
                className="btn btn--secondary btn--compact"
                onClick={handleEdit}
              >
                <span className="material-symbols-outlined">edit</span>
                Edit product
              </button>
              <button
                type="button"
                className="btn btn--danger btn--compact"
                onClick={handleDelete}
              >
                <span className="material-symbols-outlined">delete</span>
                Delete product
              </button>
            </>
          )}
        </div>
      </header>

      {(error || successMessage) && (
        <div className="alerts-stack">
          {error && <div className="alert alert--error">{error}</div>}
          {successMessage && (
            <div className="alert alert--success">{successMessage}</div>
          )}
        </div>
      )}

      <div className="product-detail-layout">
        <section className="detail-surface">
          <div className="detail-surface__header">
            <div>
              <h2>Product summary</h2>
              <p className="subtitle">
                Core attributes and live inventory indicators.
              </p>
            </div>
            <span className={`badge ${getStockBadgeClass(stockStatus)}`}>
              {stockStatusLabel}
            </span>
          </div>

          <dl className="detail-grid">
            <div className="detail-grid__item">
              <dt>Product ID</dt>
              <dd>#{selectedProduct.id}</dd>
            </div>
            <div className="detail-grid__item">
              <dt>Product name</dt>
              <dd>{selectedProduct.nom}</dd>
            </div>
            <div className="detail-grid__item">
              <dt>Unit price</dt>
              <dd>{formatCurrency(selectedProduct.prixUnit)}</dd>
            </div>
            <div className="detail-grid__item">
              <dt>Stock quantity</dt>
              <dd>{selectedProduct.stockQuantitie} units</dd>
            </div>
            <div className="detail-grid__item">
              <dt>Total inventory value</dt>
              <dd>{formatCurrency(totalValue)}</dd>
            </div>
          </dl>
        </section>

        <aside className="status-surface">
          <div className="status-surface__header">
            <span className={`status-badge ${getStockBadgeClass(stockStatus)}`}>
              {stockStatusLabel}
            </span>
            <h2>Stock advisory</h2>
          </div>

          <div className="status-surface__body">
            {stockStatus === StockStatus.OUT_OF_STOCK && (
              <>
                <h3>⚠️ Out of stock</h3>
                <p>This SKU is currently unavailable for ordering.</p>
                <ul>
                  <li>
                    Restock immediately to restore catalogue availability.
                  </li>
                  <li>
                    Notify stakeholders about expected replenishment timelines.
                  </li>
                </ul>
              </>
            )}

            {stockStatus === StockStatus.LOW_STOCK && (
              <>
                <h3>⚠️ Low stock alert</h3>
                <p>
                  Inventory is running low ({selectedProduct.stockQuantitie}{" "}
                  units remaining).
                </p>
                <ul>
                  <li>Expedite replenishment to prevent fulfilment delays.</li>
                  <li>
                    Consider throttling promotional activity until stock
                    improves.
                  </li>
                </ul>
              </>
            )}

            {stockStatus === StockStatus.IN_STOCK && (
              <>
                <h3>✅ Healthy stock</h3>
                <p>
                  Current inventory is above the minimum threshold (
                  {selectedProduct.stockQuantitie} units available).
                </p>
                <ul>
                  <li>
                    Continue monitoring sales velocity for future reorder
                    points.
                  </li>
                  <li>Promote this SKU with confidence across channels.</li>
                </ul>
              </>
            )}
          </div>
        </aside>

        <section className="timeline-surface">
          <h2>Lifecycle milestones</h2>
          <div className="timeline-grid">
            <div className="timeline-item">
              <span className="timeline-item__label">Created</span>
              <span className="timeline-item__value">
                {formatDate(selectedProduct.createdAt)}
              </span>
            </div>
            <div className="timeline-item">
              <span className="timeline-item__label">Last updated</span>
              <span className="timeline-item__value">
                {formatDate(selectedProduct.updatedAt)}
              </span>
            </div>
            {selectedProduct.deledAt && (
              <div className="timeline-item">
                <span className="timeline-item__label">Deleted</span>
                <span className="timeline-item__value">
                  {formatDate(selectedProduct.deledAt)}
                </span>
              </div>
            )}
            <div className="timeline-item">
              <span className="timeline-item__label">Product age</span>
              <span className="timeline-item__value">
                {Math.max(
                  0,
                  Math.floor(
                    (Date.now() -
                      new Date(selectedProduct.createdAt).getTime()) /
                      (1000 * 60 * 60 * 24),
                  ),
                )}{" "}
                days
              </span>
            </div>
          </div>
        </section>

        <section className="valuation-surface">
          <h2>Valuation breakdown</h2>
          <div className="valuation-grid">
            <div className="valuation-card">
              <span className="valuation-card__label">Unit price</span>
              <span className="valuation-card__value">
                {formatCurrency(selectedProduct.prixUnit)}
              </span>
            </div>
            <div className="valuation-card">
              <span className="valuation-card__label">Units in stock</span>
              <span className="valuation-card__value">
                {selectedProduct.stockQuantitie}
              </span>
            </div>
            <div className="valuation-card valuation-card--highlight">
              <span className="valuation-card__label">Inventory value</span>
              <span className="valuation-card__value">
                {formatCurrency(totalValue)}
              </span>
              <span className="valuation-card__note">
                Calculated as price × stock (
                {formatCurrency(selectedProduct.prixUnit)} ×{" "}
                {selectedProduct.stockQuantitie})
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
