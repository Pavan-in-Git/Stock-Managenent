# Warehouse Stock Management System

A multi-robot friendly warehouse stock management system with React + Tailwind frontend and Flask + SQLite backend.

## 🎯 Features

- 🏭 **Interactive 2D Warehouse Grid** - Visualize warehouse shelves in an 8×6 grid
- 🎨 **Color-Coded Stock Levels** - Green (≥5 items), Orange (1-4 items), Red (empty)
- 📦 **Order Management** - Create, view, and delete orders
- 🤖 **Robot Integration** - API returns pickup coordinates (row, col) for robot automation
- 💡 **Hover Tooltips** - See SKU, quantity, and pending orders for each shelf
- 📊 **Real-time Updates** - Stock levels update automatically when orders are created/deleted

## 🚀 Quick Start

### Prerequisites
- Python 3.8+ installed
- Node.js 16+ and npm installed

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (Windows):
```bash
python -m venv venv
venv\Scripts\activate
```

Or on Mac/Linux:
```bash
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Seed the database with sample data:
```bash
python seed.py
```

5. Run the Flask server:
```bash
python app.py
```

The backend will be running on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be running on `http://localhost:3000`

---

## 🌐 Deployment Guide

### Local Development
Follow the Quick Start section above to run the application locally.

### Production Deployment

#### Option 1: Deploy to Heroku + Netlify (Recommended)

**Backend to Heroku:**

1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
2. Login and create app:
```bash
heroku login
cd backend
heroku create your-app-name-backend
heroku addons:create heroku-postgresql:mini
```

3. Deploy:
```bash
git push heroku main
heroku run python seed.py
```

4. Get your backend URL:
```bash
heroku info
```

**Frontend to Netlify:**

1. Update API URL in `frontend/src/config.js`:
```javascript
const API_BASE_URL = 'https://your-app-name-backend.herokuapp.com/api'
```

2. Build and deploy:
```bash
cd frontend
npm run build
```

3. Go to https://app.netlify.com and deploy the `frontend/dist` folder manually, or push to GitHub and connect your repo to Netlify for automatic deployments.

#### Option 2: Deploy to Railway + Vercel (Easier)

**Backend on Railway:**
1. Go to https://railway.app
2. Create new project → Deploy from GitHub
3. Select your backend directory
4. Add PostgreSQL database
5. Railway auto-deploys on push

**Frontend on Vercel:**
1. Go to https://vercel.com
2. Import project from GitHub
3. Set root directory to `frontend`
4. Vercel auto-deploys on push

---

## 📡 API Endpoints

### `GET /api/layout`
Returns the warehouse grid layout with all shelves.

**Response:**
```json
{
  "rows": 8,
  "cols": 6,
  "shelves": [
    {
      "id": 1,
      "row": 1,
      "col": 1,
      "shelf_code": "R1C1",
      "capacity": 20,
      "current_qty": 10,
      "sku": "SKU-001"
    }
  ]
}
```

### `GET /api/shelves`
Returns list of all shelves.

### `GET /api/shelves/<int:shelf_id>`
Returns details of a specific shelf.

### `GET /api/orders`
Returns list of all orders.

### `POST /api/orders`
Create a new order and decrement stock.

**Request Body:**
```json
{
  "sku": "SKU-001",
  "qty": 2,
  "shelf_id": 1
}
```

**Response:**
```json
{
  "order_id": 42,
  "status": "pending",
  "sku": "SKU-001",
  "qty": 2,
  "shelf": {
    "id": 1,
    "row": 1,
    "col": 1,
    "shelf_code": "R1C1"
  }
}
```

### `DELETE /api/orders/<int:order_id>`
Delete an order and restore stock.

### `GET /api/next_pickup`
Returns the next pending order for robot pickup.

**Response:**
```json
{
  "order_id": 123,
  "sku": "SKU-001",
  "qty": 2,
  "shelf": {
    "id": 45,
    "row": 3,
    "col": 5,
    "shelf_code": "R3C5"
  }
}
```

---

## 🤖 Robot Integration

The system provides coordinates in the format `{row, col}` which represent integer positions in the warehouse grid. These coordinates are intended for robot navigation and item pickup.

**Example robot workflow:**
1. Robot calls `GET /api/next_pickup` to get the next order
2. Response includes `shelf.row` and `shelf.col` as pickup coordinates
3. Robot navigates to location and completes the pick
4. Frontend/robot marks order as completed (future feature)

---

## 🗃️ Database Schema

### Shelf Table
- `id`: Primary key
- `row`: Row position (1-based)
- `col`: Column position (1-based)
- `shelf_code`: Unique identifier (e.g., "R1C1")
- `capacity`: Maximum items the shelf can hold
- `current_qty`: Current stock level
- `sku`: SKU identifier
- `meta`: Optional JSON metadata

### Order Table
- `id`: Primary key
- `sku`: SKU identifier
- `qty`: Quantity to pick
- `shelf_id`: Foreign key to Shelf
- `status`: Order status (pending/completed)
- `created_at`: Creation timestamp

---

## 🧪 Testing

Run the backend tests:
```bash
cd backend
python test_app.py
```

---

## 📁 Project Structure

```
.
├── backend/
│   ├── app.py              # Flask application with API endpoints
│   ├── seed.py             # Database seeding script
│   ├── test_app.py         # Unit tests
│   ├── requirements.txt    # Python dependencies
│   ├── Procfile           # Heroku configuration
│   └── gunicorn_config.py # Production server config
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── WarehouseGrid.jsx  # Grid visualization
│   │   │   ├── ShelfCard.jsx     # Individual shelf component
│   │   │   └── OrdersPanel.jsx    # Orders management panel
│   │   ├── App.jsx         # Main application component
│   │   ├── api.js          # API helper functions
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   └── index.html
└── README.md
```

---

## 🛠️ Tech Stack

### Backend
- Flask (Python web framework)
- SQLAlchemy (ORM)
- SQLite (Development) / PostgreSQL (Production)
- Flask-CORS (Cross-origin resource sharing)

### Frontend
- React 18 (UI library)
- Tailwind CSS (Styling)
- Vite (Build tool)

---

## 🔮 Future Enhancements

- [ ] Multiple SKUs per shelf support
- [ ] Grid size configuration in admin UI
- [ ] Simple authentication for admin operations
- [ ] Order status tracking (mark orders as completed)
- [ ] Search and filter functionality for orders
- [ ] Export warehouse data to CSV/JSON

---

## 📄 License

MIT
