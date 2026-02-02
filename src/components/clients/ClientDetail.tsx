import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchClientById,
  deleteClient,
  clearSelectedClient,
  clearMessages,
} from "../../store/slices/clientSlice";
import { NiveauFidelite } from "../../types/client";
import "./ClientDetail.css";

const loyaltyBenefitsMap: Record<NiveauFidelite, string[]> = {
  [NiveauFidelite.BASIC]: [
    "Standard support response times",
    "Access to seasonal campaigns",
    "Email notifications for restocks",
  ],
  [NiveauFidelite.SILVER]: [
    "5% discount on qualifying orders",
    "Priority email support channel",
    "Free shipping on orders over €50",
    "Quarterly product spotlight webinar",
  ],
  [NiveauFidelite.GOLD]: [
    "10% discount on all orders",
    "Dedicated phone support line",
    "Free shipping on every order",
    "Early access to product launches",
  ],
  [NiveauFidelite.PLATINIUM]: [
    "15% discount on all orders",
    "Dedicated account strategist",
    "Complimentary express shipping",
    "VIP invitations to partner events",
    "Extended 60-day return policy",
  ],
};

const ClientDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { selectedClient, loading, error, successMessage } = useAppSelector(
    (state) => state.clients,
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchClientById(parseInt(id, 10)));
    }

    return () => {
      dispatch(clearSelectedClient());
      dispatch(clearMessages());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        navigate("/clients");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, navigate]);

  const handleDelete = async () => {
    if (selectedClient) {
      if (
        window.confirm(
          `Are you sure you want to delete client "${selectedClient.nom}"? This action cannot be undone.`,
        )
      ) {
        await dispatch(deleteClient(selectedClient.id));
      }
    }
  };

  const handleEdit = () => {
    navigate(`/clients/${id}/edit`);
  };

  const handleBack = () => {
    navigate("/clients");
  };

  const getFideliteBadgeClass = (niveau: NiveauFidelite): string => {
    switch (niveau) {
      case NiveauFidelite.BASIC:
        return "badge--basic";
      case NiveauFidelite.SILVER:
        return "badge--silver";
      case NiveauFidelite.GOLD:
        return "badge--gold";
      case NiveauFidelite.PLATINIUM:
        return "badge--platinum";
      default:
        return "";
    }
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  if (loading && !selectedClient) {
    return (
      <div className="client-detail-page">
        <div className="loading-surface">
          <div className="spinner-large" />
          <p className="subtitle">Loading client details...</p>
        </div>
      </div>
    );
  }

  if (error && !selectedClient) {
    return (
      <div className="client-detail-page">
        <div className="alert-banner alert-banner--error">{error}</div>
        <div className="client-detail-actions">
          <button className="btn btn--ghost" onClick={handleBack} type="button">
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Clients
          </button>
        </div>
      </div>
    );
  }

  if (!selectedClient) {
    return (
      <div className="client-detail-page">
        <div className="alert-banner alert-banner--error">Client not found</div>
        <div className="client-detail-actions">
          <button className="btn btn--ghost" onClick={handleBack} type="button">
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Clients
          </button>
        </div>
      </div>
    );
  }

  const averageOrderValue =
    selectedClient.totalCommandes > 0
      ? selectedClient.totalDepense / selectedClient.totalCommandes
      : 0;

  const daysAsClient = selectedClient.firstOrderDate
    ? Math.max(
        1,
        Math.round(
          (Date.now() - new Date(selectedClient.firstOrderDate).getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : null;

  const daysSinceLastOrder = selectedClient.lastOrderDate
    ? Math.round(
        (Date.now() - new Date(selectedClient.lastOrderDate).getTime()) /
          (1000 * 60 * 60 * 24),
      )
    : null;

  const loyaltyBenefits =
    loyaltyBenefitsMap[selectedClient.niveauDeFidelite] ?? [];

  const tags = [
    `${selectedClient.niveauDeFidelite} tier`,
    selectedClient.totalDepense > 5000 ? "High spender" : null,
    selectedClient.totalCommandes > 20 ? "Frequent buyer" : null,
    daysSinceLastOrder !== null && daysSinceLastOrder > 30
      ? "Needs re-engagement"
      : null,
  ].filter(Boolean) as string[];

  const timelineEntries = [
    {
      id: "first-order",
      title: "First Order",
      meta: selectedClient.firstOrderDate
        ? formatDate(selectedClient.firstOrderDate)
        : "Not placed yet",
      description: selectedClient.firstOrderDate
        ? `Initial order recorded ${daysAsClient ?? 0} day${
            daysAsClient === 1 ? "" : "s"
          } ago.`
        : "Client has not placed their first order yet.",
      status: selectedClient.firstOrderDate ? "Completed" : "Pending",
    },
    {
      id: "latest-order",
      title: "Most Recent Order",
      meta: selectedClient.lastOrderDate
        ? formatDate(selectedClient.lastOrderDate)
        : "No recent activity",
      description:
        selectedClient.lastOrderDate && daysSinceLastOrder !== null
          ? `Latest activity ${daysSinceLastOrder} day${
              daysSinceLastOrder === 1 ? "" : "s"
            } ago.`
          : "No recent activity to display.",
      status:
        selectedClient.lastOrderDate && daysSinceLastOrder !== null
          ? daysSinceLastOrder <= 30
            ? "Active"
            : "Dormant"
          : "Awaiting",
    },
  ];

  return (
    <div className="client-detail-page">
      <header className="client-detail-header">
        <div>
          <button className="btn btn--ghost" onClick={handleBack} type="button">
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Clients
          </button>
          <h1>Client Details</h1>
          <p className="subtitle">
            Review loyalty status, financial metrics, and engagement history for
            this partner.
          </p>
        </div>
        <div className="client-detail-actions">
          <button className="btn btn--ghost" onClick={handleEdit} type="button">
            <span className="material-symbols-outlined">edit</span>
            Edit Profile
          </button>
          <button
            className="btn btn--danger"
            onClick={handleDelete}
            type="button"
          >
            <span className="material-symbols-outlined">delete</span>
            Delete Client
          </button>
        </div>
      </header>

      {error && <div className="alert-banner alert-banner--error">{error}</div>}
      {successMessage && (
        <div className="alert-banner alert-banner--success">
          {successMessage} - Redirecting...
        </div>
      )}

      <div className="client-detail-content">
        <div className="detail-card">
          <div className="detail-card__header">
            <h2>Basic Information</h2>
            <span
              className={`badge ${getFideliteBadgeClass(
                selectedClient.niveauDeFidelite,
              )}`}
            >
              {selectedClient.niveauDeFidelite}
            </span>
          </div>
          <div className="detail-card__body">
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-item__label">Client ID</span>
                <span className="detail-item__value">#{selectedClient.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Name</span>
                <span className="detail-item__value">{selectedClient.nom}</span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Email</span>
                <span className="detail-item__value">
                  <a href={`mailto:${selectedClient.email}`}>
                    {selectedClient.email}
                  </a>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Customer Since</span>
                <span className="detail-item__value">
                  {selectedClient.firstOrderDate
                    ? `${formatDate(selectedClient.firstOrderDate)}${
                        daysAsClient !== null
                          ? ` · ${daysAsClient} day${
                              daysAsClient === 1 ? "" : "s"
                            } ago`
                          : ""
                      }`
                    : "No orders yet"}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-item__label">Last Activity</span>
                <span className="detail-item__value">
                  {selectedClient.lastOrderDate
                    ? `${formatDate(selectedClient.lastOrderDate)}${
                        daysSinceLastOrder !== null
                          ? ` · ${daysSinceLastOrder} day${
                              daysSinceLastOrder === 1 ? "" : "s"
                            } ago`
                          : ""
                      }`
                    : "No recent activity"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <section className="stats-tiles">
          <article className="stats-tile">
            <div className="stats-tile__icon">
              <span className="material-symbols-outlined">inventory_2</span>
            </div>
            <div className="stats-tile__content">
              <span className="stats-tile__label">Total orders</span>
              <span className="stats-tile__value">
                {selectedClient.totalCommandes}
              </span>
            </div>
          </article>
          <article className="stats-tile">
            <div className="stats-tile__icon">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <div className="stats-tile__content">
              <span className="stats-tile__label">Total spent</span>
              <span className="stats-tile__value">
                {formatCurrency(selectedClient.totalDepense)}
              </span>
            </div>
          </article>
          <article className="stats-tile">
            <div className="stats-tile__icon">
              <span className="material-symbols-outlined">monitoring</span>
            </div>
            <div className="stats-tile__content">
              <span className="stats-tile__label">Average order value</span>
              <span className="stats-tile__value">
                {formatCurrency(averageOrderValue)}
              </span>
            </div>
          </article>
        </section>

        <div className="detail-columns">
          <div className="detail-card">
            <div className="detail-card__header">
              <h2>Activity Timeline</h2>
            </div>
            <div className="detail-card__body">
              <div className="timeline">
                {timelineEntries.map((entry) => (
                  <div key={entry.id} className="timeline-entry">
                    <div className="timeline-entry__header">
                      <span className="timeline-entry__title">
                        {entry.title}
                      </span>
                      <span className="timeline-entry__meta">{entry.meta}</span>
                    </div>
                    <p className="timeline-entry__description">
                      {entry.description}
                    </p>
                    <span className="timeline-entry__status">
                      {entry.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-card__header">
              <h2>Loyalty Program Status</h2>
            </div>
            <div className="detail-card__body">
              <div className="loyalty-panel">
                <div className="loyalty-current">
                  <div>
                    <span className="loyalty-current__title">
                      Current level
                    </span>
                    <div className="loyalty-current__badge">
                      {selectedClient.niveauDeFidelite}
                    </div>
                  </div>
                  <div>
                    <span className="detail-item__label">Total spend</span>
                    <span className="detail-item__value">
                      {formatCurrency(selectedClient.totalDepense)}
                    </span>
                  </div>
                  <div>
                    <span className="detail-item__label">Orders placed</span>
                    <span className="detail-item__value">
                      {selectedClient.totalCommandes}
                    </span>
                  </div>
                </div>

                <div className="loyalty-benefits">
                  <h3>Level benefits</h3>
                  <ul>
                    {loyaltyBenefits.map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-card__header">
            <h2>Client Segments</h2>
          </div>
          <div className="detail-card__body">
            <div className="tag-list">
              {tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDetail;
