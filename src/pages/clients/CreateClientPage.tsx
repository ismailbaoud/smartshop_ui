import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import ClientForm from "../../components/clients/ClientForm";

/**
 * Create Client Page - Form for adding a new client wrapped in the admin layout
 * Provides full navigation shell consistency across admin workflows
 */
const CreateClientPage: React.FC = () => {
  return (
    <AdminLayout>
      <ClientForm mode="create" />
    </AdminLayout>
  );
};

export default CreateClientPage;
