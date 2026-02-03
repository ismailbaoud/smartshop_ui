import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ClientResponse, NiveauFidelite } from "../../types/client";
import LoyaltyBadge from "../../components/client/LoyaltyBadge";
import ClientLayout from "../../components/layout/ClientLayout";
import "../../styles/AdminDataPage.css";
import {
  defaultDataCardStyles,
  getResponsiveGrid,
} from "../../styles/dataCardStyles";
import { getFidelityLabel } from "../../utils/fidelity";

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
    alignItems: "center",
    gap: "1rem",
  },
  headerTitle: {
    margin: 0,
    fontSize: "clamp(2rem, 3vw, 2.4rem)",
    fontWeight: 800,
    color: "var(--color-text-900)",
  },
  headerSubtitle: {
    marginTop: "0.35rem",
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
  statsGrid: getResponsiveGrid(240),
  actionsGrid: getResponsiveGrid(260, "1rem"),
  actionCard: {
    ...cardStyles.card,
    cursor: "pointer",
    textAlign: "left",
    alignItems: "flex-start",
    gap: "0.75rem",
    padding: "1.5rem",
  },
  actionCardDisabled: {
    opacity: 0.6,
    cursor: "not-allowed",
  },
  actionIcon: {
    fontSize: "2rem",
  },
  section: cardStyles.section,
  sectionLabel: cardStyles.sectionLabel,
  sectionValue: cardStyles.sectionValue,
  metaRow: cardStyles.metaRow,
  metaChip: cardStyles.metaChip,
  badgeRow: cardStyles.badgeRow,
  progressBar: {
    position: "relative",
    height: "10px",
    borderRadius: "999px",
    background: "rgba(13, 70, 242, 0.12)",
    overflow: "hidden",
  },
  progressFill: {
    position: "absolute",
    inset: 0,
    borderRadius: "999px",
    background: "linear-gradient(135deg, var(--color-primary-500), #153ccf)",
  },
};

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("fr-MA", { style: "currency", currency: "MAD" }).format(
    amount,
  );

