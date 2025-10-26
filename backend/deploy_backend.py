"""
Production deployment helper script
Ensures database is initialized before starting the server
"""

import os
from app import app, db, init_db

def deploy():
    """Initialize database and return app for Gunicorn"""
    with app.app_context():
        # Check if database exists, if not seed it
        if not os.path.exists('warehouse.db'):
            print("Database not found. Running seed...")
            import seed
            seed.seed_database()
        else:
            print("Database found. Skipping seed.")
    
    return app

if __name__ == '__main__':
    # For local development
    init_db()
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))

