#!/bin/bash
# Helper script to run MiniMax service

cd "$(dirname "$0")"

# Check if python3 is available
if ! command -v python3 &> /dev/null; then
    echo "Error: python3 is not installed"
    echo "Please install Python 3 first"
    exit 1
fi

# Check if dependencies are installed
if ! python3 -c "import flask" 2>/dev/null; then
    echo "Installing dependencies..."
    pip3 install -r minimax-requirements.txt
fi

# Run the service
echo "Starting MiniMax service..."
python3 minimax-service.py
