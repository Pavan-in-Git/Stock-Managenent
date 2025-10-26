#!/bin/bash
# Run script for the warehouse management backend

echo "Starting Warehouse Management Backend..."

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Initialize database if it doesn't exist
if [ ! -f "warehouse.db" ]; then
    echo "Database not found. Seeding initial data..."
    python seed.py
fi

# Run Flask app
python app.py

