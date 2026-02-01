// LoyaltyBadge Component - Displays client loyalty level with visual styling

import React from 'react';
import { NiveauFidelite } from '../../types/enums';
import './LoyaltyBadge.css';

interface LoyaltyBadgeProps {
  niveau: NiveauFidelite;
  showDescription?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const LoyaltyBadge: React.FC<LoyaltyBadgeProps> = ({
  niveau,
  showDescription = false,
  size = 'medium',
}) => {
  const getLoyaltyDetails = (niveau: NiveauFidelite) => {
    switch (niveau) {
      case NiveauFidelite.BASIC:
        return {
          label: 'Basic',
          icon: '🥉',
          color: '#6c757d',
          description: 'Nouveau client',
          benefits: 'Aucune réduction',
        };
      case NiveauFidelite.SILVER:
        return {
          label: 'Silver',
          icon: '🥈',
          color: '#c0c0c0',
          description: '3+ commandes ou 1000+ MAD',
          benefits: '5% de réduction sur commandes ≥ 500 MAD',
        };
      case NiveauFidelite.GOLD:
        return {
          label: 'Gold',
          icon: '🥇',
          color: '#ffd700',
          description: '10+ commandes ou 5000+ MAD',
          benefits: '10% de réduction sur commandes ≥ 800 MAD',
        };
      case NiveauFidelite.PLATINIUM:
        return {
          label: 'Platinum',
          icon: '💎',
          color: '#e5e4e2',
          description: '20+ commandes ou 15000+ MAD',
          benefits: '15% de réduction sur commandes ≥ 1200 MAD',
        };
      default:
        return {
          label: 'Unknown',
          icon: '❓',
          color: '#6c757d',
          description: '',
          benefits: '',
        };
    }
  };

  const details = getLoyaltyDetails(niveau);

  return (
    <div className={`loyalty-badge loyalty-badge-${size}`}>
      <div
        className="loyalty-badge-content"
        style={{ borderColor: details.color }}
      >
        <span className="loyalty-icon" role="img" aria-label={details.label}>
          {details.icon}
        </span>
        <span
          className="loyalty-label"
          style={{ color: details.color }}
        >
          {details.label}
        </span>
      </div>

      {showDescription && (
        <div className="loyalty-details">
          <p className="loyalty-description">{details.description}</p>
          <p className="loyalty-benefits">
            <strong>Avantages:</strong> {details.benefits}
          </p>
        </div>
      )}
    </div>
  );
};

export default LoyaltyBadge;
