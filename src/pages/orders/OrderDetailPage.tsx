// Order Detail Page - View order details and manage payments (Admin only)

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchOrderById,
  confirmOrder,
  cancelOrder,
  clearError,
  clearSuccess,
} from "../../store/slices/orderSlice";
import {
  fetchPaymentsByOrder,
  createPayment,
  updatePaymentStatus,
  clearError as clearPaymentError,
  clearSuccess as clearPaymentSuccess,
} from "../../store/slices/paymentSlice";
import { OrderStatus, PaymentMethod, PaymentStatus } from "../../types/enums";
import { ROUTES } from "../../constants/routes";
import AdminLayout from "../../components/layout/AdminLayout";
import "./OrderDetailPage.css";

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const {
    currentOrder,
    loading: orderLoading,
    error: orderError,
    success: orderSuccess,
  } = useAppSelector((state) => state.orders);
  const {
    payments,
    loading: paymentLoading,
    error: paymentError,
    success: paymentSuccess,
  } = useAppSelector((state) => state.payments);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.ESPECES,
  );
  const [paymentBanque, setPaymentBanque] = useState("");

  const orderId = id ? parseInt(id) : null;

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
      dispatch(fetchPaymentsByOrder(orderId));
    }
  }, [dispatch, orderId]);

  useEffect(() => {
    if (orderError) {
      const timer = setTimeout(() => dispatch(clearError()), 5000);
      return () => clearTimeout(timer);
    }
  }, [orderError, dispatch]);

  useEffect(() => {
    if (orderSuccess) {
      const timer = setTimeout(() => dispatch(clearSuccess()), 3000);
      return () => clearTimeout(timer);
    }
  }, [orderSuccess, dispatch]);

  useEffect(() => {
    if (paymentError) {
      const timer = setTimeout(() => dispatch(clearPaymentError()), 5000);
      return () => clearTimeout(timer);
    }
  }, [paymentError, dispatch]);

  useEffect(() => {
    if (paymentSuccess) {
      const timer = setTimeout(() => {
        dispatch(clearPaymentSuccess());
        if (orderId) {
          dispatch(fetchOrderById(orderId));
          dispatch(fetchPaymentsByOrder(orderId));
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [paymentSuccess, dispatch, orderId]);

  const handleConfirmOrder = async () => {
    if (
      orderId &&
      window.confirm("Are you sure you want to confirm this order?")
    ) {
      await dispatch(confirmOrder(orderId));
      dispatch(fetchOrderById(orderId));
    }
  };

  const handleCancelOrder = async () => {
    if (
      orderId &&
      window.confirm("Are you sure you want to cancel this order?")
    ) {
      await dispatch(cancelOrder(orderId));
      dispatch(fetchOrderById(orderId));
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!orderId || !currentOrder) return;

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid payment amount");
      return;
    }

    if (amount > currentOrder.montant_restant) {
      alert(
        `Payment amount cannot exceed remaining amount: ${formatCurrency(currentOrder.montant_restant)}`,
      );
      return;
    }

    const paymentData = {
      amount,
      method: paymentMethod,
      banque:
        paymentMethod === PaymentMethod.CHEQUE ||
        paymentMethod === PaymentMethod.VIREMENT
          ? paymentBanque
          : undefined,
    };

    await dispatch(createPayment({ orderId, paymentData }));
    setShowPaymentModal(false);
    setPaymentAmount("");
    setPaymentBanque("");
  };

  const handleUpdatePaymentStatus = async (
    paymentId: number,
    status: PaymentStatus,
  ) => {
    if (!orderId) return;

    if (
      window.confirm(`Are you sure you want to mark this payment as ${status}?`)
    ) {
      await dispatch(
        updatePaymentStatus({
          orderId,
          paymentId,
          statusData: { status },
        }),
      );
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadgeClass = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.CONFIRMED:
        return "status-badge confirmed";
      case OrderStatus.PANDING:
        return "status-badge pending";
      case OrderStatus.CANCELED:
        return "status-badge canceled";
      case OrderStatus.REJECTED:
        return "status-badge rejected";
      default:
        return "status-badge";
    }
  };

  const getPaymentStatusBadgeClass = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.ENCAISSE:
        return "status-badge encaisse";
      case PaymentStatus.PENDING:
        return "status-badge pending";
      case PaymentStatus.REJETÉ:
        return "status-badge rejected";
      default:
        return "status-badge";
    }
  };

  const getMethodLabel = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.ESPECES:
        return "Cash";
      case PaymentMethod.CHEQUE:
        return "Check";
      case PaymentMethod.VIREMENT:
        return "Transfer";
      default:
        return method;
    }
  };

  const totalPaid = payments.reduce((sum, payment) => {
    if (payment.status !== PaymentStatus.REJETÉ) {
      return sum + payment.amount;
    }
    return sum;
  }, 0);

  if (orderLoading && !currentOrder) {
    return (
      <AdminLayout>
        <div className="order-detail-page">
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Loading order details...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!currentOrder) {
    return (
      <AdminLayout>
        <div className="order-detail-page">
          <div className="error-container">
            <div className="error-icon">❌</div>
            <h2>Order Not Found</h2>
            <p>
              The order you're looking for doesn't exist or has been deleted.
            </p>
            <button
              className="btn-primary"
              onClick={() => navigate(ROUTES.ORDERS)}
            >
              Back to Orders
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const subtotalInitial = currentOrder.subTotal ?? 0;
  const taxableBase = currentOrder.htAfterDiscount ?? subtotalInitial;
  const discountAmount = Math.max(subtotalInitial - taxableBase, 0);
  const taxAmount = Math.max(currentOrder.totalTTC - taxableBase, 0);
  const paidPercentage =
    currentOrder.totalTTC > 0
      ? Math.min((totalPaid / currentOrder.totalTTC) * 100, 100)
      : 0;

  return (
    <AdminLayout>
      <div className="order-detail-page">
        {/* Header */}
        <div className="page-header">
          <div>
            <button
              className="btn-back"
              onClick={() => navigate(ROUTES.ORDERS)}
            >
              ← Back to Orders
            </button>
            <h1>Order #{currentOrder.id}</h1>
            <p className="page-subtitle">
              Order placed on {formatDate(currentOrder.dateOrder)}
            </p>
          </div>
          <div className="header-actions">
            <span className={getStatusBadgeClass(currentOrder.status)}>
              {currentOrder.status}
            </span>
          </div>
        </div>

        {/* Alerts */}
        {orderError && (
          <div className="alert alert-error">
            <span className="alert-icon">❌</span>
            <span>{orderError}</span>
            <button
              className="alert-close"
              onClick={() => dispatch(clearError())}
            >
              ×
            </button>
          </div>
        )}

        {orderSuccess && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <span>{orderSuccess}</span>
            <button
              className="alert-close"
              onClick={() => dispatch(clearSuccess())}
            >
              ×
            </button>
          </div>
        )}

        {paymentError && (
          <div className="alert alert-error">
            <span className="alert-icon">❌</span>
            <span>{paymentError}</span>
            <button
              className="alert-close"
              onClick={() => dispatch(clearPaymentError())}
            >
              ×
            </button>
          </div>
        )}

        {paymentSuccess && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <span>{paymentSuccess}</span>
            <button
              className="alert-close"
              onClick={() => dispatch(clearPaymentSuccess())}
            >
              ×
            </button>
          </div>
        )}

        <div className="order-detail-grid">
          {/* Left Column */}
          <div className="order-detail-main">
            {/* Client Information */}
            <div className="detail-card">
              <h2 className="card-title">Client Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Client ID:</span>
                  <span className="info-value">
                    #{currentOrder.client?.id || "N/A"}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Name:</span>
                  <span className="info-value">
                    {currentOrder.client?.nom || "N/A"}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email:</span>
                  <span className="info-value">
                    {currentOrder.client?.email || "N/A"}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Loyalty Level:</span>
                  <span className="info-value">
                    {currentOrder.client?.niveauDeFidelite || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="detail-card">
              <h2 className="card-title">Order Items</h2>
              <div className="items-table-container">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Unit Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentOrder.orderItems?.map((item) => {
                      const quantity = item.quantite ?? item.quantitie ?? 0;
                      const unitPrice = item.prixUnitaire ?? item.prixUnit ?? 0;
                      const lineTotal =
                        item.linkTotal ?? item.total ?? unitPrice * quantity;

                      return (
                        <tr key={item.id ?? `${unitPrice}-${quantity}`}>
                          <td>
                            <div className="product-info">
                              <strong>{item.product?.nom ?? "Produit"}</strong>
                            </div>
                          </td>
                          <td>{formatCurrency(unitPrice)}</td>
                          <td>
                            <span className="quantity-badge">{quantity}</span>
                          </td>
                          <td>{formatCurrency(lineTotal)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Order Summary */}
              <div className="order-summary">
                <div className="summary-row">
                  <span>Initial Subtotal:</span>
                  <span>{formatCurrency(subtotalInitial)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="summary-row promo-row">
                    <span>
                      Discounts
                      {currentOrder.promo ? ` (${currentOrder.promo})` : ""}:
                    </span>
                    <span className="discount">
                      -{formatCurrency(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Taxable Base:</span>
                  <span>{formatCurrency(taxableBase)}</span>
                </div>
                <div className="summary-row">
                  <span>TVA ({currentOrder.tva}%):</span>
                  <span>{formatCurrency(taxAmount)}</span>
                </div>
                <div className="summary-row total-row">
                  <strong>Total (TTC):</strong>
                  <strong>{formatCurrency(currentOrder.totalTTC)}</strong>
                </div>
              </div>
            </div>

            {/* Payments Section */}
            <div className="detail-card">
              <div className="card-header-with-action">
                <h2 className="card-title">Payment History</h2>
                {currentOrder.montant_restant > 0 &&
                  currentOrder.status !== OrderStatus.CANCELED && (
                    <button
                      className="btn-primary btn-sm"
                      onClick={() => setShowPaymentModal(true)}
                      disabled={paymentLoading}
                    >
                      + Add Payment
                    </button>
                  )}
              </div>

              {payments.length === 0 ? (
                <div className="empty-state-small">
                  <p>No payments recorded yet</p>
                  {currentOrder.montant_restant > 0 &&
                    currentOrder.status !== OrderStatus.CANCELED && (
                      <button
                        className="btn-primary"
                        onClick={() => setShowPaymentModal(true)}
                      >
                        Add First Payment
                      </button>
                    )}
                </div>
              ) : (
                <div className="payments-list">
                  {payments.map((payment) => (
                    <div key={payment.id} className="payment-item">
                      <div className="payment-info">
                        <div className="payment-header">
                          <span className="payment-id">
                            Payment #{payment.id}
                          </span>
                          <span
                            className={getPaymentStatusBadgeClass(
                              payment.status,
                            )}
                          >
                            {payment.status}
                          </span>
                        </div>
                        <div className="payment-details">
                          <div className="payment-detail">
                            <span className="detail-label">Amount:</span>
                            <strong>{formatCurrency(payment.amount)}</strong>
                          </div>
                          <div className="payment-detail">
                            <span className="detail-label">Method:</span>
                            <span>{getMethodLabel(payment.method)}</span>
                          </div>
                          {payment.banque && (
                            <div className="payment-detail">
                              <span className="detail-label">Bank:</span>
                              <span>{payment.banque}</span>
                            </div>
                          )}
                          <div className="payment-detail">
                            <span className="detail-label">Date:</span>
                            <span>{formatDate(payment.datePaiement)}</span>
                          </div>
                          {payment.dateEncaissement && (
                            <div className="payment-detail">
                              <span className="detail-label">Cashed:</span>
                              <span>
                                {formatDate(payment.dateEncaissement)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      {payment.status === PaymentStatus.PENDING && (
                        <div className="payment-actions">
                          <button
                            className="btn-sm btn-success"
                            onClick={() =>
                              handleUpdatePaymentStatus(
                                payment.id,
                                PaymentStatus.ENCAISSE,
                              )
                            }
                            title="Mark as cashed"
                          >
                            ✓ Cash
                          </button>
                          <button
                            className="btn-sm btn-danger"
                            onClick={() =>
                              handleUpdatePaymentStatus(
                                payment.id,
                                PaymentStatus.REJETÉ,
                              )
                            }
                            title="Reject payment"
                          >
                            ✕ Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="order-detail-sidebar">
            {/* Order Status Card */}
            <div className="detail-card sticky-card">
              <h3 className="card-title">Order Status</h3>
              <div className="status-info">
                <div className="status-item">
                  <span className="status-label">Current Status:</span>
                  <span className={getStatusBadgeClass(currentOrder.status)}>
                    {currentOrder.status}
                  </span>
                </div>
                <div className="status-item">
                  <span className="status-label">Order Date:</span>
                  <span>{formatDate(currentOrder.dateOrder)}</span>
                </div>
              </div>

              {currentOrder.status === OrderStatus.PANDING && (
                <div className="action-buttons-vertical">
                  <button
                    className="btn-success btn-block"
                    onClick={handleConfirmOrder}
                    disabled={orderLoading}
                  >
                    ✓ Confirm Order
                  </button>
                  <button
                    className="btn-danger btn-block"
                    onClick={handleCancelOrder}
                    disabled={orderLoading}
                  >
                    ✕ Cancel Order
                  </button>
                </div>
              )}

              {currentOrder.status === OrderStatus.CONFIRMED && (
                <button
                  className="btn-danger btn-block"
                  onClick={handleCancelOrder}
                  disabled={orderLoading}
                >
                  ✕ Cancel Order
                </button>
              )}
            </div>

            {/* Payment Summary Card */}
            <div className="detail-card">
              <h3 className="card-title">Payment Summary</h3>
              <div className="payment-summary">
                <div className="summary-item">
                  <span className="summary-label">Total Amount:</span>
                  <strong className="summary-value">
                    {formatCurrency(currentOrder.totalTTC)}
                  </strong>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Paid:</span>
                  <span className="summary-value paid">
                    {formatCurrency(totalPaid)}
                  </span>
                </div>
                <div className="summary-item highlight">
                  <span className="summary-label">Remaining:</span>
                  <strong className="summary-value remaining">
                    {formatCurrency(currentOrder.montant_restant)}
                  </strong>
                </div>
                <div className="payment-progress">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${paidPercentage}%`,
                      }}
                    ></div>
                  </div>
                  <span className="progress-text">
                    {Math.round(paidPercentage)}% paid
                  </span>
                </div>
              </div>

              {currentOrder.montant_restant > 0 &&
                currentOrder.status !== OrderStatus.CANCELED && (
                  <button
                    className="btn-primary btn-block"
                    onClick={() => setShowPaymentModal(true)}
                    disabled={paymentLoading}
                  >
                    💳 Add Payment
                  </button>
                )}
            </div>

            {/* Order Actions */}
            <div className="detail-card">
              <h3 className="card-title">Quick Actions</h3>
              <div className="quick-actions">
                <button
                  className="btn-secondary btn-block"
                  onClick={() => window.print()}
                >
                  🖨️ Print Order
                </button>
                <button
                  className="btn-secondary btn-block"
                  onClick={() => navigate(`/clients/${currentOrder.client.id}`)}
                >
                  👤 View Client
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Modal */}
        {showPaymentModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowPaymentModal(false)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Add Payment</h2>
                <button
                  className="modal-close"
                  onClick={() => setShowPaymentModal(false)}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreatePayment}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Remaining Amount</label>
                    <div className="remaining-display">
                      {formatCurrency(currentOrder.montant_restant)}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="paymentAmount">Payment Amount *</label>
                    <input
                      type="number"
                      id="paymentAmount"
                      step="0.01"
                      min="0.01"
                      max={currentOrder.montant_restant}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="Enter amount"
                      required
                      className="form-input"
                    />
                    <small className="form-hint">
                      Maximum: {formatCurrency(currentOrder.montant_restant)}
                    </small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="paymentMethod">Payment Method *</label>
                    <select
                      id="paymentMethod"
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as PaymentMethod)
                      }
                      required
                      className="form-select"
                    >
                      <option value={PaymentMethod.ESPECES}>Cash</option>
                      <option value={PaymentMethod.CHEQUE}>Check</option>
                      <option value={PaymentMethod.VIREMENT}>Transfer</option>
                    </select>
                  </div>

                  {(paymentMethod === PaymentMethod.CHEQUE ||
                    paymentMethod === PaymentMethod.VIREMENT) && (
                    <div className="form-group">
                      <label htmlFor="paymentBanque">Bank Name</label>
                      <input
                        type="text"
                        id="paymentBanque"
                        value={paymentBanque}
                        onChange={(e) => setPaymentBanque(e.target.value)}
                        placeholder="Enter bank name"
                        className="form-input"
                      />
                    </div>
                  )}
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowPaymentModal(false)}
                    disabled={paymentLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={paymentLoading}
                  >
                    {paymentLoading ? "Processing..." : "Add Payment"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default OrderDetailPage;
