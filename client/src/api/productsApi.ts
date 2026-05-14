import type {
  ApiError,
  AuditLog,
  BulkActionResponse,
  Product,
  ProductFormData,
  ProductStatus,
} from '../types/product';

const API_BASE_URL = 'http://localhost:4000/api';

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed') as ApiError;
    error.details = data.details || [];
    throw error;
  }

  return data as T;
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/products`);
  return handleResponse<Product[]>(response);
}

export async function getProductById(id: string): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id}`);
  return handleResponse<Product>(response);
}

export async function createProduct(productData: ProductFormData): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(productData),
  });

  return handleResponse<Product>(response);
}

export async function updateProduct(
  id: string,
  productData: ProductFormData
): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(productData),
  });

  return handleResponse<Product>(response);
}

export async function deleteProduct(id: string): Promise<{ id: string; deleted: boolean }> {
  const response = await fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'DELETE',
  });

  return handleResponse<{ id: string; deleted: boolean }>(response);
}

export async function changeProductStatus(
  id: string,
  status: ProductStatus,
  isAdmin = false
): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-admin': isAdmin ? 'true' : 'false',
    },
    body: JSON.stringify({ status }),
  });

  return handleResponse<Product>(response);
}

export async function bulkChangeProductStatus(
  ids: string[],
  status: ProductStatus,
  isAdmin = false
): Promise<BulkActionResponse> {
  const response = await fetch(`${API_BASE_URL}/products/bulk-status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin': isAdmin ? 'true' : 'false',
    },
    body: JSON.stringify({ ids, status }),
  });

  return handleResponse<BulkActionResponse>(response);
}

export async function bulkDeleteProducts(ids: string[]): Promise<BulkActionResponse> {
  const response = await fetch(`${API_BASE_URL}/products/bulk-delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  return handleResponse<BulkActionResponse>(response);
}

export async function getProductAuditLog(id: string): Promise<AuditLog[]> {
  const response = await fetch(`${API_BASE_URL}/products/${id}/audit-log`);
  return handleResponse<AuditLog[]>(response);
}