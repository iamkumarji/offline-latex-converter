# 🔒 Offline LaTeX Converter

A **complete full-stack application** for converting Word documents and text to LaTeX format. Built with Django REST Framework backend and React frontend. All processing happens locally on your machine - **no data ever leaves your computer**.

![Privacy First](https://img.shields.io/badge/Privacy-100%25%20Offline-green)
![Python](https://img.shields.io/badge/Python-3.9+-blue)
![React](https://img.shields.io/badge/React-18-blue)
![Django](https://img.shields.io/badge/Django-4.2-green)

## 🛡️ Privacy & Security

- ✅ **100% Offline Processing** - All conversion happens locally
- ✅ **No AI Detection Risk** - Your content never touches any AI service
- ✅ **No External APIs** - No internet connection required during use
- ✅ **No Data Collection** - Zero tracking, analytics, or logging
- ✅ **Local PDF Generation** - Uses your local LaTeX installation

## ✨ Features

### Document Conversion
- 📄 **Word Documents (.docx)** - Full formatting support
- 📝 **Plain Text** - Markdown-style syntax support
- 🔤 **Rich Text Formatting** - Bold, italic, underline, lists
- 📊 **Tables** - Automatic table conversion
- 📑 **Headings** - Smart heading detection
- 📋 **Lists** - Bullet and numbered lists

### LaTeX Features
- 📜 **Multiple Document Classes** - Article, Report, Book, Thesis, Beamer
- 📐 **Customizable Settings** - Font size, paper size, margins
- 📚 **Table of Contents** - Auto-generated TOC, LOF, LOT
- 📖 **Bibliography Support** - natbib integration
- 🔢 **Line Numbers** - For review manuscripts
- 📦 **Custom Packages** - Add any LaTeX package

### Export Options
- 📋 **Copy to Clipboard** - Paste directly into Overleaf
- 📥 **Download .tex** - Get the LaTeX source file
- 📄 **Generate PDF** - Compile to PDF locally (requires LaTeX)

## 📁 Project Structure

```
aiProject/
├── backend/                    # Django REST API
│   ├── latex_converter/        # Django project settings
│   ├── converter/              # Main conversion app
│   │   ├── latex_engine.py     # LaTeX conversion engine
│   │   ├── document_parser.py  # Document parsing (DOCX, TXT)
│   │   ├── pdf_generator.py    # PDF generation service
│   │   ├── views.py            # API endpoints
│   │   └── urls.py             # URL routing
│   ├── requirements.txt        # Python dependencies
│   └── manage.py               # Django management
│
├── frontend/                   # React application
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── services/           # API services
│   │   ├── store/              # State management (Zustand)
│   │   └── App.jsx             # Main application
│   ├── package.json            # Node.js dependencies
│   └── vite.config.js          # Vite configuration
│
├── setup.sh                    # One-time setup script
├── start.sh                    # Start application script
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.9+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **LaTeX (optional)** - For PDF generation

### Installation

1. **Clone/Download the project**
   ```bash
   cd /Users/shubham/Desktop/aiProject
   ```

2. **Run the setup script**
   ```bash
   chmod +x setup.sh start.sh
   ./setup.sh
   ```

3. **Start the application**
   ```bash
   ./start.sh
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Manual Setup

If you prefer manual setup:

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 📖 Usage Guide

### Converting Text

1. Open the app at `http://localhost:3000`
2. Select the **"Text Input"** tab
3. Paste or type your content
4. Use Markdown-style formatting:
   ```
   # Heading 1
   ## Heading 2
   
   Regular paragraph text.
   
   - Bullet point
   - Another bullet
   
   1. Numbered item
   2. Another item
   
   **Bold text** and *italic text*
   ```
5. Click **"Convert to LaTeX"**

### Converting Word Documents

1. Select the **"Upload File"** tab
2. Drag & drop your `.docx` file or click to browse
3. Click **"Convert to LaTeX"**
4. The converted LaTeX appears in the output panel

### Configuring Settings

1. Select the **"Settings"** tab before converting
2. Choose document class (Article, Report, Book, Thesis)
3. Set font size and paper size
4. Add title and author information
5. Enable options like Table of Contents, Line Numbers

### Exporting

After conversion:
- **Copy** - Copy LaTeX to clipboard for Overleaf
- **Download .tex** - Save as LaTeX file
- **Generate PDF** - Compile to PDF (requires LaTeX installed)

## 🔧 Installing LaTeX (for PDF generation)

### macOS
```bash
brew install --cask mactex
```
Or download from [MacTeX](https://www.tug.org/mactex/)

### Ubuntu/Debian
```bash
sudo apt install texlive-full
```

### Windows
Download and install [MiKTeX](https://miktex.org/)

After installation, restart your terminal and the app.

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/convert/text/` | POST | Convert plain text to LaTeX |
| `/api/convert/file/` | POST | Convert uploaded file to LaTeX |
| `/api/generate/pdf/` | POST | Generate PDF from LaTeX |
| `/api/download/tex/` | POST | Download LaTeX as .tex file |
| `/api/status/` | GET | Check system status |
| `/api/templates/` | GET | Get available templates |
| `/api/preview/` | POST | Validate LaTeX syntax |

## 🛠️ Development

### Backend Development
```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

### Frontend Development
```bash
cd frontend
npm run dev
```

### Running Tests
```bash
# Backend
cd backend
python manage.py test

# Frontend
cd frontend
npm run test
```

## ⚙️ Configuration

### Backend Settings
Edit `backend/latex_converter/settings.py`:
- `LATEX_SETTINGS` - pdflatex path, timeout, max runs
- `CORS_ALLOWED_ORIGINS` - Allowed frontend origins

### Frontend Settings
Edit `frontend/vite.config.js`:
- `server.port` - Development server port
- `server.proxy` - API proxy settings

## 🐛 Troubleshooting

### "Cannot connect to backend"
- Ensure Django is running: `python manage.py runserver`
- Check if port 8000 is available

### "LaTeX not installed"
- Install a LaTeX distribution (see above)
- The app will still work, but PDF generation will use fallback mode

### "Conversion failed"
- Check if your file is a valid .docx (not .doc)
- Try converting smaller sections first
- Check the browser console for detailed errors

### "PDF generation failed"
- Ensure LaTeX is installed and in PATH
- Check `backend/temp/` for compilation logs
- Try downloading .tex and compiling manually

## 📄 License

This project is provided for personal and academic use. Your research stays private!

## 🙏 Acknowledgments

- [Django REST Framework](https://www.django-rest-framework.org/)
- [React](https://react.dev/)
- [Mammoth.js](https://github.com/mwilliamson/mammoth.js)
- [Tailwind CSS](https://tailwindcss.com/)

---

**Remember: All your data stays on YOUR computer. No exceptions. No compromises.**
