// Create Order Page - Admin can create orders for clients

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchClients } from "../../store/slices/clientSlice";
import { fetchProducts } from "../../store/slices/productSlice";
import { createOrder, clearError, clearSuccess } from "../../store/slices/orderSlice";
import { validatePromo } from "../../store/slices/promoSlice";
import { OrderItemRequest } from "../../types/order";
import { ROUTES } from "../../constants/routes";
import AdminLayout from "../../components/layout/AdminLayout";
import "./CreateOrderPage.css";

interface CartItem {
  productId: number;
  productName: string;
  unitPrice: number;
  stockAvailable: number;
  quantity: number;
  subtotal: number;
}

const CreateOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { clients, loading: clientsLoading } = useAppSelector((state) => state.clients);
  const { products, loading: productsLoading } = useAppSelector((state) => state.products);
  const { loading: orderLoading, error, success } = useAppSelector((state) => state.orders);
  const { validatedPromo } = useAppSelector((state) => state.promos);

  const [selectedClientId, setSelectedClientId] = useState<number | "">("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [searchProduct, setSearchProduct] = useState("");
  const [showProductList, setShowProductList] = useState(false);

  useEffect(() => {
    dispatch(fetchClients());
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        dispatch(clearSuccess());
        navigate(ROUTES.ORDERS);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success, dispatch, navigate]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => dispatch(clearError()), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  const handleAddToCart = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.productId === productId);

    if (existingItem) {
      // Increase quantity
      setCart(
        cart.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, product.stockQuantitie),
                subtotal: item.unitPrice * Math.min(item.quantity + 1, product.stockQuantitie),
              }
            : item
        )
      );
    } else {
      // Add new item
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.nom,
          unitPrice: product.prixUnit,
          stockAvailable: product.stockQuantitie,
          quantity: 1,
          subtotal: product.prixUnit,
        },
      ]);
    }

    setSearchProduct("");
    setShowProductList(false);
  };

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    setCart(
      cart.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: Math.min(newQuantity, item.stockAvailable),
              subtotal: item.unitPrice * Math.min(newQuantity, item.stockAvailable),
            }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    await dispatch(validatePromo(promoCode.trim()));
    setPromoApplied(true);
  };

  const handleRemovePromo = () => {
    setPromoCode("");
    setPromoApplied(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClientId) {
      alert("Please select a client");
      return;
    }

    if (cart.length === 0) {
      alert("Please add at least one product to the cart");
      return;
    }

    const orderItems: OrderItemRequest[] = cart.map((item) => ({
      product_id: item.productId,
      quantite: item.quantity,
    }));

    const orderData = {
      client_id: Number(selectedClientId),
      items: orderItems,
      promo: promoApplied && validatedPromo ? promoCode : undefined,
      tva: 20, // Default 20% VAT
    };

    await dispatch(createOrder(orderData));
  };

  const calculateOrderSummary = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

    // Get client loyalty discount
    const selectedClient = clients.find((c) => c.id === selectedClientId);
    let loyaltyDiscount = 0;
    if (selectedClient) {
      switch (selectedClient.niveauDeFidelite) {
        case "SILVER":
          loyaltyDiscount = subtotal * 0.05; // 5%
          break;
        case "GOLD":
          loyaltyDiscount = subtotal * 0.1; // 10%
          break;
        case "PLATINIUM":
          loyaltyDiscount = subtotal * 0.15; // 15%
          break;
        default:
          loyaltyDiscount = 0;
      }
    }

    const afterLoyalty = subtotal - loyaltyDiscount;

    // Apply promo discount
    let promoDiscount = 0;
    if (promoApplied && validatedPromo) {
      promoDiscount = (afterLoyalty * validatedPromo.discountPercent) / 100;
    }

    const afterPromo = afterLoyalty - promoDiscount;
    const tva = afterPromo * 0.2; // 20% VAT
    const total = afterPromo + tva;

    return {
      subtotal,
      loyaltyDiscount,
      afterLoyalty,
      promoDiscount,
      afterPromo,
      tva,
      total,
    };
  };

  const summary = calculateOrderSummary();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const filteredProducts = products.filter(
    (product) =>
      product.nom.toLowerCase().includes(searchProduct.toLowerCase()) &&
      product.stockQuantitie > 0 &&
      !cart.some((item) => item.productId === product.id)
  );

  if (clientsLoading || productsLoading) {
    return (
      <AdminLayout>
        <div className="create-order-page">
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Loading...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="create-order-page">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>Create New Order</h1>
            <p className="page-subtitle">Create an order for a client</p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate(ROUTES.ORDERS)}
          >
            ← Back to Orders
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="alert alert-error">
            <span className="alert-icon">❌</span>
            <span>{error}</span>
            <button className="alert-close" onClick={() => dispatch(clearError())}>
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <span>{success} - Redirecting...</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="order-form-grid">
            {/* Left Column - Order Details */}
            <div className="order-details-section">
              {/* Client Selection */}
              <div className="form-card">
                <h2>1. Select Client</h2>
                <div className="form-group">
                  <label htmlFor="client">Client *</label>
                  <select
                    id="client"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value ? Number(e.target.value) : "")}
                    required
                    className="form-select"
                  >
                    <option value="">-- Select a client --</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.nom} - {client.email} ({client.niveauDeFidelite})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedClientId && (
                  <div className="client-info">
                    {(() => {
                      const client = clients.find((c) => c.id === selectedClientId);
                      if (!client) return null;
                      return (
                        <>
                          <div className="info-row">
                            <span className="info-label">Loyalty Level:</span>
                            <span className={`loyalty-badge ${client.niveauDeFidelite.toLowerCase()}`}>
                              {client.niveauDeFidelite}
                            </span>
                          </div>
                          <div className="info-row">
                            <span className="info-label">Loyalty Discount:</span>
                            <span className="info-value">
                              {client.niveauDeFidelite === "SILVER"
                                ? "5%"
                                : client.niveauDeFidelite === "GOLD"
                                ? "10%"
                                : client.niveauDeFidelite === "PLATINIUM"
                                ? "15%"
                                : "0%"}
                            </span>
                          </div>
                          <div className="info-row">
                            <span className="info-label">Total Orders:</span>
                            <span className="info-value">{client.totalCommandes}</span>
                          </div>
                          <div className="info-row">
                            <span className="info-label">Total Spent:</span>
                            <span className="info-value">{formatCurrency(client.totalDepense)}</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Product Selection */}
              <div className="form-card">
                <h2>2. Add Products</h2>
                <div className="form-group">
                  <label htmlFor="search-product">Search Product</label>
                  <div className="product-search-wrapper">
                    <input
                      type="text"
                      id="search-product"
                      value={searchProduct}
                      onChange={(e) => {
                        setSearchProduct(e.target.value);
                        setShowProductList(e.target.value.length > 0);
                      }}
                      placeholder="Type to search products..."
                      className="form-input"
                    />
                    {showProductList && filteredProducts.length > 0 && (
                      <div className="product-dropdown">
                        {filteredProducts.slice(0, 10).map((product) => (
                          <div
                            key={product.id}
                            className="product-item"
                            onClick={() => handleAddToCart(product.id)}
                          >
                            <div className="product-info">
                              <div className="product-name">{product.nom}</div>
                              <div className="product-meta">
                                {formatCurrency(product.prixUnit)} - Stock: {product.stockQuantitie}
                              </div>
                            </div>
                            <button type="button" className="btn-add">
                              + Add
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Cart Items */}
                <div className="cart-section">
                  <h3>Cart ({cart.length} items)</h3>
                  {cart.length === 0 ? (
                    <div className="empty-cart">
                      <div className="empty-icon">🛒</div>
                      <p>No products added yet</p>
                      <small>Search and add products above</small>
                    </div>
                  ) : (
                    <div className="cart-items">
                      {cart.map((item) => (
                        <div key={item.productId} className="cart-item">
                          <div className="item-details">
                            <div className="item-name">{item.productName}</div>
                            <div className="item-price">{formatCurrency(item.unitPrice)} each</div>
                          </div>
                          <div className="item-actions">
                            <div className="quantity-control">
                              <button
                                type="button"
                                onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                                className="qty-btn"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateQuantity(item.productId, parseInt(e.target.value) || 0)
                                }
                                min="1"
                                max={item.stockAvailable}
                                className="qty-input"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                                className="qty-btn"
                                disabled={item.quantity >= item.stockAvailable}
                              >
                                +
                              </button>
                            </div>
                            <div className="item-subtotal">{formatCurrency(item.subtotal)}</div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFromCart(item.productId)}
                              className="btn-remove"
                              title="Remove"
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Promo Code */}
              <div className="form-card">
                <h2>3. Apply Promo Code (Optional)</h2>
                <div className="promo-section">
                  {!promoApplied ? (
                    <div className="promo-input-group">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        placeholder="Enter promo code"
                        className="form-input"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="btn-primary"
                        disabled={!promoCode.trim()}
                      >
                        Apply
                      </button>
                    </div>
                  ) : validatedPromo ? (
                    <div className="promo-applied">
                      <div className="promo-info">
                        <span className="promo-icon">🎟️</span>
                        <div>
                          <div className="promo-code">{validatedPromo.code}</div>
                          <div className="promo-discount">
                            {validatedPromo.discountPercent}% discount
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="btn-remove-promo"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="promo-invalid">
                      <span className="error-icon">❌</span>
                      <span>Invalid or expired promo code</span>
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="btn-text"
                      >
                        Try another
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="order-summary-section">
              <div className="summary-card sticky-summary">
                <h2>Order Summary</h2>

                <div className="summary-rows">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatCurrency(summary.subtotal)}</span>
                  </div>

                  {summary.loyaltyDiscount > 0 && (
                    <div className="summary-row discount">
                      <span>Loyalty Discount</span>
                      <span>-{formatCurrency(summary.loyaltyDiscount)}</span>
                    </div>
                  )}

                  {summary.promoDiscount > 0 && (
                    <div className="summary-row discount">
                      <span>Promo Discount</span>
                      <span>-{formatCurrency(summary.promoDiscount)}</span>
                    </div>
                  )}

                  <div className="summary-row">
                    <span>Subtotal after discounts</span>
                    <span>{formatCurrency(summary.afterPromo)}</span>
                  </div>

                  <div className="summary-row">
                    <span>VAT (20%)</span>
                    <span>{formatCurrency(summary.tva)}</span>
                  </div>

                  <div className="summary-divider"></div>

                  <div className="summary-row total">
                    <span>Total</span>
                    <span>{formatCurrency(summary.total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-submit"
                  disabled={!selectedClientId || cart.length === 0 || orderLoading}
                >
                  {orderLoading ? "Creating Order..." : "Create Order"}
                </button>

                {cart.length === 0 && (
                  <p className="help-text">Add products to enable order creation</p>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default CreateOrderPage;
