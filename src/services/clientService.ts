import api from "./api";
import { ClientRequest, ClientResponse } from "../types/client";

/**
 * Client API Service
 * Handles all client-related API operations
 */
class ClientService {
  private readonly BASE_PATH = "/api/clients";

  /**
   * Get all clients (Admin only)
   */
  async getAllClients(): Promise<ClientResponse[]> {
    const response = await api.get<ClientResponse[]>(this.BASE_PATH);
    return response.data;
  }

  /**
   * Get client by ID (Admin only)
   */
  async getClientById(id: number): Promise<ClientResponse> {
    const response = await api.get<ClientResponse>(`${this.BASE_PATH}/${id}`);
    return response.data;
  }

  /**
   * Create a new client (Admin only)
   */
  async createClient(clientData: ClientRequest): Promise<ClientResponse> {
    const response = await api.post<ClientResponse>(this.BASE_PATH, clientData);
    return response.data;
  }

  /**
   * Update an existing client (Admin only)
   */
  async updateClient(
    id: number,
    clientData: ClientRequest,
  ): Promise<ClientResponse> {
    const response = await api.put<ClientResponse>(
      `${this.BASE_PATH}/${id}`,
      clientData,
    );
    return response.data;
  }

  /**
   * Delete a client (Admin only)
   * Note: This endpoint might not exist in backend yet
   */
  async deleteClient(id: number): Promise<void> {
    await api.delete(`${this.BASE_PATH}/${id}`);
  }
}

const clientServiceInstance = new ClientService();
export default clientServiceInstance;
