import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  createClient,
  updateClient,
  fetchClientById,
  clearSelectedClient,
  clearMessages,
} from '../../store/slices/clientSlice';
import { ClientFormData } from '../../types/client';
import './ClientForm.css';

interface ClientFormProps {
  mode: 'create' | 'edit';
}

const ClientForm: React.FC<ClientFormProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { selectedClient, loading, error, successMessage } = useAppSelector(
    (state) => state.clients
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ClientFormData>();

  useEffect(() => {
    if (mode === 'edit' && id) {
      dispatch(fetchClientById(parseInt(id)));
    }

    return () => {
      dispatch(clearSelectedClient());
      dispatch(clearMessages());
    };
  }, [mode, id, dispatch]);

  useEffect(() => {
    if (mode === 'edit' && selectedClient) {
      setValue('nom', selectedClient.nom);
      setValue('email', selectedClient.email);
    }
  }, [selectedClient, mode, setValue]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        navigate('/clients');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, navigate]);

  const onSubmit = async (data: ClientFormData) => {
    try {
      if (mode === 'create') {
        await dispatch(createClient(data)).unwrap();
      } else if (mode === 'edit' && id) {
        await dispatch(updateClient({ id: parseInt(id), data })).unwrap();
      }
    } catch (err) {
      // Error is handled by Redux
      console.error('Form submission error:', err);
    }
  };

  const handleCancel = () => {
    navigate('/clients');
  };

  const handleReset = () => {
    if (mode === 'create') {
      reset();
    } else if (selectedClient) {
      setValue('nom', selectedClient.nom);
      setValue('email', selectedClient.email);
      setValue('password', '');
    }
  };

  if (mode === 'edit' && loading && !selectedClient) {
    return (
      <div className="client-form-container">
        <div className="loading">Loading client data...</div>
      </div>
    );
  }

  return (
    <div className="client-form-container">
      <div className="client-form-header">
        <h1>{mode === 'create' ? 'Create New Client' : 'Edit Client'}</h1>
        <button className="btn btn-secondary" onClick={handleCancel}>
          ← Back to List
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && (
        <div className="alert alert-success">
          {successMessage} - Redirecting...
        </div>
      )}

      <div className="form-card">
        <form onSubmit={handleSubmit(onSubmit)} className="client-form">
          {/* Name Field */}
          <div className="form-group">
            <label htmlFor="nom">
              Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nom"
              className={errors.nom ? 'input-error' : ''}
              {...register('nom', {
                required: 'Name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters',
                },
                maxLength: {
                  value: 100,
                  message: 'Name must not exceed 100 characters',
                },
                pattern: {
                  value: /^[a-zA-Z\s\-']+$/,
                  message: 'Name can only contain letters, spaces, hyphens, and apostrophes',
                },
              })}
              placeholder="Enter client name"
            />
            {errors.nom && (
              <span className="error-message">{errors.nom.message}</span>
            )}
          </div>

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              className={errors.email ? 'input-error' : ''}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
              placeholder="Enter email address"
            />
            {errors.email && (
              <span className="error-message">{errors.email.message}</span>
            )}
            <small className="field-hint">
              This email will be used for client communications
            </small>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">
              Password {mode === 'create' && <span className="required">*</span>}
            </label>
            <input
              type="password"
              id="password"
              className={errors.password ? 'input-error' : ''}
              {...register('password', {
                required: mode === 'create' ? 'Password is required' : false,
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
              placeholder={
                mode === 'create'
                  ? 'Enter password'
                  : 'Leave blank to keep current password'
              }
            />
            {errors.password && (
              <span className="error-message">{errors.password.message}</span>
            )}
            {mode === 'edit' && (
              <small className="field-hint">
                Leave blank to keep the current password
              </small>
            )}
          </div>

          {/* Client Info Display (Edit Mode Only) */}
          {mode === 'edit' && selectedClient && (
            <div className="client-info-section">
              <h3>Client Statistics</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Client ID:</span>
                  <span className="info-value">{selectedClient.id}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Loyalty Level:</span>
                  <span className="info-value badge">
                    {selectedClient.niveauDeFidelite}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Total Orders:</span>
                  <span className="info-value">
                    {selectedClient.totalCommandes}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Total Spent:</span>
                  <span className="info-value">
                    {new Intl.NumberFormat('fr-FR', {
                      style: 'currency',
                      currency: 'EUR',
                    }).format(selectedClient.totalDepense)}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">First Order:</span>
                  <span className="info-value">
                    {selectedClient.firstOrderDate
                      ? new Date(selectedClient.firstOrderDate).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Order:</span>
                  <span className="info-value">
                    {selectedClient.lastOrderDate
                      ? new Date(selectedClient.lastOrderDate).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
              disabled={loading}
            >
              Reset
            </button>
            <button
              type="button"
              className="btn btn-light"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading
                ? 'Saving...'
                : mode === 'create'
                ? 'Create Client'
                : 'Update Client'}
            </button>
          </div>
        </form>
      </div>

      {/* Help Section */}
      <div className="help-section">
        <h3>Help & Guidelines</h3>
        <ul>
          <li>All fields marked with <span className="required">*</span> are required</li>
          <li>Name should contain only letters, spaces, hyphens, and apostrophes</li>
          <li>Email must be a valid email address format</li>
          <li>Password must be at least 6 characters long</li>
          {mode === 'edit' && (
            <li>Leave password field blank to keep the existing password</li>
          )}
          <li>Client loyalty level and statistics are calculated automatically based on orders</li>
        </ul>
      </div>
    </div>
  );
};

export default ClientForm;
