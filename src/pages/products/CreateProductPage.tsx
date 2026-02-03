import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import ProductForm from "../../components/products/ProductForm";

const CreateProductPage: React.FC = () => {
  return (
    <AdminLayout>
      <ProductForm mode="create" />
    </AdminLayout>
  );
};

export default CreateProductPage;
