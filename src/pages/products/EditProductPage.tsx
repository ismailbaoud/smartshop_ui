import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import ProductForm from "../../components/products/ProductForm";

const EditProductPage: React.FC = () => {
  return (
    <AdminLayout>
      <ProductForm mode="edit" />
    </AdminLayout>
  );
};

export default EditProductPage;
