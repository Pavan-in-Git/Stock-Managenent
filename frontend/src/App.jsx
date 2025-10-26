import { useState, useEffect } from 'react'
import WarehouseGrid from './components/WarehouseGrid'
import OrdersPanel from './components/OrdersPanel'
import { fetchLayout, fetchOrders } from './api'

function App() {
  const [layout, setLayout] = useState(null)
  const [orders, setOrders] = useState([])
  const [selectedShelf, setSelectedShelf] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [layoutData, ordersData] = await Promise.all([
        fetchLayout(),
        fetchOrders()
      ])
      setLayout(layoutData)
      setOrders(ordersData)
      setLoading(false)
    } catch (error) {
      console.error('Error loading data:', error)
      setLoading(false)
    }
  }

  const handleOrderUpdate = () => {
    loadData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading warehouse data...</div>
      </div>
    )
  }

  if (!layout) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl text-red-600">Error loading warehouse data</div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Main Grid Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-800">
            Warehouse Stock Management
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Multi-robot friendly warehouse visualization
          </p>
        </div>
        
        <div className="flex-1 overflow-auto p-6">
          <WarehouseGrid
            layout={layout}
            orders={orders}
            onShelfSelect={setSelectedShelf}
            selectedShelf={selectedShelf}
          />
        </div>
      </div>

      {/* Orders Panel */}
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
        <OrdersPanel
          orders={orders}
          selectedShelf={selectedShelf}
          layout={layout}
          onUpdate={handleOrderUpdate}
        />
      </div>
    </div>
  )
}

export default App

