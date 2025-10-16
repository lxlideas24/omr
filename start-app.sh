#!/bin/bash

# Startup script for OMR Data Extractor Application

echo "🚀 Starting OMR Data Extractor Application..."

# Check if node is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js to run this application."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "❌ npm is not installed. Please install npm to run this application."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Check if backend dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
else
    echo "✅ Backend dependencies are already installed"
fi

# Check if frontend dependencies are installed
if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd client
    npm install
    cd ..
else
    echo "✅ Frontend dependencies are already installed"
fi

# Build the frontend
echo "🔨 Building frontend..."
cd client
npm run build
cd ..

# Check if port 8080 is in use
if lsof -i :8080 > /dev/null 2>&1; then
    echo "⚠ Port 8080 is already in use. Attempting to free it..."
    lsof -ti :8080 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

# Start the backend server
echo "🚀 Starting backend server..."
echo "💡 The application will be available at http://localhost:8080"
echo "💡 Press Ctrl+C to stop the server"
node server.js