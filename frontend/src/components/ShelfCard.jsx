export default function ShelfCard({ 
  shelf, 
  row, 
  col, 
  pendingOrders, 
  isHovered, 
  isSelected,
  onMouseEnter, 
  onMouseLeave, 
  onClick 
}) {
  const isEmpty = !shelf || shelf.current_qty === 0
  
  const getColorClass = () => {
    if (!shelf || isEmpty) return 'bg-red-500'
    if (shelf.current_qty >= 5) return 'bg-green-500'
    if (shelf.current_qty >= 1) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const borderClass = isSelected 
    ? 'ring-4 ring-blue-500 ring-offset-2' 
    : isHovered 
    ? 'ring-2 ring-gray-400' 
    : ''

  return (
    <div
      className={`
        relative w-20 h-20 rounded-lg cursor-pointer transition-all
        flex items-center justify-center text-white text-xs font-bold
        shadow-md hover:shadow-lg
        ${getColorClass()}
        ${borderClass}
      `}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      {shelf && shelf.current_qty > 0 && (
        <div className="absolute top-1 left-1 bg-black bg-opacity-50 rounded px-1 text-[10px]">
          {shelf.current_qty}
        </div>
      )}
      
      {pendingOrders > 0 && (
        <div className="absolute top-1 right-1 bg-red-600 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
          {pendingOrders}
        </div>
      )}
      
      <div className="text-center">
        <div className="text-[10px] opacity-75">R{row}C{col}</div>
      </div>
    </div>
  )
}

