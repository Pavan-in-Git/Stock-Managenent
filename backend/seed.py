"""
Database seeding script for Warehouse Management System
Creates an 8x6 grid with sample SKU distribution and orders
"""

from app import app, db, Shelf, Order
import random
from datetime import datetime

def generate_shelf_code(row, col):
    """Generate shelf code like 'R1C1'"""
    return f'R{row}C{col}'


def seed_database():
    """Seed the database with sample data"""
    with app.app_context():
        # Drop all tables
        db.drop_all()
        
        # Create all tables
        db.create_all()
        
        print("Creating 8x6 warehouse grid...")
        
        # SKUs for distribution
        skus = [f'SKU-{str(i+1).zfill(3)}' for i in range(10)]
        
        # Create shelves in 8x6 grid
        shelves_created = 0
        sku_to_shelf = {}
        
        for row in range(1, 9):  # Rows 1-8
            for col in range(1, 7):  # Cols 1-6
                # Randomly assign some SKUs to shelves
                if random.random() > 0.4:  # 60% of shelves will have stock
                    sku = random.choice(skus)
                    capacity = random.randint(15, 25)
                    current_qty = random.randint(0, capacity)
                    
                    shelf = Shelf(
                        row=row,
                        col=col,
                        shelf_code=generate_shelf_code(row, col),
                        capacity=capacity,
                        current_qty=current_qty,
                        sku=sku if current_qty > 0 else None,
                        meta=f'{{"zone": "main"}}'
                    )
                    
                    db.session.add(shelf)
                    shelves_created += 1
                    
                    if current_qty > 0:
                        sku_to_shelf[sku] = shelf
                else:
                    # Empty shelf
                    capacity = random.randint(15, 25)
                    shelf = Shelf(
                        row=row,
                        col=col,
                        shelf_code=generate_shelf_code(row, col),
                        capacity=capacity,
                        current_qty=0,
                        sku=None,
                        meta=f'{{"zone": "main"}}'
                    )
                    
                    db.session.add(shelf)
                    shelves_created += 1
        
        db.session.commit()
        print(f"Created {shelves_created} shelves")
        
        # Create sample orders
        print("Creating sample orders...")
        orders = []
        
        for i in range(5):
            # Pick a random SKU that has stock
            available_skus = list(sku_to_shelf.keys())
            if available_skus:
                sku = random.choice(available_skus)
                shelf = sku_to_shelf[sku]
                
                # Create order with qty not exceeding stock
                qty = random.randint(1, min(3, shelf.current_qty))
                
                order = Order(
                    sku=sku,
                    qty=qty,
                    shelf_id=shelf.id,
                    status='pending',
                    created_at=datetime.utcnow()
                )
                
                db.session.add(order)
                orders.append(order)
                
                # Decrement shelf stock
                shelf.current_qty -= qty
        
        db.session.commit()
        print(f"Created {len(orders)} sample orders")
        
        # Summary
        print("\n=== Seeding Summary ===")
        print(f"Shelves with stock: {db.session.query(Shelf).filter(Shelf.current_qty > 0).count()}")
        print(f"Empty shelves: {db.session.query(Shelf).filter(Shelf.current_qty == 0).count()}")
        print(f"Total orders: {db.session.query(Order).count()}")
        print(f"Pending orders: {db.session.query(Order).filter_by(status='pending').count()}")
        print("\nDatabase seeded successfully!")


if __name__ == '__main__':
    seed_database()

