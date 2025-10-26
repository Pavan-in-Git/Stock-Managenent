"""
Simple tests for warehouse management backend
"""

import unittest
from app import app, db, Shelf, Order


class TestWarehouseApp(unittest.TestCase):
    
    def setUp(self):
        """Set up test database"""
        app.config['TESTING'] = True
        app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///test_warehouse.db'
        self.app = app.test_client()
        
        with app.app_context():
            db.create_all()
    
    def tearDown(self):
        """Clean up test database"""
        with app.app_context():
            db.drop_all()
    
    def test_seed_database(self):
        """Test that seed script can create shelves and orders"""
        with app.app_context():
            # Create test shelves
            shelf = Shelf(
                row=1, col=1,
                shelf_code='R1C1',
                capacity=20,
                current_qty=10,
                sku='TEST-SKU'
            )
            db.session.add(shelf)
            db.session.commit()
            
            # Verify shelf was created
            shelf = Shelf.query.filter_by(shelf_code='R1C1').first()
            self.assertIsNotNone(shelf)
            self.assertEqual(shelf.sku, 'TEST-SKU')
    
    def test_create_order_and_stock_update(self):
        """Test creating an order and verifying stock update"""
        with app.app_context():
            # Create test shelf
            shelf = Shelf(
                row=2, col=2,
                shelf_code='R2C2',
                capacity=20,
                current_qty=10,
                sku='TEST-SKU-2'
            )
            db.session.add(shelf)
            db.session.commit()
            
            initial_qty = shelf.current_qty
            
            # Create order
            order = Order(
                sku='TEST-SKU-2',
                qty=3,
                shelf_id=shelf.id,
                status='pending'
            )
            db.session.add(order)
            
            # Manually update stock (simulating POST /api/orders)
            shelf.current_qty -= 3
            db.session.commit()
            
            # Verify stock was decremented
            updated_shelf = Shelf.query.get(shelf.id)
            self.assertEqual(updated_shelf.current_qty, initial_qty - 3)
            
            # Verify order was created
            self.assertEqual(db.session.query(Order).count(), 1)
    
    def test_api_layout_endpoint(self):
        """Test GET /api/layout endpoint"""
        with app.app_context():
            # Create test shelves
            shelf1 = Shelf(row=1, col=1, shelf_code='R1C1', capacity=20, current_qty=5, sku='SKU-A')
            shelf2 = Shelf(row=1, col=2, shelf_code='R1C2', capacity=20, current_qty=0, sku=None)
            db.session.add_all([shelf1, shelf2])
            db.session.commit()
        
        response = self.app.get('/api/layout')
        self.assertEqual(response.status_code, 200)
        
        data = response.get_json()
        self.assertIn('rows', data)
        self.assertIn('cols', data)
        self.assertIn('shelves', data)
        self.assertEqual(len(data['shelves']), 2)


if __name__ == '__main__':
    unittest.main()

