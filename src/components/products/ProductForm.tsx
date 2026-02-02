import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  createProduct,
  updateProduct,
  fetchProductById,
  clearSelectedProduct,
  clearMessages,
} from "../../store/slices/productSlice";
import { ProductFormData } from "../../types/product";
import "./ProductForm.css";

interface ProductFormProps {
  mode: "create" | "edit";
}

const ProductForm: React.FC<ProductFormProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { selectedProduct, loading, error, successMessage } = useAppSelector(
    (state) => state.products,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ProductFormData>();

  useEffect(() => {
    if (mode === "edit" && id) {
      dispatch(fetchProductById(parseInt(id, 10)));
    }

    return () => {
      dispatch(clearSelectedProduct());
      dispatch(clearMessages());
    };
  }, [mode, id, dispatch]);

  useEffect(() => {
    if (mode === "edit" && selectedProduct) {
      setValue("nom", selectedProduct.nom);
      setValue("prixUnit", selectedProduct.prixUnit);
      setValue("stockQuantitie", selectedProduct.stockQuantitie);
    }
  }, [selectedProduct, mode, setValue]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        navigate("/products");
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [successMessage, navigate]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (mode === "create") {
        await dispatch(createProduct(data)).unwrap();
      } else if (mode === "edit" && id) {
        await dispatch(updateProduct({ id: parseInt(id, 10), data })).unwrap();
      }
    } catch (err) {
      console.error("Form submission error:", err);
    }
  };

  const handleCancel = () => {
    navigate("/products");
  };

  const handleReset = () => {
    if (mode === "create") {
      reset();
    } else if (selectedProduct) {
      setValue("nom", selectedProduct.nom);
      setValue("prixUnit", selectedProduct.prixUnit);
      setValue("stockQuantitie", selectedProduct.stockQuantitie);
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

  const headingTitle =
    mode === "create" ? "Create product" : "Edit product details";
  const headingSubtitle =
    mode === "create"
      ? "Add a new SKU to the SmartShop catalogue and define its pricing."
      : "Update SKU pricing, stock, and availability details for this product.";
  const submitLabel = loading
    ? "Saving..."
    : mode === "create"
      ? "Create product"
      : "Update product";

  if (mode === "edit" && loading && !selectedProduct) {
    return (
      <div className="product-form-page">
        <div className="loading-surface">
          <div className="spinner-large" />
          <p className="subtitle">Loading product details...</p>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={handleCancel}
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Back to catalogue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-form-page">
      <header className="product-form-page__header">
        <div className="product-form-page__heading">
          <h1>{headingTitle}</h1>
          <p className="subtitle">{headingSubtitle}</p>
        </div>
        <div className="product-form-page__actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={handleCancel}
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Back to catalogue
          </button>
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

      <div className="product-form-layout">
        <div className="form-surface">
          <form
            className="form-grid"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div
              className={`form-field${errors.nom ? " form-field--error" : ""}`}
            >
              <label className="form-field__label" htmlFor="nom">
                Product name <span className="field-required">*</span>
              </label>
              <input
                id="nom"
                type="text"
                className="form-field__control"
                placeholder="e.g. 27” 4K industrial monitor"
                autoComplete="off"
                disabled={loading}
                {...register("nom", {
                  required: "Product name is required",
                  minLength: {
                    value: 2,
                    message: "Product name must be at least 2 characters",
                  },
                  maxLength: {
                    value: 200,
                    message: "Product name must not exceed 200 characters",
                  },
                })}
              />
              {errors.nom && (
                <p className="form-field__error">{errors.nom.message}</p>
              )}
            </div>

            <div
              className={`form-field${
                errors.prixUnit ? " form-field--error" : ""
              }`}
            >
              <label className="form-field__label" htmlFor="prixUnit">
                Unit price (€) <span className="field-required">*</span>
              </label>
              <input
                id="prixUnit"
                type="number"
                min="0.01"
                step="0.01"
                className="form-field__control"
                placeholder="0.00"
                disabled={loading}
                {...register("prixUnit", {
                  required: "Unit price is required",
                  min: {
                    value: 0.01,
                    message: "Unit price must be greater than 0",
                  },
                  max: {
                    value: 1_000_000,
                    message: "Unit price must not exceed 1,000,000",
                  },
                  valueAsNumber: true,
                })}
              />
              {errors.prixUnit && (
                <p className="form-field__error">{errors.prixUnit.message}</p>
              )}
              <p className="form-field__hint">
                Specify the price per unit in euros.
              </p>
            </div>

            <div
              className={`form-field${
                errors.stockQuantitie ? " form-field--error" : ""
              }`}
            >
              <label className="form-field__label" htmlFor="stockQuantitie">
                Stock quantity <span className="field-required">*</span>
              </label>
              <input
                id="stockQuantitie"
                type="number"
                min="0"
                className="form-field__control"
                placeholder="0"
                disabled={loading}
                {...register("stockQuantitie", {
                  required: "Stock quantity is required",
                  min: {
                    value: 0,
                    message: "Stock quantity cannot be negative",
                  },
                  max: {
                    value: 1_000_000,
                    message: "Stock quantity must not exceed 1,000,000",
                  },
                  valueAsNumber: true,
                })}
              />
              {errors.stockQuantitie && (
                <p className="form-field__error">
                  {errors.stockQuantitie.message}
                </p>
              )}
              <p className="form-field__hint">
                The number of units currently available in inventory.
              </p>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn--ghost btn--compact"
                onClick={handleReset}
                disabled={loading}
              >
                Reset form
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--compact"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={loading}
              >
                {submitLabel}
              </button>
            </div>
          </form>
        </div>

        {mode === "edit" && selectedProduct && (
          <aside className="summary-surface">
            <div className="summary-surface__header">
              <span className="material-symbols-outlined summary-surface__icon">
                inventory_2
              </span>
              <div>
                <h2>Inventory snapshot</h2>
                <p className="subtitle">
                  Reference data for <strong>{selectedProduct.nom}</strong>
                </p>
              </div>
            </div>
            <dl className="summary-grid">
              <div className="summary-item">
                <dt>Product ID</dt>
                <dd>#{selectedProduct.id}</dd>
              </div>
              <div className="summary-item">
                <dt>Total inventory value</dt>
                <dd>
                  {formatCurrency(
                    selectedProduct.prixUnit * selectedProduct.stockQuantitie,
                  )}
                </dd>
              </div>
              <div className="summary-item">
                <dt>Current stock</dt>
                <dd>{selectedProduct.stockQuantitie} units</dd>
              </div>
              <div className="summary-item">
                <dt>Created</dt>
                <dd>{formatDate(selectedProduct.createdAt)}</dd>
              </div>
              <div className="summary-item">
                <dt>Last updated</dt>
                <dd>{formatDate(selectedProduct.updatedAt)}</dd>
              </div>
              {selectedProduct.deledAt && (
                <div className="summary-item">
                  <dt>Deleted</dt>
                  <dd>{formatDate(selectedProduct.deledAt)}</dd>
                </div>
              )}
            </dl>
          </aside>
        )}
      </div>

      <section className="support-card">
        <h2>Submission guidelines</h2>
        <ul>
          <li>
            Fields marked with <span className="field-required">*</span> are
            mandatory for catalogue visibility.
          </li>
          <li>
            Use descriptive, customer-friendly product names to improve search
            relevance.
          </li>
          <li>
            Keep pricing inclusive of any partner margins and applicable taxes.
          </li>
          <li>
            Inventory updates take effect immediately across order creation and
            client portals.
          </li>
          {mode === "create" ? (
            <li>New SKUs are activated as soon as they are saved.</li>
          ) : (
            <li>
              Updating price or stock will affect all future orders placed for
              this SKU.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};

export default ProductForm;
