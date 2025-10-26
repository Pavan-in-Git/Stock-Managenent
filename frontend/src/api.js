/**
 * API helper functions for warehouse management
 */

import { API_BASE_URL } from './config'

/**
 * Fetch warehouse layout with shelves
 */
export const fetchLayout = async () => {
  const response = await fetch(`${API_BASE_URL}/layout`)
  if (!response.ok) {
    throw new Error('Failed to fetch layout')
  }
  return response.json()
}

/**
 * Fetch all orders
 */
export const fetchOrders = async () => {
  const response = await fetch(`${API_BASE_URL}/orders`)
  if (!response.ok) {
    throw new Error('Failed to fetch orders')
  }
  return response.json()
}

/**
 * Create a new order
 */
export const createOrder = async (orderData) => {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderData),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to create order')
  }
  
  return response.json()
}

/**
 * Delete an order
 */
export const deleteOrder = async (orderId) => {
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
    method: 'DELETE',
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to delete order')
  }
  
  return response.json()
}

/**
 * Get next pickup for robot
 */
export const getNextPickup = async () => {
  const response = await fetch(`${API_BASE_URL}/next_pickup`)
  if (!response.ok) {
    throw new Error('No pending orders')
  }
  return response.json()
}

