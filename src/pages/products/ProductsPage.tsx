import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import ProductList from "../../components/products/ProductList";

const ProductsPage: React.FC = () => {
  return (
    <AdminLayout>
      <ProductList />
    </AdminLayout>
  );
};

export default ProductsPage;
