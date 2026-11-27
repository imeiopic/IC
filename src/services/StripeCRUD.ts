export interface StripeProduct {
  id: string;
  name: string;
  description: string;
  active: boolean;
  metadata: Record<string, any>;
  price?: number;
  currency?: string;
}

export const StripeCRUD = {
  async createProduct() {
    return { success: false };
  },
  async listProducts() {
    return [] as StripeProduct[];
  },
  async updateProduct() {
    return { success: false };
  },
  async archiveProduct() {
    return { success: false };
  },
};
