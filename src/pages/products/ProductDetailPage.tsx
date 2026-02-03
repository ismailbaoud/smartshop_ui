import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import ProductDetail from "../../components/products/ProductDetail";

const ProductDetailPage: React.FC = () => {
  return (
    <AdminLayout>
      <ProductDetail />
    </AdminLayout>
  );
};

export default ProductDetailPage;
