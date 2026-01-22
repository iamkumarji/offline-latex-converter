"""
PDF Generation Service
Handles LaTeX to PDF compilation using local pdflatex or alternative methods
"""
import os
import subprocess
import tempfile
import shutil
import uuid
from pathlib import Path
from typing import Tuple, Optional
from django.conf import settings


class PDFGenerator:
    """
    Generate PDF from LaTeX content.
    Supports multiple compilation methods.
    """
    
    def __init__(self):
        self.temp_dir = Path(settings.TEMP_DIR)
        self.temp_dir.mkdir(exist_ok=True)
        self.timeout = settings.LATEX_SETTINGS.get('TIMEOUT', 60)
        self.max_runs = settings.LATEX_SETTINGS.get('MAX_RUNS', 3)
    
    def generate_pdf(self, latex_content: str, filename: str = "document") -> Tuple[bool, str, Optional[bytes]]:
        """
        Generate PDF from LaTeX content.
        
        Args:
            latex_content: Complete LaTeX document content
            filename: Output filename (without extension)
            
        Returns:
            Tuple of (success, message, pdf_bytes)
        """
        # Create a unique working directory
        work_id = str(uuid.uuid4())[:8]
        work_dir = self.temp_dir / work_id
        work_dir.mkdir(exist_ok=True)
        
        try:
            # Write LaTeX file
            tex_path = work_dir / f"{filename}.tex"
            with open(tex_path, 'w', encoding='utf-8') as f:
                f.write(latex_content)
            
            # Try pdflatex first
            success, message = self._compile_with_pdflatex(work_dir, filename)
            
            if success:
                pdf_path = work_dir / f"{filename}.pdf"
                if pdf_path.exists():
                    with open(pdf_path, 'rb') as f:
                        pdf_bytes = f.read()
                    return True, "PDF generated successfully", pdf_bytes
                else:
                    return False, "PDF file not created", None
            else:
                return False, message, None
                
        except Exception as e:
            return False, f"Error generating PDF: {str(e)}", None
        finally:
            # Cleanup
            self._cleanup(work_dir)
    
    def _compile_with_pdflatex(self, work_dir: Path, filename: str) -> Tuple[bool, str]:
        """Compile LaTeX using pdflatex."""
        pdflatex_path = self._find_pdflatex()
        
        if not pdflatex_path:
            return False, "pdflatex not found. Please install a LaTeX distribution (TeX Live or MacTeX)."
        
        tex_file = f"{filename}.tex"
        
        # Run pdflatex multiple times for references
        for run in range(self.max_runs):
            try:
                result = subprocess.run(
                    [
                        pdflatex_path,
                        '-interaction=nonstopmode',
                        '-halt-on-error',
                        tex_file
                    ],
                    cwd=str(work_dir),
                    capture_output=True,
                    text=True,
                    timeout=self.timeout
                )
                
                # Check for critical errors
                if result.returncode != 0:
                    # Parse the log for meaningful error messages
                    error_msg = self._parse_latex_errors(work_dir / f"{filename}.log")
                    if error_msg:
                        return False, f"LaTeX compilation error: {error_msg}"
                    return False, f"LaTeX compilation failed: {result.stderr[:500]}"
                    
            except subprocess.TimeoutExpired:
                return False, "LaTeX compilation timed out"
            except Exception as e:
                return False, f"Error running pdflatex: {str(e)}"
        
        return True, "Compilation successful"
    
    def _find_pdflatex(self) -> Optional[str]:
        """Find pdflatex executable."""
        # Check common locations
        common_paths = [
            '/usr/bin/pdflatex',
            '/usr/local/bin/pdflatex',
            '/Library/TeX/texbin/pdflatex',  # MacTeX
            '/usr/local/texlive/2024/bin/x86_64-darwin/pdflatex',
            '/usr/local/texlive/2023/bin/x86_64-darwin/pdflatex',
            'C:\\texlive\\2024\\bin\\win64\\pdflatex.exe',
            'C:\\Program Files\\MiKTeX\\miktex\\bin\\x64\\pdflatex.exe',
        ]
        
        # Check if pdflatex is in PATH
        pdflatex = shutil.which('pdflatex')
        if pdflatex:
            return pdflatex
        
        # Check common paths
        for path in common_paths:
            if os.path.isfile(path):
                return path
        
        return None
    
    def _parse_latex_errors(self, log_path: Path) -> str:
        """Parse LaTeX log file for error messages."""
        if not log_path.exists():
            return ""
        
        try:
            with open(log_path, 'r', encoding='utf-8', errors='ignore') as f:
                log_content = f.read()
            
            # Find error lines
            errors = []
            lines = log_content.split('\n')
            
            for i, line in enumerate(lines):
                if line.startswith('!'):
                    # Get the error and a few lines of context
                    error_lines = lines[i:i+5]
                    errors.append(' '.join(error_lines))
                    if len(errors) >= 3:  # Limit to first 3 errors
                        break
            
            return '; '.join(errors) if errors else ""
        except:
            return ""
    
    def _cleanup(self, work_dir: Path):
        """Clean up temporary files."""
        try:
            if work_dir.exists():
                shutil.rmtree(work_dir)
        except:
            pass  # Ignore cleanup errors
    
    def check_latex_installation(self) -> dict:
        """Check if LaTeX is installed and get version info."""
        pdflatex = self._find_pdflatex()
        
        if not pdflatex:
            return {
                'installed': False,
                'message': 'pdflatex not found',
                'instructions': self._get_install_instructions()
            }
        
        try:
            result = subprocess.run(
                [pdflatex, '--version'],
                capture_output=True,
                text=True,
                timeout=10
            )
            version_line = result.stdout.split('\n')[0] if result.stdout else 'Unknown version'
            
            return {
                'installed': True,
                'path': pdflatex,
                'version': version_line
            }
        except Exception as e:
            return {
                'installed': True,
                'path': pdflatex,
                'version': 'Unable to get version',
                'error': str(e)
            }
    
    def _get_install_instructions(self) -> dict:
        """Get LaTeX installation instructions for different platforms."""
        import platform
        
        system = platform.system().lower()
        
        instructions = {
            'darwin': {
                'name': 'MacTeX',
                'command': 'brew install --cask mactex',
                'url': 'https://www.tug.org/mactex/'
            },
            'linux': {
                'name': 'TeX Live',
                'command': 'sudo apt install texlive-full',
                'url': 'https://www.tug.org/texlive/'
            },
            'windows': {
                'name': 'MiKTeX',
                'command': 'Download from miktex.org',
                'url': 'https://miktex.org/'
            }
        }
        
        return instructions.get(system, instructions['linux'])


