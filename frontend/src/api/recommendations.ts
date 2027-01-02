import apiClient from './client'
import type { ApiResponse } from '../types/api'
import type { Product } from '../types/product'

// Picks for the logged-in user; the server reads the user from the token.
export async function getRecommendations(): Promise<ApiResponse<Product[]>> {
  const response = await apiClient.get<ApiResponse<Product[]>>(
    '/api/recommendations',
  )
  return response.data
}

// "Bought together" products for one product.
export async function getRelatedProducts(
  productId: string | number,
): Promise<ApiResponse<Product[]>> {
  const response = await apiClient.get<ApiResponse<Product[]>>(
    `/api/recommendations/product/${productId}`,
  )
  return response.data
}

// Records that the logged-in user looked at a product.
export async function recordProductView(
  productId: string | number,
): Promise<void> {
  await apiClient.post('/api/activity/view', { productId })
}
