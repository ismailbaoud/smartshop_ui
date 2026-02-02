import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import ClientList from "../../components/clients/ClientList";

/**
 * Clients Page - Admin view for managing clients with layout shell
 */
const ClientsPage: React.FC = () => {
  return (
    <AdminLayout>
      <ClientList />
    </AdminLayout>
  );
};

export default ClientsPage;