class AlternativePDFGenerator:
    """
    Alternative PDF generation without pdflatex.
    Uses WeasyPrint or ReportLab for basic PDF creation.
    """
    
    def generate_simple_pdf(self, content: str, title: str = "Document") -> Tuple[bool, str, Optional[bytes]]:
        """
        Generate a simple PDF from text content.
        This is a fallback when pdflatex is not available.
        """
        try:
            from reportlab.lib.pagesizes import letter, A4
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.lib.units import inch
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
            from io import BytesIO
            
            buffer = BytesIO()
            doc = SimpleDocTemplate(
                buffer,
                pagesize=A4,
                rightMargin=inch,
                leftMargin=inch,
                topMargin=inch,
                bottomMargin=inch
            )
            
            styles = getSampleStyleSheet()
            
            # Custom styles
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=24,
                spaceAfter=30
            )
            
            heading_style = ParagraphStyle(
                'CustomHeading',
                parent=styles['Heading2'],
                fontSize=16,
                spaceAfter=12,
                spaceBefore=20
            )
            
            body_style = ParagraphStyle(
                'CustomBody',
                parent=styles['Normal'],
                fontSize=12,
                leading=18,
                spaceAfter=12
            )
            
            story = []
            
            # Add title
            if title:
                story.append(Paragraph(title, title_style))
                story.append(Spacer(1, 30))
            
            # Process content - basic parsing
            paragraphs = content.split('\n\n')
            
            for para in paragraphs:
                para = para.strip()
                if not para:
                    continue
                
                # Check for headings
                if para.startswith('# '):
                    story.append(Paragraph(para[2:], heading_style))
                elif para.startswith('## '):
                    story.append(Paragraph(para[3:], heading_style))
                else:
                    # Escape HTML special characters
                    para = para.replace('&', '&amp;')
                    para = para.replace('<', '&lt;')
                    para = para.replace('>', '&gt;')
                    story.append(Paragraph(para, body_style))
            
            doc.build(story)
            
            pdf_bytes = buffer.getvalue()
            buffer.close()
            
            return True, "PDF generated successfully (basic mode)", pdf_bytes
            
        except ImportError:
            return False, "ReportLab not installed. Cannot generate PDF.", None
        except Exception as e:
            return False, f"Error generating PDF: {str(e)}", None
