import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchClients,
  deleteClient,
  clearMessages,
} from "../../store/slices/clientSlice";
import {
  ClientResponse,
  NiveauFidelite,
  ClientFilters,
} from "../../types/client";
import "./ClientList.css";

const ClientList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { clients, loading, error, successMessage } = useAppSelector(
    (state) => state.clients,
  );

  // Filters state
  const [filters, setFilters] = useState<ClientFilters>({
    searchTerm: "",
    niveauFidelite: "",
    minTotalDepense: undefined,
    maxTotalDepense: undefined,
    minTotalCommandes: undefined,
    maxTotalCommandes: undefined,
  });

  // Sorting state
  const [sortBy, setSortBy] = useState<keyof ClientResponse>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    dispatch(fetchClients());
  }, [dispatch]);

  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearMessages());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage, dispatch]);

  // Filter and sort clients
  const filteredAndSortedClients = useMemo(() => {
    let result = [...clients];

    // Apply filters
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      result = result.filter(
        (client) =>
          client.nom.toLowerCase().includes(searchLower) ||
          client.email.toLowerCase().includes(searchLower),
      );
    }

    if (filters.niveauFidelite) {
      result = result.filter(
        (client) => client.niveauDeFidelite === filters.niveauFidelite,
      );
    }

    if (filters.minTotalDepense !== undefined) {
      result = result.filter(
        (client) => client.totalDepense >= filters.minTotalDepense!,
      );
    }

    if (filters.maxTotalDepense !== undefined) {
      result = result.filter(
        (client) => client.totalDepense <= filters.maxTotalDepense!,
      );
    }

    if (filters.minTotalCommandes !== undefined) {
      result = result.filter(
        (client) => client.totalCommandes >= filters.minTotalCommandes!,
      );
    }

    if (filters.maxTotalCommandes !== undefined) {
      result = result.filter(
        (client) => client.totalCommandes <= filters.maxTotalCommandes!,
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return result;
  }, [clients, filters, sortBy, sortOrder]);

  const handleSort = (field: keyof ClientResponse) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleDelete = async (id: number, nom: string) => {
    if (window.confirm(`Are you sure you want to delete client "${nom}"?`)) {
      await dispatch(deleteClient(id));
      dispatch(fetchClients());
    }
  };

  const handleFilterChange = (field: keyof ClientFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const resetFilters = () => {
    setFilters({
      searchTerm: "",
      niveauFidelite: "",
      minTotalDepense: undefined,
      maxTotalDepense: undefined,
      minTotalCommandes: undefined,
      maxTotalCommandes: undefined,
    });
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
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  if (loading && clients.length === 0) {
    return (
      <div className="client-list-page">
        <div className="loading-surface">
          <div className="spinner-large" />
          <p className="subtitle">Loading clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="client-list-page">
      <header className="client-list-header">
        <div>
          <h1>Client Management</h1>
          <p className="subtitle">
            Manage distribution accounts, loyalty tiers, and key revenue
            signals.
          </p>
        </div>
        <div className="client-list-actions">
          <button
            className="btn btn--primary"
            onClick={() => navigate("/clients/new")}
            type="button"
          >
            <span className="material-symbols-outlined">person_add</span>
            New Client
          </button>
        </div>
      </header>

      {error && <div className="alert alert--error">{error}</div>}
      {successMessage && (
        <div className="alert alert--success">{successMessage}</div>
      )}

      <section className="filters-card">
        <div className="filters-card__header">
          <h2>Filters</h2>
        </div>
        <div className="filters-grid">
          <div className="filter-field">
            <label htmlFor="searchTerm">Search (Name/Email)</label>
            <input
              type="text"
              id="searchTerm"
              placeholder="Search by name or email..."
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange("searchTerm", e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="niveauFidelite">Loyalty Level</label>
            <select
              id="niveauFidelite"
              value={filters.niveauFidelite}
              onChange={(e) =>
                handleFilterChange("niveauFidelite", e.target.value)
              }
            >
              <option value="">All Levels</option>
              <option value={NiveauFidelite.BASIC}>Basic</option>
              <option value={NiveauFidelite.SILVER}>Silver</option>
              <option value={NiveauFidelite.GOLD}>Gold</option>
              <option value={NiveauFidelite.PLATINIUM}>Platinum</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="minTotalDepense">Min Total Spent</label>
            <input
              type="number"
              id="minTotalDepense"
              placeholder="0.00"
              value={filters.minTotalDepense || ""}
              onChange={(e) =>
                handleFilterChange(
                  "minTotalDepense",
                  e.target.value ? parseFloat(e.target.value) : undefined,
                )
              }
            />
          </div>

          <div className="filter-field">
            <label htmlFor="maxTotalDepense">Max Total Spent</label>
            <input
              type="number"
              id="maxTotalDepense"
              placeholder="10000.00"
              value={filters.maxTotalDepense || ""}
              onChange={(e) =>
                handleFilterChange(
                  "maxTotalDepense",
                  e.target.value ? parseFloat(e.target.value) : undefined,
                )
              }
            />
          </div>

          <div className="filter-field">
            <label htmlFor="minTotalCommandes">Min Orders</label>
            <input
              type="number"
              id="minTotalCommandes"
              placeholder="0"
              value={filters.minTotalCommandes || ""}
              onChange={(e) =>
                handleFilterChange(
                  "minTotalCommandes",
                  e.target.value ? parseInt(e.target.value, 10) : undefined,
                )
              }
            />
          </div>

          <div className="filter-field">
            <label htmlFor="maxTotalCommandes">Max Orders</label>
            <input
              type="number"
              id="maxTotalCommandes"
              placeholder="100"
              value={filters.maxTotalCommandes || ""}
              onChange={(e) =>
                handleFilterChange(
                  "maxTotalCommandes",
                  e.target.value ? parseInt(e.target.value, 10) : undefined,
                )
              }
            />
          </div>
        </div>
        <div className="filters-footer">
          <button
            className="btn btn--ghost btn-compact"
            onClick={resetFilters}
            type="button"
          >
            Reset Filters
          </button>
        </div>
      </section>

      <section className="stats-panel">
        <article className="stat-card">
          <span className="stat-card__label">Total Clients</span>
          <span className="stat-card__value">
            {filteredAndSortedClients.length}
          </span>
          <span className="stat-card__hint">Active accounts</span>
        </article>
        <article className="stat-card">
          <span className="stat-card__label">Total Revenue</span>
          <span className="stat-card__value">
            {formatCurrency(
              filteredAndSortedClients.reduce(
                (sum, client) => sum + client.totalDepense,
                0,
              ),
            )}
          </span>
          <span className="stat-card__hint">Across filtered clients</span>
        </article>
        <article className="stat-card">
          <span className="stat-card__label">Total Orders</span>
          <span className="stat-card__value">
            {filteredAndSortedClients.reduce(
              (sum, client) => sum + client.totalCommandes,
              0,
            )}
          </span>
          <span className="stat-card__hint">Lifetime orders</span>
        </article>
      </section>

      <div className="table-surface">
        <div className="table-wrapper">
          <table className="clients-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("id")}>
                  ID {sortBy === "id" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("nom")}>
                  Name {sortBy === "nom" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("email")}>
                  Email{" "}
                  {sortBy === "email" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("niveauDeFidelite")}>
                  Loyalty Level{" "}
                  {sortBy === "niveauDeFidelite" &&
                    (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("totalCommandes")}>
                  Total Orders{" "}
                  {sortBy === "totalCommandes" &&
                    (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("totalDepense")}>
                  Total Spent{" "}
                  {sortBy === "totalDepense" &&
                    (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("firstOrderDate")}>
                  First Order{" "}
                  {sortBy === "firstOrderDate" &&
                    (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th onClick={() => handleSort("lastOrderDate")}>
                  Last Order{" "}
                  {sortBy === "lastOrderDate" &&
                    (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedClients.length === 0 ? (
                <tr>
                  <td colSpan={9} className="table-empty-state">
                    No clients found
                  </td>
                </tr>
              ) : (
                filteredAndSortedClients.map((client) => (
                  <tr key={client.id}>
                    <td>{client.id}</td>
                    <td>{client.nom}</td>
                    <td>{client.email}</td>
                    <td>
                      <span
                        className={`badge ${getFideliteBadgeClass(
                          client.niveauDeFidelite,
                        )}`}
                      >
                        {client.niveauDeFidelite}
                      </span>
                    </td>
                    <td>{client.totalCommandes}</td>
                    <td>{formatCurrency(client.totalDepense)}</td>
                    <td>{formatDate(client.firstOrderDate)}</td>
                    <td>{formatDate(client.lastOrderDate)}</td>
                    <td className="actions">
                      <button
                        className="btn-compact"
                        type="button"
                        onClick={() => navigate(`/clients/${client.id}`)}
                        title="View Details"
                      >
                        View
                      </button>
                      <button
                        className="btn-compact"
                        type="button"
                        onClick={() => navigate(`/clients/${client.id}/edit`)}
                        title="Edit Client"
                      >
                        Edit
                      </button>
                      <button
                        className="btn-compact btn-compact--danger"
                        type="button"
                        onClick={() => handleDelete(client.id, client.nom)}
                        title="Delete Client"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientList;