const formatDate = (value: string | null | undefined): string => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const ClientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const clientProfile = useMemo<ClientResponse>(() => {
    const fallback: ClientResponse = {
      id: 0,
      nom: user?.userName ?? "Client",
      email: user?.userName ?? "",
      totalCommandes: 0,
      totalDepense: 0,
      niveauDeFidelite: NiveauFidelite.BASIC,
      firstOrderDate: null,
      lastOrderDate: null,
    };

    return (user?.client as ClientResponse | null) ?? fallback;
  }, [user]);

  const hasLinkedProfile = Boolean(user?.client);

  const stats = useMemo(
    () => [
      {
        label: "Commandes passées",
        value: `${clientProfile.totalCommandes}`,
        hint: "Activity in the SmartShop catalog",
      },
      {
        label: "Total dépensé",
        value: formatCurrency(clientProfile.totalDepense),
        hint: "Montant TTC cumulé",
      },
      {
        label: "Niveau fidélité",
        value: getFidelityLabel(clientProfile.niveauDeFidelite),
        hint: "Basé sur l'activité cumulée",
      },
    ],
    [
      clientProfile.totalCommandes,
      clientProfile.totalDepense,
      clientProfile.niveauDeFidelite,
    ],
  );

  const progress = useMemo(() => {
    const ordersTarget = 20;
    const spendTarget = 15000;

    return {
      orders: Math.min(
        (clientProfile.totalCommandes / ordersTarget) * 100,
        100,
      ),
      spend: Math.min((clientProfile.totalDepense / spendTarget) * 100, 100),
      ordersTarget,
      spendTarget,
    };
  }, [clientProfile.totalCommandes, clientProfile.totalDepense]);

  const quickActions = [
    {
      label: "Mes commandes",
      description: "Consultez l'historique de vos achats",
      icon: "📋",
      onClick: () => navigate("/client/orders"),
      disabled: !hasLinkedProfile,
    },
    {
      label: "Catalogue produits",
      description: "Parcourez les articles disponibles",
      icon: "🛍️",
      onClick: () => navigate("/client/shop"),
      disabled: false,
    },
    {
      label: "Mon profil",
      description: "Retrouvez vos informations personnelles",
      icon: "👤",
      onClick: () => navigate("/client/profile"),
      disabled: !hasLinkedProfile,
    },
  ];

  return (
    <ClientLayout>
      <div className="admin-data-page" style={styles.root}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.headerTitle}>
              Bienvenue, {clientProfile.nom} <span aria-hidden="true">👋</span>
            </h1>
            <p style={styles.headerSubtitle}>
              Votre tableau de bord client rassemble vos statistiques, votre
              progression et des raccourcis vers les principales actions.
            </p>
          </div>
          <div style={styles.headerActions}>
            <LoyaltyBadge
              niveau={clientProfile.niveauDeFidelite}
              size="large"
            />
            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={() => navigate("/client/profile")}
              disabled={!hasLinkedProfile}
            >
              Voir mon profil
            </button>
          </div>
        </header>

        {!hasLinkedProfile && (
          <div className="data-alert data-alert--info" style={styles.alertRow}>
            <span aria-hidden="true">ℹ️</span>
            <span>
              Votre profil client n&apos;est pas encore lié. Contactez un
              administrateur pour finaliser votre inscription et accéder à
              toutes les fonctionnalités.
            </span>
          </div>
        )}

        <section style={styles.statsGrid}>
          {stats.map((stat) => (
            <article key={stat.label} style={cardStyles.card}>
              <header style={cardStyles.header}>
                <h2 style={cardStyles.title}>{stat.value}</h2>
                <p style={styles.headerSubtitle}>{stat.label}</p>
              </header>
              <p style={styles.headerSubtitle}>{stat.hint}</p>
            </article>
          ))}
          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Historique des commandes</h2>
              <div style={styles.metaRow}>
                <span style={styles.metaChip}>
                  Première : {formatDate(clientProfile.firstOrderDate)}
                </span>
                <span style={styles.metaChip}>
                  Dernière : {formatDate(clientProfile.lastOrderDate)}
                </span>
              </div>
            </header>
            <div style={styles.section}>
              <span style={styles.sectionLabel}>Commandes</span>
              <span style={styles.sectionValue}>
                {clientProfile.totalCommandes} / {progress.ordersTarget}
              </span>
              <div style={styles.progressBar} aria-hidden="true">
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${progress.orders}%`,
                  }}
                />
              </div>
            </div>
            <div style={styles.section}>
              <span style={styles.sectionLabel}>Montant dépensé</span>
              <span style={styles.sectionValue}>
                {formatCurrency(clientProfile.totalDepense)} /{" "}
                {formatCurrency(progress.spendTarget)}
              </span>
              <div style={styles.progressBar} aria-hidden="true">
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${progress.spend}%`,
                  }}
                />
              </div>
            </div>
          </article>
        </section>

        <section>
          <header style={{ ...cardStyles.header, marginBottom: "1rem" }}>
            <h2 style={cardStyles.title}>Informations du compte</h2>
          </header>
          <div style={styles.statsGrid}>
            <article style={cardStyles.card}>
              <div style={styles.section}>
                <span style={styles.sectionLabel}>Nom complet</span>
                <span style={styles.sectionValue}>{clientProfile.nom}</span>
              </div>
              <div style={styles.section}>
                <span style={styles.sectionLabel}>Adresse e-mail</span>
                <span style={styles.sectionValue}>
                  {clientProfile.email?.trim() ? clientProfile.email : "—"}
                </span>
              </div>
            </article>
            <article style={cardStyles.card}>
              <div style={styles.section}>
                <span style={styles.sectionLabel}>Première commande</span>
                <span style={styles.sectionValue}>
                  {formatDate(clientProfile.firstOrderDate)}
                </span>
              </div>
              <div style={styles.section}>
                <span style={styles.sectionLabel}>Dernière commande</span>
                <span style={styles.sectionValue}>
                  {formatDate(clientProfile.lastOrderDate)}
                </span>
              </div>
            </article>
            <article style={cardStyles.card}>
              <div style={styles.section}>
                <span style={styles.sectionLabel}>Montant total dépensé</span>
                <span style={styles.sectionValue}>
                  {formatCurrency(clientProfile.totalDepense)}
                </span>
              </div>
              <div style={styles.section}>
                <span style={styles.sectionLabel}>Niveau de fidélité</span>
                <span style={styles.sectionValue}>
                  {getFidelityLabel(clientProfile.niveauDeFidelite)}
                </span>
              </div>
            </article>
          </div>
        </section>

        <section>
          <header style={{ ...cardStyles.header, marginBottom: "1rem" }}>
            <h2 style={cardStyles.title}>Actions rapides</h2>
          </header>
          <div style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <button
                key={action.label}
                type="button"
                style={{
                  ...styles.actionCard,
                  ...(action.disabled ? styles.actionCardDisabled : {}),
                }}
                onClick={action.onClick}
                disabled={action.disabled}
              >
                <span style={styles.actionIcon} aria-hidden="true">
                  {action.icon}
                </span>
                <div style={cardStyles.section}>
                  <span style={cardStyles.sectionLabel}>{action.label}</span>
                  <span style={styles.headerSubtitle}>
                    {action.description}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </ClientLayout>
  );
};

export default ClientDashboard;
