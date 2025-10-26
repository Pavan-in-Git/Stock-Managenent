"""
Warehouse Stock Management System - Flask Backend
Multi-robot friendly warehouse management with REST API
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

# Initialize Flask app
app = Flask(__name__)

# Database configuration - use environment variable in production
database_url = os.environ.get('DATABASE_URL', 'sqlite:///warehouse.db')
if database_url.startswith('postgres://'):
    database_url = database_url.replace('postgres://', 'postgresql://', 1)
app.config['SQLALCHEMY_DATABASE_URI'] = database_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Enable CORS - allow all origins in production, or configure specific origins
allowed_origins = os.environ.get('CORS_ORIGINS', '*')
if allowed_origins == '*':
    CORS(app, origins="*")
else:
    CORS(app, origins=allowed_origins.split(','))


# Initialize database
db = SQLAlchemy(app)


# ==================== Database Models ====================

class Shelf(db.Model):
    """Represents a physical shelf in the warehouse"""
    __tablename__ = 'shelves'
    
    id = db.Column(db.Integer, primary_key=True)
    row = db.Column(db.Integer, nullable=False)
    col = db.Column(db.Integer, nullable=False)
    shelf_code = db.Column(db.String(20), nullable=False, unique=True)
    capacity = db.Column(db.Integer, nullable=False, default=20)
    current_qty = db.Column(db.Integer, nullable=False, default=0)
    sku = db.Column(db.String(50), nullable=True)
    meta = db.Column(db.Text, nullable=True)  # JSON string for flexibility
    
    def to_dict(self):
        """Convert shelf to dictionary for JSON response"""
        return {
            'id': self.id,
            'row': self.row,
            'col': self.col,
            'shelf_code': self.shelf_code,
            'capacity': self.capacity,
            'current_qty': self.current_qty,
            'sku': self.sku,
            'meta': self.meta
        }


class Order(db.Model):
    """Represents a picking order"""
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    sku = db.Column(db.String(50), nullable=False)
    qty = db.Column(db.Integer, nullable=False)
    shelf_id = db.Column(db.Integer, db.ForeignKey('shelves.id'), nullable=False)
    status = db.Column(db.String(20), nullable=False, default='pending')
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    # Relationship
    shelf = db.relationship('Shelf', backref=db.backref('orders', lazy=True))
    
    def to_dict(self):
        """Convert order to dictionary for JSON response"""
        shelf_data = self.shelf.to_dict() if self.shelf else None
        return {
            'id': self.id,
            'sku': self.sku,
            'qty': self.qty,
            'shelf_id': self.shelf_id,
            'shelf': shelf_data,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }


# ==================== API Endpoints ====================

@app.route('/api/layout', methods=['GET'])
def get_layout():
    """Returns the warehouse layout with all shelves"""
    shelves = Shelf.query.order_by(Shelf.row, Shelf.col).all()
    if not shelves:
        return jsonify({'rows': 0, 'cols': 0, 'shelves': []})
    
    # Calculate grid dimensions
    max_row = max(s.row for s in shelves)
    max_col = max(s.col for s in shelves)
    
    return jsonify({
        'rows': max_row,
        'cols': max_col,
        'shelves': [s.to_dict() for s in shelves]
    })


@app.route('/api/shelves', methods=['GET'])
def get_shelves():
    """Returns list of all shelves"""
    shelves = Shelf.query.all()
    return jsonify([s.to_dict() for s in shelves])


@app.route('/api/shelves/<int:shelf_id>', methods=['GET'])
def get_shelf(shelf_id):
    """Returns details of a specific shelf"""
    shelf = Shelf.query.get_or_404(shelf_id)
    return jsonify(shelf.to_dict())


@app.route('/api/orders', methods=['GET'])
def get_orders():
    """Returns list of all orders"""
    status_filter = request.args.get('status')
    orders_query = Order.query
    
    if status_filter:
        orders_query = orders_query.filter_by(status=status_filter)
    
    orders = orders_query.order_by(Order.created_at.desc()).all()
    return jsonify([o.to_dict() for o in orders])


@app.route('/api/orders', methods=['POST'])
def create_order():
    """Create a new order and return pickup coordinates"""
    data = request.json
    
    # Validate required fields
    if not data or 'shelf_id' not in data:
        return jsonify({'error': 'shelf_id is required'}), 400
    
    # Get the shelf
    shelf = Shelf.query.get(data['shelf_id'])
    if not shelf:
        return jsonify({'error': 'Shelf not found'}), 404
    
    # Validate stock if SKU is specified
    if 'sku' in data and data['sku'] != shelf.sku:
        return jsonify({'error': f'SKU {data["sku"]} not found at this shelf'}), 400
    
    if 'qty' in data:
        qty = data['qty']
        if shelf.current_qty < qty:
            return jsonify({
                'error': f'Insufficient stock. Available: {shelf.current_qty}, Requested: {qty}'
            }), 400
        
        # Decrement stock
        shelf.current_qty -= qty
    
    # Create order
    order = Order(
        sku=data.get('sku', shelf.sku),
        qty=data.get('qty', 1),
        shelf_id=shelf.id,
        status='pending'
    )
    
    db.session.add(order)
    db.session.commit()
    
    # Return order with pickup coordinates
    return jsonify({
        'order_id': order.id,
        'status': 'pending',
        'sku': order.sku,
        'qty': order.qty,
        'shelf': {
            'id': shelf.id,
            'row': shelf.row,
            'col': shelf.col,
            'shelf_code': shelf.shelf_code
        }
    }), 201


@app.route('/api/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    """Delete/cancel an order and restore stock"""
    order = Order.query.get_or_404(order_id)
    
    # Restore stock if order is pending and was decremented
    if order.status == 'pending':
        shelf = order.shelf
        if shelf:
            shelf.current_qty += order.qty
    
    db.session.delete(order)
    db.session.commit()
    
    return jsonify({'message': 'Order deleted successfully'}), 200


@app.route('/api/next_pickup', methods=['GET'])
def get_next_pickup():
    """Returns the next pending order with pickup coordinates for robots"""
    order = Order.query.filter_by(status='pending').order_by(Order.created_at).first()
    
    if not order:
        return jsonify({'message': 'No pending orders'}), 404
    
    shelf = order.shelf
    return jsonify({
        'order_id': order.id,
        'sku': order.sku,
        'qty': order.qty,
        'shelf': {
            'id': shelf.id,
            'row': shelf.row,
            'col': shelf.col,
            'shelf_code': shelf.shelf_code
        }
    })


# ==================== Database Initialization ====================

def init_db():
    """Initialize database and create tables"""
    with app.app_context():
        db.create_all()
        print("Database initialized successfully")


if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000, host='0.0.0.0')

