import { useState } from 'react'
import ShelfCard from './ShelfCard'

export default function WarehouseGrid({ layout, orders, onShelfSelect, selectedShelf }) {
  const [hoveredShelf, setHoveredShelf] = useState(null)

  // Create a map of shelf_id to pending orders count
  const pendingOrdersByShelf = {}
  orders
    .filter(order => order.status === 'pending')
    .forEach(order => {
      if (order.shelf_id) {
        pendingOrdersByShelf[order.shelf_id] = (pendingOrdersByShelf[order.shelf_id] || 0) + 1
      }
    })

  const getShelfForPosition = (row, col) => {
    return layout.shelves.find(s => s.row === row && s.col === col)
  }

  const { rows, cols } = layout

  return (
    <div className="w-full h-full">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-700">
          Warehouse Grid ({rows} × {cols})
        </h2>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Stock ≥5</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-500 rounded"></div>
            <span>Stock 1-4</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span>Empty</span>
          </div>
        </div>
      </div>

      <div 
        className="grid gap-2 justify-center"
        style={{
          gridTemplateColumns: `repeat(${cols}, 80px)`,
          gridTemplateRows: `repeat(${rows}, 80px)`
        }}
      >
        {Array.from({ length: rows }, (_, rowIdx) => 
          Array.from({ length: cols }, (_, colIdx) => {
            const row = rowIdx + 1
            const col = colIdx + 1
            const shelf = getShelfForPosition(row, col)
            
            return (
              <ShelfCard
                key={`${row}-${col}`}
                shelf={shelf}
                row={row}
                col={col}
                pendingOrders={pendingOrdersByShelf[shelf?.id] || 0}
                isHovered={hoveredShelf?.id === shelf?.id}
                isSelected={selectedShelf?.id === shelf?.id}
                onMouseEnter={() => setHoveredShelf(shelf)}
                onMouseLeave={() => setHoveredShelf(null)}
                onClick={() => onShelfSelect(shelf)}
              />
            )
          })
        )}
      </div>

      {/* Tooltip */}
      {hoveredShelf && (
        <div 
          className="fixed bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg z-50 pointer-events-none"
          style={{
            left: '50%',
            top: 'calc(100% + 10px)',
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-semibold mb-2">{hoveredShelf.shelf_code}</div>
          <div>SKU: {hoveredShelf.sku || 'Empty'}</div>
          <div>Stock: {hoveredShelf.current_qty} / {hoveredShelf.capacity}</div>
          <div>Pending Orders: {pendingOrdersByShelf[hoveredShelf.id] || 0}</div>
        </div>
      )}
    </div>
  )
}

