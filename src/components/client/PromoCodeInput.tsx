// PromoCodeInput Component - Input field for applying promo codes with validation

import React, { useState } from 'react';
import promoService from '../../services/promoService';
import { PromoResponse } from '../../types/promo';
import './PromoCodeInput.css';

interface PromoCodeInputProps {
  onPromoApplied: (promo: PromoResponse | null) => void;
  disabled?: boolean;
}

const PromoCodeInput: React.FC<PromoCodeInputProps> = ({
  onPromoApplied,
  disabled = false,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<PromoResponse | null>(null);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setError('Veuillez entrer un code promo');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Validate the promo code
      const isValid = await promoService.validatePromoCode(promoCode.trim());

      if (!isValid) {
        setError('Code promo invalide ou expiré');
        setAppliedPromo(null);
        onPromoApplied(null);
        return;
      }

      // Get promo details
      const promo = await promoService.getPromoByCode(promoCode.trim());

      // Check if promo is valid for use
      const validation = promoService.isPromoCodeValid(promo);
      if (!validation.valid) {
        setError(validation.message || 'Code promo invalide');
        setAppliedPromo(null);
        onPromoApplied(null);
        return;
      }

      // Apply the promo
      setAppliedPromo(promo);
      setSuccess(`Code promo appliqué ! Réduction de ${promo.discountPercent}%`);
      onPromoApplied(promo);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la validation du code promo');
      setAppliedPromo(null);
      onPromoApplied(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setAppliedPromo(null);
    setSuccess(null);
    setError(null);
    onPromoApplied(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleApplyPromo();
    }
  };

  return (
    <div className="promo-code-input">
      <label className="promo-code-label">Code Promo (optionnel)</label>

      <div className="promo-code-field">
        <input
          type="text"
          className={`promo-input ${error ? 'promo-input-error' : ''} ${success ? 'promo-input-success' : ''}`}
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
          onKeyPress={handleKeyPress}
          placeholder="Entrez votre code promo"
          disabled={disabled || loading || !!appliedPromo}
          maxLength={20}
        />

        {!appliedPromo ? (
          <button
            type="button"
            className="promo-apply-btn"
            onClick={handleApplyPromo}
            disabled={disabled || loading || !promoCode.trim()}
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              'Appliquer'
            )}
          </button>
        ) : (
          <button
            type="button"
            className="promo-remove-btn"
            onClick={handleRemovePromo}
            disabled={disabled}
          >
            ✕ Retirer
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="promo-message promo-error">
          <span className="promo-icon">⚠️</span>
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && appliedPromo && (
        <div className="promo-message promo-success">
          <span className="promo-icon">✅</span>
          <div className="promo-success-details">
            <div>{success}</div>
            <div className="promo-code-display">
              Code: <strong>{appliedPromo.code}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Promo Info */}
      {appliedPromo && (
        <div className="promo-info">
          <div className="promo-info-item">
            <span className="promo-info-label">Réduction:</span>
            <span className="promo-info-value">
              {appliedPromo.discountPercent}%
            </span>
          </div>
          {appliedPromo.usageLimit > 0 && (
            <div className="promo-info-item">
              <span className="promo-info-label">Utilisation:</span>
              <span className="promo-info-value">
                {appliedPromo.usageCount} / {appliedPromo.usageLimit}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PromoCodeInput;
