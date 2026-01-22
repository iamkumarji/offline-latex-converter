#!/bin/bash

# Offline LaTeX Converter - Setup Script
# This script sets up both the Django backend and React frontend

echo "🚀 Setting up Offline LaTeX Converter..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Backend Setup
echo -e "${BLUE}📦 Setting up Django Backend...${NC}"
cd "$SCRIPT_DIR/backend"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Run migrations
echo "Running database migrations..."
python manage.py migrate

echo -e "${GREEN}✓ Backend setup complete!${NC}"
echo ""

# Frontend Setup
echo -e "${BLUE}📦 Setting up React Frontend...${NC}"
cd "$SCRIPT_DIR/frontend"

# Install npm dependencies
echo "Installing Node.js dependencies..."
npm install

echo -e "${GREEN}✓ Frontend setup complete!${NC}"
echo ""

# Check LaTeX installation
echo -e "${BLUE}🔍 Checking LaTeX installation...${NC}"
if command -v pdflatex &> /dev/null; then
    echo -e "${GREEN}✓ pdflatex found: $(which pdflatex)${NC}"
    pdflatex --version | head -1
else
    echo -e "⚠️  pdflatex not found. PDF generation will use fallback mode."
    echo "   To install LaTeX on macOS: brew install --cask mactex"
    echo "   To install LaTeX on Ubuntu: sudo apt install texlive-full"
fi

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "To start the application:"
echo "  1. Start the backend: cd backend && source venv/bin/activate && python manage.py runserver"
echo "  2. Start the frontend: cd frontend && npm run dev"
echo ""
echo "Or use the start script: ./start.sh"
