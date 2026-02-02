import React from 'react';
import ClientForm from '../../components/clients/ClientForm';

/**
 * Edit Client Page - Form for updating an existing client
 * Admin-only page for editing client information
 */
const EditClientPage: React.FC = () => {
  return <ClientForm mode="edit" />;
};

export default EditClientPage;
