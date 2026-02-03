import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import orderService from "../../services/orderService";
import paymentService from "../../services/paymentService";
import { useAuth } from "../../hooks/useAuth";
import { OrderResponse } from "../../types/order";
import { PaymentResponse } from "../../types/payment";
import ClientLayout from "../../components/layout/ClientLayout";
import "../../styles/AdminDataPage.css";
import { defaultDataCardStyles } from "../../styles/dataCardStyles";

type FetchState = "idle" | "loading" | "success" | "error";

const cardStyles = defaultDataCardStyles;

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
  infoEmoji: { fontSize: "1.45rem" },
  infoText: { flex: 1, lineHeight: 1.5 },
  sectionGrid: {
    display: "grid",
    gap: "1.25rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  },
  divider: cardStyles.divider,
  itemCard: {
    ...cardStyles.card,
    padding: "1.25rem",
  },
  itemMeta: cardStyles.metaRow,
  paymentsGrid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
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

const ClientOrderDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [payments, setPayments] = useState<PaymentResponse[]>([]);
  const [status, setStatus] = useState<FetchState>("idle");
  const [error, setError] = useState<string | null>(null);

  const loadOrderDetails = useCallback(async () => {
    if (!id) {
      setError("Identifiant de commande manquant.");
      setOrder(null);
      setPayments([]);
      setStatus("error");
      return;
    }

    const orderId = Number(id);
    if (Number.isNaN(orderId)) {
      setError("Identifiant de commande invalide.");
      setOrder(null);
      setPayments([]);
      setStatus("error");
      return;
    }

    if (!user?.client?.id) {
      setError(
        "Votre profil client n'est pas lié. Contactez un administrateur pour accéder aux détails de vos commandes.",
      );
      setOrder(null);
      setPayments([]);
      setStatus("error");
      return;
    }

    try {
      setStatus("loading");
      setError(null);

      const orders = await orderService.getOrdersByClient(user.client.id);
      const orderData = orders.find((candidate) => candidate.id === orderId);

      if (!orderData) {
        throw new Error("Commande introuvable.");
      }

      const paymentsData = await paymentService.getPaymentsByOrder(orderId);

      setOrder(orderData);
      setPayments(paymentsData);
      setStatus("success");
    } catch (err) {
      const message =
        err instanceof Error && err.message.trim().length > 0
          ? err.message
          : "Erreur lors du chargement de la commande.";
      setError(message);
      setOrder(null);
      setPayments([]);
      setStatus("error");
    }
  }, [id, user]);

  useEffect(() => {
    loadOrderDetails();
  }, [loadOrderDetails]);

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

  const getOrderStatusBadge = (statusValue: string) => {
    switch (statusValue) {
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

  const getOrderStatusLabel = (statusValue: string) => {
    switch (statusValue) {
      case "CONFIRMED":
        return "Confirmée";
      case "PANDING":
        return "En attente";
      case "CANCELED":
        return "Annulée";
      case "REJECTED":
        return "Rejetée";
      default:
        return statusValue;
    }
  };

  const getPaymentStatusBadge = (statusValue: string) => {
    switch (statusValue) {
      case "ENCAISSE":
        return "data-status-badge data-status-badge--success";
      case "PENDING":
        return "data-status-badge data-status-badge--warning";
      case "REJETÉ":
        return "data-status-badge data-status-badge--danger";
      default:
        return "data-status-badge";
    }
  };

  const getPaymentStatusLabel = (statusValue: string) => {
    switch (statusValue) {
      case "ENCAISSE":
        return "Encaissé";
      case "PENDING":
        return "En attente";
      case "REJETÉ":
        return "Rejeté";
      default:
        return statusValue;
    }
  };

  const getPaymentMethodLabel = (method: string | null | undefined) => {
    switch (method) {
      case "ESPECES":
        return "Espèces";
      case "CHEQUE":
        return "Chèque";
      case "VIREMENT":
        return "Virement";
      default:
        return method ?? "Méthode inconnue";
    }
  };

  const computed = useMemo(() => {
    if (!order) {
      return {
        taxableBase: 0,
        tvaAmount: 0,
        totalPaid: 0,
        items: [],
      };
    }

    const tvaRate = order.tva ?? 0;
    const taxableBase =
      order.htAfterDiscount ??
      (tvaRate > 0 ? order.totalTTC / (1 + tvaRate / 100) : order.totalTTC);
    const tvaAmount = Math.max(order.totalTTC - taxableBase, 0);
    const totalPaid = Math.max(order.totalTTC - order.montant_restant, 0);

    const items = (order.orderItems ?? []).map((item) => {
      const quantity = item.quantite ?? item.quantitie ?? 0;
      const unitPrice = item.prixUnitaire ?? item.prixUnit ?? 0;
      const lineTotal = item.linkTotal ?? item.total ?? unitPrice * quantity;
      return {
        id: item.id ?? `${item.product?.id ?? "unknown"}-${Math.random()}`,
        name: item.product?.nom ?? "Produit",
        quantity,
        unitPrice,
        lineTotal,
      };
    });

    return { taxableBase, tvaAmount, totalPaid, items };
  }, [order]);

  if (status === "loading") {
    return (
      <ClientLayout>
        <div className="admin-data-page" style={styles.root}>
          <div className="loading-surface">
            <div className="spinner-large" />
            <p style={styles.subtitle}>Chargement de la commande…</p>
          </div>
        </div>
      </ClientLayout>
    );
  }

  if (!order) {
    return (
      <ClientLayout>
        <div className="admin-data-page" style={styles.root}>
          <header style={styles.header}>
            <div>
              <h1 style={styles.title}>Commande introuvable</h1>
              <p style={styles.subtitle}>
                Nous n’avons pas pu récupérer cette commande. Elle a peut-être
                été supprimée ou vous n’y avez pas accès.
              </p>
            </div>
            <div style={styles.headerActions}>
              <button
                type="button"
                className="btn btn--primary btn--compact"
                onClick={() => navigate("/client/orders")}
              >
                Retour aux commandes
              </button>
            </div>
          </header>

          <div style={styles.emptyState}>
            <span style={{ fontSize: "2.4rem" }} aria-hidden="true">
              🔍
            </span>
            <p>Aucune donnée disponible pour cette commande.</p>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={loadOrderDetails}
            >
              Réessayer
            </button>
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
            <h1 style={styles.title}>Commande #{order.id}</h1>
            <p style={styles.subtitle}>
              Consultez le statut, les montants et l’historique des paiements de
              cette commande.
            </p>
          </div>
          <div style={styles.headerActions}>
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={() => navigate("/client/orders")}
            >
              ← Retour aux commandes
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
              onClick={loadOrderDetails}
            >
              Réessayer
            </button>
          </div>
        )}

        <div style={styles.infoBanner}>
          <span aria-hidden="true" style={styles.infoEmoji}>
            ℹ️
          </span>
          <p style={styles.infoText}>
            Seuls les administrateurs peuvent modifier ou encaisser les
            paiements. Cette page est une vue en lecture seule de votre
            commande.
          </p>
        </div>

        <section style={styles.sectionGrid}>
          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Statut de la commande</h2>
              <div style={cardStyles.metaRow}>
                <span style={cardStyles.metaChip}>
                  Créée le {formatDate(order.dateOrder)}
                </span>
              </div>
            </header>
            <div style={cardStyles.badgeRow}>
              <span className={getOrderStatusBadge(order.status)}>
                {getOrderStatusLabel(order.status)}
              </span>
            </div>
            {order.promo && order.promo !== "NUN" && (
              <div style={cardStyles.section}>
                <span style={cardStyles.sectionLabel}>Code promo</span>
                <span style={cardStyles.sectionValue}>{order.promo}</span>
              </div>
            )}
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Client</span>
              <span style={cardStyles.sectionValue}>
                {order.client?.nom ?? user?.userName ?? "Client"}
              </span>
            </div>
          </article>

          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Résumé financier</h2>
            </header>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Sous-total initial</span>
              <span style={cardStyles.sectionValue}>
                {formatCurrency(order.subTotal ?? order.totalTTC)}
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Base taxable</span>
              <span style={cardStyles.sectionValue}>
                {formatCurrency(computed.taxableBase)}
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>
                TVA ({order.tva ?? 0}%)
              </span>
              <span style={cardStyles.sectionValue}>
                {formatCurrency(computed.tvaAmount)}
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Total TTC</span>
              <span style={cardStyles.sectionValue}>
                {formatCurrency(order.totalTTC)}
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Montant payé</span>
              <span style={cardStyles.sectionValue}>
                {formatCurrency(computed.totalPaid)}
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Montant restant</span>
              <span style={cardStyles.sectionValue}>
                {formatCurrency(order.montant_restant)}
              </span>
            </div>
          </article>

          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Statistiques rapides</h2>
            </header>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Articles</span>
              <span style={cardStyles.sectionValue}>
                {computed.items.length} article(s)
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Paiements</span>
              <span style={cardStyles.sectionValue}>
                {payments.length} paiement(s)
              </span>
            </div>
            <div style={cardStyles.section}>
              <span style={cardStyles.sectionLabel}>Dernier paiement</span>
              <span style={cardStyles.sectionValue}>
                {payments.length > 0
                  ? formatDate(payments[payments.length - 1].datePaiement)
                  : "Aucun"}
              </span>
            </div>
          </article>
        </section>

        <section>
          <header style={{ ...cardStyles.header, marginBottom: "1rem" }}>
            <h2 style={cardStyles.title}>Articles commandés</h2>
            <div style={cardStyles.metaRow}>
              <span style={cardStyles.metaChip}>
                {computed.items.length} ligne(s)
              </span>
            </div>
          </header>

          {computed.items.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={{ fontSize: "2.2rem" }} aria-hidden="true">
                📦
              </span>
              <p>Aucun article enregistré pour cette commande.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {computed.items.map((item) => (
                <article key={item.id} style={styles.itemCard}>
                  <header style={cardStyles.header}>
                    <h3 style={cardStyles.title}>{item.name}</h3>
                    <div style={styles.itemMeta}>
                      <span style={cardStyles.metaChip}>
                        Quantité : {item.quantity}
                      </span>
                      <span style={cardStyles.metaChip}>
                        Prix unitaire : {formatCurrency(item.unitPrice)}
                      </span>
                    </div>
                  </header>
                  <div style={cardStyles.section}>
                    <span style={cardStyles.sectionLabel}>Total ligne</span>
                    <span style={cardStyles.sectionValue}>
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <header style={{ ...cardStyles.header, marginBottom: "1rem" }}>
            <h2 style={cardStyles.title}>
              Historique des paiements ({payments.length})
            </h2>
          </header>

          {payments.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={{ fontSize: "2.2rem" }} aria-hidden="true">
                💳
              </span>
              <p>Aucun paiement enregistré pour cette commande.</p>
            </div>
          ) : (
            <div style={styles.paymentsGrid}>
              {payments.map((payment) => (
                <article key={payment.id} style={cardStyles.card}>
                  <header style={cardStyles.header}>
                    <h3 style={cardStyles.title}>
                      {getPaymentMethodLabel(payment.method)}
                    </h3>
                    <div style={cardStyles.badgeRow}>
                      <span className={getPaymentStatusBadge(payment.status)}>
                        {getPaymentStatusLabel(payment.status)}
                      </span>
                    </div>
                  </header>

                  <div style={cardStyles.section}>
                    <span style={cardStyles.sectionLabel}>Montant</span>
                    <span style={cardStyles.sectionValue}>
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>

                  <div style={cardStyles.section}>
                    <span style={cardStyles.sectionLabel}>
                      Date de paiement
                    </span>
                    <span style={cardStyles.sectionValue}>
                      {formatDate(payment.datePaiement)}
                    </span>
                  </div>

                  {payment.banque && (
                    <div style={cardStyles.section}>
                      <span style={cardStyles.sectionLabel}>Banque</span>
                      <span style={cardStyles.sectionValue}>
                        {payment.banque}
                      </span>
                    </div>
                  )}

                  {payment.dateEncaissement && (
                    <div style={cardStyles.section}>
                      <span style={cardStyles.sectionLabel}>
                        Date d'encaissement
                      </span>
                      <span style={cardStyles.sectionValue}>
                        {formatDate(payment.dateEncaissement)}
                      </span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </ClientLayout>
  );
};

export default ClientOrderDetail;
