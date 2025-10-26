@echo off
REM Run script for the warehouse management backend (Windows)

echo Starting Warehouse Management Backend...

REM Activate virtual environment if it exists
if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
)

REM Initialize database if it doesn't exist
if not exist warehouse.db (
    echo Database not found. Seeding initial data...
    python seed.py
)

REM Run Flask app
python app.py

