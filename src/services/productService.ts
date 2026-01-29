import api from "./api";
import { ProductRequest, ProductResponse } from "../types/product";

/**
 * Product API Service
 * Handles all product-related API operations
 */
class ProductService {
  private readonly BASE_PATH = "/api/products";

  /**
   * Get all products
   * Available to all authenticated users
   */
  async getAllProducts(): Promise<ProductResponse[]> {
    const response = await api.get<ProductResponse[]>(this.BASE_PATH);
    return response.data;
  }

  /**
   * Get product by ID
   * Admin only
   */
  async getProductById(id: number): Promise<ProductResponse> {
    const response = await api.get<ProductResponse>(`${this.BASE_PATH}/${id}`);
    return response.data;
  }

  /**
   * Create a new product
   * Admin only
   */
  async createProduct(productData: ProductRequest): Promise<ProductResponse> {
    const response = await api.post<ProductResponse>(
      this.BASE_PATH,
      productData,
    );
    return response.data;
  }

  /**
   * Update an existing product
   * Admin only
   */
  async updateProduct(
    id: number,
    productData: ProductRequest,
  ): Promise<ProductResponse> {
    const response = await api.put<ProductResponse>(
      `${this.BASE_PATH}/${id}`,
      productData,
    );
    return response.data;
  }

  /**
   * Delete a product
   * Admin only
   */
  async deleteProduct(id: number): Promise<void> {
    await api.delete(`${this.BASE_PATH}/${id}`);
  }
}

const productServiceInstance = new ProductService();
export default productServiceInstance;
