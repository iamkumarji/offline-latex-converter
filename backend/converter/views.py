"""
API Views for LaTeX Converter
"""
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from django.http import HttpResponse, FileResponse
from django.conf import settings

from .latex_engine import LaTeXConverter, DocumentSettings
from .document_parser import DocumentParser
from .pdf_generator import PDFGenerator, AlternativePDFGenerator

import json
import io


@api_view(['POST'])
@parser_classes([JSONParser])
def convert_text(request):
    """
    Convert plain text to LaTeX.
    
    Request body:
    {
        "text": "Your text content here...",
        "settings": {
            "doc_class": "article",
            "font_size": "12pt",
            "paper_size": "a4paper",
            "title": "Document Title",
            "author": "Author Name",
            "include_toc": false,
            ...
        }
    }
    """
    try:
        text = request.data.get('text', '')
        settings_data = request.data.get('settings', {})
        
        if not text:
            return Response(
                {'error': 'No text provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create settings object
        doc_settings = DocumentSettings(
            doc_class=settings_data.get('doc_class', 'article'),
            font_size=settings_data.get('font_size', '12pt'),
            paper_size=settings_data.get('paper_size', 'a4paper'),
            title=settings_data.get('title', ''),
            author=settings_data.get('author', ''),
            date=settings_data.get('date', '\\today'),
            include_toc=settings_data.get('include_toc', False),
            include_lof=settings_data.get('include_lof', False),
            include_lot=settings_data.get('include_lot', False),
            include_bib=settings_data.get('include_bib', False),
            line_numbers=settings_data.get('line_numbers', False),
            double_spacing=settings_data.get('double_spacing', False),
            custom_packages=settings_data.get('custom_packages', []),
            custom_preamble=settings_data.get('custom_preamble', ''),
        )
        
        # Convert text
        converter = LaTeXConverter(doc_settings)
        body_content = converter.convert_plain_text(text)
        latex_document = converter.generate_document(body_content)
        
        return Response({
            'success': True,
            'latex': latex_document,
            'body_only': body_content
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def convert_file(request):
    """
    Convert uploaded file to LaTeX.
    
    Supports: .docx, .txt, .md, .html
    
    Form data:
    - file: The uploaded file
    - settings: JSON string with document settings
    """
    try:
        if 'file' not in request.FILES:
            return Response(
                {'error': 'No file provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        uploaded_file = request.FILES['file']
        filename = uploaded_file.name
        file_content = uploaded_file.read()
        
        # Parse settings from form data
        settings_json = request.POST.get('settings', '{}')
        settings_data = json.loads(settings_json)
        
        # Parse the document
        parser = DocumentParser()
        content, content_type = parser.parse(file_content, filename)
        
        # Create settings object
        doc_settings = DocumentSettings(
            doc_class=settings_data.get('doc_class', 'article'),
            font_size=settings_data.get('font_size', '12pt'),
            paper_size=settings_data.get('paper_size', 'a4paper'),
            title=settings_data.get('title', ''),
            author=settings_data.get('author', ''),
            date=settings_data.get('date', '\\today'),
            include_toc=settings_data.get('include_toc', False),
            include_lof=settings_data.get('include_lof', False),
            include_lot=settings_data.get('include_lot', False),
            include_bib=settings_data.get('include_bib', False),
            line_numbers=settings_data.get('line_numbers', False),
            double_spacing=settings_data.get('double_spacing', False),
        )
        
        # Convert based on content type
        converter = LaTeXConverter(doc_settings)
        
        if content_type == 'html':
            body_content = converter.convert_html(content)
        else:
            body_content = converter.convert_plain_text(content)
        
        latex_document = converter.generate_document(body_content)
        
        return Response({
            'success': True,
            'latex': latex_document,
            'body_only': body_content,
            'original_format': content_type,
            'filename': filename
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@parser_classes([JSONParser])
def generate_pdf(request):
    """
    Generate PDF from LaTeX content.
    
    Request body:
    {
        "latex": "\\documentclass{article}...",
        "filename": "document"
    }
    """
    try:
        latex_content = request.data.get('latex', '')
        filename = request.data.get('filename', 'document')
        
        if not latex_content:
            return Response(
                {'error': 'No LaTeX content provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Generate PDF
        generator = PDFGenerator()
        success, message, pdf_bytes = generator.generate_pdf(latex_content, filename)
        
        if success and pdf_bytes:
            response = HttpResponse(pdf_bytes, content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="{filename}.pdf"'
            return response
        else:
            # Try alternative PDF generation
            alt_generator = AlternativePDFGenerator()
            # Extract plain text from LaTeX for fallback
            plain_text = extract_text_from_latex(latex_content)
            success, message, pdf_bytes = alt_generator.generate_simple_pdf(plain_text, filename)
            
            if success and pdf_bytes:
                response = HttpResponse(pdf_bytes, content_type='application/pdf')
                response['Content-Disposition'] = f'attachment; filename="{filename}.pdf"'
                return response
            
            return Response({
                'success': False,
                'error': message,
                'latex_installation': generator.check_latex_installation()
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@parser_classes([JSONParser])
def download_tex(request):
    """
    Download LaTeX as .tex file.
    
    Request body:
    {
        "latex": "\\documentclass{article}...",
        "filename": "document"
    }
    """
    try:
        latex_content = request.data.get('latex', '')
        filename = request.data.get('filename', 'document')
        
        if not latex_content:
            return Response(
                {'error': 'No LaTeX content provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Sanitize filename
        safe_filename = "".join(c for c in filename if c.isalnum() or c in '._- ')
        safe_filename = safe_filename or 'document'
        
        response = HttpResponse(latex_content, content_type='text/plain; charset=utf-8')
        response['Content-Disposition'] = f'attachment; filename="{safe_filename}.tex"'
        return response
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def check_status(request):
    """
    Check system status and LaTeX installation.
    """
    generator = PDFGenerator()
    latex_status = generator.check_latex_installation()
    
    return Response({
        'status': 'ok',
        'latex': latex_status,
        'supported_formats': DocumentParser.SUPPORTED_FORMATS,
        'version': '1.0.0'
    })


@api_view(['GET'])
def get_templates(request):
    """
    Get available LaTeX templates.
    """
    templates = {
        'article': {
            'name': 'Article',
            'description': 'For short documents like journal articles',
            'sections': ['section', 'subsection', 'subsubsection']
        },
        'report': {
            'name': 'Report',
            'description': 'For longer documents with chapters',
            'sections': ['chapter', 'section', 'subsection']
        },
        'book': {
            'name': 'Book',
            'description': 'For complete books',
            'sections': ['part', 'chapter', 'section']
        },
        'thesis': {
            'name': 'Thesis',
            'description': 'For academic theses and dissertations',
            'sections': ['chapter', 'section', 'subsection']
        },
        'beamer': {
            'name': 'Beamer (Presentations)',
            'description': 'For creating presentations',
            'sections': ['frame', 'block']
        }
    }
    
    return Response(templates)


@api_view(['POST'])
@parser_classes([JSONParser])
def preview_latex(request):
    """
    Get a preview of LaTeX compilation (without generating PDF).
    Useful for syntax checking.
    """
    try:
        latex_content = request.data.get('latex', '')
        
        if not latex_content:
            return Response(
                {'error': 'No LaTeX content provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Basic syntax validation
        errors = validate_latex_syntax(latex_content)
        
        return Response({
            'valid': len(errors) == 0,
            'errors': errors,
            'warnings': []
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


def validate_latex_syntax(latex: str) -> list:
    """Basic LaTeX syntax validation."""
    errors = []
    
    # Check for balanced braces
    brace_count = 0
    for i, char in enumerate(latex):
        if char == '{':
            brace_count += 1
        elif char == '}':
            brace_count -= 1
        if brace_count < 0:
            errors.append(f"Unmatched closing brace at position {i}")
            brace_count = 0
    
    if brace_count != 0:
        errors.append(f"Unbalanced braces: {brace_count} unclosed opening braces")
    
    # Check for document structure
    if '\\documentclass' not in latex:
        errors.append("Missing \\documentclass declaration")
    
    if '\\begin{document}' not in latex:
        errors.append("Missing \\begin{document}")
    
    if '\\end{document}' not in latex:
        errors.append("Missing \\end{document}")
    
    # Check for matching begin/end environments
    import re
    begins = re.findall(r'\\begin\{(\w+)\}', latex)
    ends = re.findall(r'\\end\{(\w+)\}', latex)
    
    for env in set(begins):
        begin_count = begins.count(env)
        end_count = ends.count(env)
        if begin_count != end_count:
            errors.append(f"Unmatched environment: {env} ({begin_count} begins, {end_count} ends)")
    
    return errors


def extract_text_from_latex(latex: str) -> str:
    """Extract plain text from LaTeX for fallback PDF generation."""
    import re
    
    # Remove preamble
    text = re.sub(r'\\documentclass.*?\\begin\{document\}', '', latex, flags=re.DOTALL)
    text = re.sub(r'\\end\{document\}', '', text)
    
    # Convert sections to headings
    text = re.sub(r'\\section\{([^}]+)\}', r'# \1\n', text)
    text = re.sub(r'\\subsection\{([^}]+)\}', r'## \1\n', text)
    text = re.sub(r'\\subsubsection\{([^}]+)\}', r'### \1\n', text)
    
    # Remove formatting commands
    text = re.sub(r'\\textbf\{([^}]+)\}', r'\1', text)
    text = re.sub(r'\\textit\{([^}]+)\}', r'\1', text)
    text = re.sub(r'\\emph\{([^}]+)\}', r'\1', text)
    text = re.sub(r'\\underline\{([^}]+)\}', r'\1', text)
    
    # Remove other commands
    text = re.sub(r'\\[a-zA-Z]+\{[^}]*\}', '', text)
    text = re.sub(r'\\[a-zA-Z]+', '', text)
    
    # Clean up
    text = re.sub(r'\n\s*\n\s*\n', '\n\n', text)
    
    return text.strip()
