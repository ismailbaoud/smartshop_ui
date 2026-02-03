import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ClientResponse, NiveauFidelite } from "../../types/client";
import LoyaltyBadge from "../../components/client/LoyaltyBadge";
import ClientLayout from "../../components/layout/ClientLayout";
import "../../styles/AdminDataPage.css";
import { defaultDataCardStyles } from "../../styles/dataCardStyles";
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
  title: {
    margin: 0,
    fontSize: "clamp(2rem, 3vw, 2.4rem)",
    fontWeight: 800,
    color: "var(--color-text-900)",
  },
  subtitle: {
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
  infoGrid: {
    display: "grid",
    gap: "1.25rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  },
  section: cardStyles.section,
  sectionLabel: cardStyles.sectionLabel,
  sectionValue: cardStyles.sectionValue,
  badgeRow: cardStyles.badgeRow,
  metaRow: cardStyles.metaRow,
  metaChip: cardStyles.metaChip,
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
  emptyState: {
    display: "grid",
    placeItems: "center",
    gap: "0.75rem",
    padding: "2.5rem",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    background: "var(--color-surface-0)",
    boxShadow: "var(--shadow-sm)",
    color: "var(--color-text-300)",
    textAlign: "center",
  },
};

const formatDate = (value: string | null | undefined): string => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("fr-MA", {
    style: "currency",
    currency: "MAD",
  }).format(amount);

const ClientProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const profile = useMemo<ClientResponse>(() => {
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

  const progress = useMemo(() => {
    const ordersTarget = 20;
    const spendTarget = 15000;

    return {
      ordersPct: Math.min((profile.totalCommandes / ordersTarget) * 100, 100),
      spendPct: Math.min((profile.totalDepense / spendTarget) * 100, 100),
      ordersTarget,
      spendTarget,
    };
  }, [profile.totalCommandes, profile.totalDepense]);

  const stats = useMemo(
    () => [
      {
        label: "Commandes passées",
        value: `${profile.totalCommandes}`,
        hint: `Objectif ${progress.ordersTarget}`,
      },
      {
        label: "Total dépensé",
        value: formatCurrency(profile.totalDepense),
        hint: `Objectif ${formatCurrency(progress.spendTarget)}`,
      },
      {
        label: "Niveau fidélité",
        value: getFidelityLabel(profile.niveauDeFidelite),
        hint: "Basé sur l'activité cumulée",
      },
    ],
    [
      profile.totalCommandes,
      profile.totalDepense,
      profile.niveauDeFidelite,
      progress.ordersTarget,
      progress.spendTarget,
    ],
  );

  return (
    <ClientLayout>
      <div className="admin-data-page" style={styles.root}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Mon profil</h1>
            <p style={styles.subtitle}>
              Consultez vos informations personnelles et votre progression dans
              le programme de fidélité SmartShop.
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

        {!hasLinkedProfile && (
          <div className="data-alert data-alert--info" style={styles.alertRow}>
            <span aria-hidden="true">ℹ️</span>
            <span>
              Votre profil client n&apos;est pas encore lié. Contactez un
              administrateur pour finaliser votre inscription.
            </span>
          </div>
        )}

        <section style={styles.infoGrid}>
          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Informations personnelles</h2>
              <div style={styles.badgeRow}>
                <LoyaltyBadge niveau={profile.niveauDeFidelite} size="medium" />
              </div>
            </header>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Nom complet</span>
              <span style={styles.sectionValue}>{profile.nom}</span>
            </div>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Adresse e-mail</span>
              <span style={styles.sectionValue}>
                {profile.email?.trim() ? profile.email : "—"}
              </span>
            </div>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Première commande</span>
              <span style={styles.sectionValue}>
                {formatDate(profile.firstOrderDate)}
              </span>
            </div>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Dernière commande</span>
              <span style={styles.sectionValue}>
                {formatDate(profile.lastOrderDate)}
              </span>
            </div>
          </article>

          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Statistiques principales</h2>
            </header>
            {stats.map((stat) => (
              <div key={stat.label} style={styles.section}>
                <span style={styles.sectionLabel}>{stat.label}</span>
                <span style={styles.sectionValue}>{stat.value}</span>
                <span style={styles.subtitle}>{stat.hint}</span>
              </div>
            ))}
          </article>

          <article style={cardStyles.card}>
            <header style={cardStyles.header}>
              <h2 style={cardStyles.title}>Progression fidélité</h2>
              <div style={styles.metaRow}>
                <span style={styles.metaChip}>
                  Objectif commandes : {progress.ordersTarget}
                </span>
                <span style={styles.metaChip}>
                  Objectif dépenses : {formatCurrency(progress.spendTarget)}
                </span>
              </div>
            </header>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Commandes effectuées</span>
              <span style={styles.sectionValue}>
                {profile.totalCommandes} / {progress.ordersTarget}
              </span>
              <div style={styles.progressBar}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${progress.ordersPct}%`,
                  }}
                />
              </div>
            </div>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Montant dépensé</span>
              <span style={styles.sectionValue}>
                {formatCurrency(profile.totalDepense)} /{" "}
                {formatCurrency(progress.spendTarget)}
              </span>
              <div style={styles.progressBar}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${progress.spendPct}%`,
                  }}
                />
              </div>
            </div>

            <div style={styles.section}>
              <span style={styles.sectionLabel}>Conseils</span>
              <span style={styles.subtitle}>
                Effectuez des commandes régulières pour débloquer des avantages
                supplémentaires et augmenter votre niveau de fidélité.
              </span>
            </div>
          </article>
        </section>

        {!hasLinkedProfile && (
          <div style={styles.emptyState}>
            <span aria-hidden="true" style={{ fontSize: "2.2rem" }}>
              📝
            </span>
            <p>Complétez votre profil auprès de votre conseiller SmartShop.</p>
          </div>
        )}
      </div>
    </ClientLayout>
  );
};

export default ClientProfile;
