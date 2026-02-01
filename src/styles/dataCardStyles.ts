import type { CSSProperties } from "react";

export type DataCardStyles = {
  grid: CSSProperties;
  card: CSSProperties;
  header: CSSProperties;
  title: CSSProperties;
  subtitle: CSSProperties;
  metaRow: CSSProperties;
  metaChip: CSSProperties;
  section: CSSProperties;
  sectionLabel: CSSProperties;
  sectionValue: CSSProperties;
  badgeRow: CSSProperties;
  actions: CSSProperties;
  divider: CSSProperties;
};

const cardShadow = "0 18px 36px rgba(16, 20, 34, 0.08)";
const cardShadowHover = "0 24px 48px rgba(16, 20, 34, 0.16)";

export const defaultDataCardStyles: DataCardStyles = {
  grid: {
    display: "grid",
    gap: "1.5rem",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  },
  card: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: "1.1rem",
    padding: "1.5rem",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    background: "var(--color-surface-0)",
    boxShadow: cardShadow,
    transition:
      "transform var(--transition-base), box-shadow var(--transition-base)",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
  },
  title: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 700,
    color: "var(--color-text-900)",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.9rem",
    color: "var(--color-text-400)",
  },
  metaRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
    fontSize: "0.85rem",
    color: "var(--color-text-300)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  metaChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.35rem",
    padding: "0.35rem 0.65rem",
    borderRadius: "999px",
    fontSize: "0.75rem",
    fontWeight: 600,
    background: "rgba(16, 20, 34, 0.05)",
    color: "var(--color-text-500)",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  sectionLabel: {
    fontSize: "0.78rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "var(--color-text-400)",
    fontWeight: 700,
  },
  sectionValue: {
    fontSize: "1.05rem",
    fontWeight: 700,
    color: "var(--color-text-900)",
  },
  badgeRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: "0.5rem",
  },
  divider: {
    height: "1px",
    width: "100%",
    background:
      "linear-gradient(90deg, transparent, rgba(16, 20, 34, 0.12), transparent)",
  },
};

export const summaryBarStyles: {
  container: CSSProperties;
  highlight: CSSProperties;
  paginationRow: CSSProperties;
} = {
  container: {
    marginTop: "1.5rem",
    padding: "1rem 1.25rem",
    borderRadius: "var(--radius-lg)",
    border: "1px solid rgba(16, 20, 34, 0.08)",
    background: "var(--color-surface-0)",
    boxShadow: "var(--shadow-sm)",
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "0.75rem",
    fontSize: "0.9rem",
    color: "var(--color-text-500)",
  },
  highlight: {
    color: "var(--color-text-900)",
    fontWeight: 700,
  },
  paginationRow: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    flexWrap: "wrap",
  },
};

export const hoverAccentStyles: CSSProperties = {
  transform: "translateY(-4px)",
  boxShadow: cardShadowHover,
};

export const compactActionsStyles: CSSProperties = {
  justifyContent: "flex-start",
  gap: "0.4rem",
};

export const getResponsiveGrid = (
  minColumnWidth: number | string = "280px",
  gap: string = "1.5rem",
): CSSProperties => ({
  display: "grid",
  gap,
  gridTemplateColumns: `repeat(auto-fit, minmax(${typeof minColumnWidth === "number" ? `${minColumnWidth}px` : minColumnWidth}, 1fr))`,
});

export const mediaQueries = {
  smallCard: "@media (max-width: 640px)",
  mediumCard: "@media (max-width: 900px)",
};

export const smallScreenAdjustments: Partial<DataCardStyles> = {
  card: {
    padding: "1.25rem",
  },
  actions: {
    justifyContent: "stretch",
  },
};

export const applySmallScreenOverrides = (
  base: CSSProperties,
  overrides: CSSProperties,
): CSSProperties[] => [base, { [mediaQueries.smallCard]: overrides }];
