export type ProductStatus =
  | 'IN_STOCK'
  | 'ASSIGNED_TO_CUSTOMER'
  | 'IN_CONFIGURATION'
  | 'READY_FOR_DELIVERY'
  | 'DELIVERED';

export interface Product {
  id: string;
  name: string;
  sku: string;
  macAddress: string;
  imei: string;
  customerId: string;
  status: ProductStatus;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  productId: string;
  fromStatus: ProductStatus;
  toStatus: ProductStatus;
  changedBy: 'user' | 'admin';
  changedAt: string;
}

export interface ApiError extends Error {
  details?: string[];
}

export interface BulkActionResult {
  id: string;
  success: boolean;
  message?: string;
  error?: string;
  details?: string[];
  product?: Product;
}

export interface BulkActionResponse {
  results: BulkActionResult[];
}

export type ProductFormData = {
  name: string;
  sku: string;
  macAddress: string;
  imei: string;
  customerId: string;
  status: ProductStatus;
  imageUrl: string;
};