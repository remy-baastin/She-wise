#!/bin/bash

echo "========================================"
echo "  SHE-AGENT - Starting Development"
echo "========================================"
echo ""

# Check if running in the right directory
if [ ! -d "backend" ]; then
    echo "ERROR: Please run this script from the she-agent directory"
    exit 1
fi

# Start Backend
echo "Starting Backend Server..."
cd backend
python3 -m venv venv 2>/dev/null
source venv/bin/activate
pip install -r requirements.txt
python app.py &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start Frontend
echo "Starting Frontend Server..."
cd frontend
npm install
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "========================================"
echo "  Servers Running..."
echo "  Backend: http://localhost:5000"
echo "  Frontend: http://localhost:3000"
echo "========================================"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
