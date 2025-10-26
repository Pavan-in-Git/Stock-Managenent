import { useState, useEffect } from 'react'
import { createOrder, deleteOrder } from '../api'

export default function OrdersPanel({ orders, selectedShelf, layout, onUpdate }) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [newOrder, setNewOrder] = useState({ sku: '', qty: 1, shelf_id: null })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [debugInfo, setDebugInfo] = useState(null)

  // Update debug info when shelf selection changes
  useEffect(() => {
    if (selectedShelf) {
      setDebugInfo(selectedShelf)
    }
  }, [selectedShelf])

  // Sync new order form with selected shelf
  useEffect(() => {
    if (selectedShelf && showAddModal) {
      setNewOrder({
        sku: selectedShelf?.sku || '',
        qty: 1,
        shelf_id: selectedShelf?.id || null
      })
    }
  }, [selectedShelf, showAddModal])

  // Filter orders
  const pendingOrders = orders.filter(o => o.status === 'pending')
  const completedOrders = orders.filter(o => o.status === 'completed')

  const handleAddOrder = async () => {
    if (!newOrder.sku || !newOrder.shelf_id) {
      alert('Please enter SKU and select a shelf')
      return
    }

    setIsSubmitting(true)
    try {
      await createOrder(newOrder)
      setShowAddModal(false)
      setNewOrder({ sku: '', qty: 1, shelf_id: null })
      onUpdate()
    } catch (error) {
      alert(`Error creating order: ${error.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteOrder = async (orderId) => {
    if (!confirm('Are you sure you want to delete this order?')) return

    try {
      await deleteOrder(orderId)
      onUpdate()
    } catch (error) {
      alert(`Error deleting order: ${error.message}`)
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 text-white p-4">
        <h2 className="text-lg font-bold">Orders</h2>
        <div className="text-sm text-gray-300 mt-1">
          {pendingOrders.length} pending • {completedOrders.length} completed
        </div>
      </div>

      {/* Add Order Button */}
      <div className="p-4 border-b">
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
        >
          + Add New Order
        </button>
      </div>

      {/* Orders List */}
      <div className="flex-1 overflow-auto">
        <div className="p-4">
          <h3 className="font-semibold text-gray-700 mb-3">Pending Orders</h3>
          {pendingOrders.length === 0 ? (
            <div className="text-gray-500 text-sm">No pending orders</div>
          ) : (
            <div className="space-y-2">
              {pendingOrders.map(order => (
                <div
                  key={order.id}
                  className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{order.sku}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        Qty: {order.qty} • Shelf: {order.shelf?.shelf_code || 'N/A'}
                      </div>
                      {order.shelf && (
                        <div className="text-xs text-blue-600 mt-1">
                          Robot Pickup: Row {order.shelf.row}, Col {order.shelf.col}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {completedOrders.length > 0 && (
            <>
              <h3 className="font-semibold text-gray-700 mb-3 mt-6">Completed Orders</h3>
              <div className="space-y-2">
                {completedOrders.map(order => (
                  <div
                    key={order.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-3 opacity-75"
                  >
                    <div className="font-semibold text-sm">{order.sku}</div>
                    <div className="text-xs text-gray-600 mt-1">
                      Qty: {order.qty} • Shelf: {order.shelf?.shelf_code || 'N/A'}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Debug Info */}
      {debugInfo && (
        <div className="border-t bg-gray-50 p-4">
          <h4 className="font-semibold text-xs text-gray-700 mb-2">Debug Info (Selected Shelf)</h4>
          <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-32">
            {JSON.stringify(
              {
                row: debugInfo.row,
                col: debugInfo.col,
                shelf_code: debugInfo.shelf_code,
                id: debugInfo.id
              },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {/* Add Order Modal */}
      {showAddModal && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Create New Order</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SKU
                </label>
                <input
                  type="text"
                  value={newOrder.sku}
                  onChange={(e) => setNewOrder({ ...newOrder, sku: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Enter SKU"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  value={newOrder.qty}
                  onChange={(e) => setNewOrder({ ...newOrder, qty: parseInt(e.target.value) || 1 })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Shelf ID
                </label>
                <input
                  type="number"
                  value={newOrder.shelf_id || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, shelf_id: parseInt(e.target.value) || null })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Auto-fill if shelf selected"
                />
                {selectedShelf && (
                  <p className="text-xs text-gray-500 mt-1">
                    Selected: {selectedShelf.shelf_code} (ID: {selectedShelf.id})
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={handleAddOrder}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

