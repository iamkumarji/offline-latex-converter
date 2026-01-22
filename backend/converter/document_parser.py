"""
Document Parser - Handles parsing of various document formats
Supports DOCX, TXT, and other formats
"""
import io
import re
from typing import Tuple, Optional
from pathlib import Path


class DocumentParser:
    """Parse various document formats and extract content."""
    
    SUPPORTED_FORMATS = ['docx', 'txt', 'md', 'html', 'rtf']
    
    def parse(self, file_content: bytes, filename: str) -> Tuple[str, str]:
        """
        Parse document and return content and format type.
        
        Returns:
            Tuple of (content_string, format_type)
            format_type is 'text', 'html', or 'markdown'
        """
        extension = Path(filename).suffix.lower().lstrip('.')
        
        if extension == 'docx':
            return self.parse_docx(file_content)
        elif extension == 'txt':
            return self.parse_txt(file_content)
        elif extension == 'md':
            return self.parse_markdown(file_content)
        elif extension == 'html' or extension == 'htm':
            return self.parse_html(file_content)
        else:
            # Try to parse as text
            return self.parse_txt(file_content)
    
    def parse_docx(self, file_content: bytes) -> Tuple[str, str]:
        """Parse DOCX file using mammoth for HTML output."""
        try:
            import mammoth
            
            result = mammoth.convert_to_html(io.BytesIO(file_content))
            html = result.value
            
            # Clean up the HTML a bit
            html = self._clean_html(html)
            
            return html, 'html'
        except ImportError:
            # Fallback to python-docx for plain text extraction
            return self._parse_docx_fallback(file_content)
    
    def _parse_docx_fallback(self, file_content: bytes) -> Tuple[str, str]:
        """Fallback DOCX parser using python-docx."""
        try:
            from docx import Document
            from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
            
            doc = Document(io.BytesIO(file_content))
            
            content_parts = []
            
            for para in doc.paragraphs:
                text = para.text.strip()
                if not text:
                    continue
                
                # Check for heading styles
                if para.style and para.style.name:
                    style = para.style.name.lower()
                    if 'heading 1' in style or 'title' in style:
                        content_parts.append(f"# {text}")
                    elif 'heading 2' in style:
                        content_parts.append(f"## {text}")
                    elif 'heading 3' in style:
                        content_parts.append(f"### {text}")
                    elif 'heading 4' in style:
                        content_parts.append(f"#### {text}")
                    else:
                        content_parts.append(text)
                else:
                    content_parts.append(text)
            
            return '\n\n'.join(content_parts), 'text'
        except Exception as e:
            raise ValueError(f"Failed to parse DOCX file: {str(e)}")
    
    def _clean_html(self, html: str) -> str:
        """Clean up HTML content."""
        # Remove empty paragraphs
        html = re.sub(r'<p>\s*</p>', '', html)
        # Remove excessive whitespace
        html = re.sub(r'\s+', ' ', html)
        # Fix paragraph breaks
        html = re.sub(r'</p>\s*<p>', '</p>\n<p>', html)
        return html.strip()
    
    def parse_txt(self, file_content: bytes) -> Tuple[str, str]:
        """Parse plain text file."""
        # Try different encodings
        encodings = ['utf-8', 'utf-16', 'latin-1', 'cp1252']
        
        for encoding in encodings:
            try:
                text = file_content.decode(encoding)
                return text, 'text'
            except UnicodeDecodeError:
                continue
        
        # Last resort - decode with errors ignored
        return file_content.decode('utf-8', errors='ignore'), 'text'
    
    def parse_markdown(self, file_content: bytes) -> Tuple[str, str]:
        """Parse Markdown file."""
        text = file_content.decode('utf-8', errors='ignore')
        return text, 'markdown'
    
    def parse_html(self, file_content: bytes) -> Tuple[str, str]:
        """Parse HTML file."""
        text = file_content.decode('utf-8', errors='ignore')
        return text, 'html'


class AdvancedDocxParser:
    """
    Advanced DOCX parser with full formatting support.
    Extracts styles, tables, images, and complex formatting.
    """
    
    def parse(self, file_content: bytes) -> dict:
        """
        Parse DOCX with full structure extraction.
        
        Returns dict with:
            - content: List of content blocks
            - images: List of extracted images
            - styles: Document styles
            - metadata: Document metadata
        """
        from docx import Document
        from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
        from docx.enum.style import WD_STYLE_TYPE
        
        doc = Document(io.BytesIO(file_content))
        
        result = {
            'content': [],
            'images': [],
            'styles': {},
            'metadata': self._extract_metadata(doc)
        }
        
        # Extract styles
        for style in doc.styles:
            if style.type == WD_STYLE_TYPE.PARAGRAPH:
                result['styles'][style.name] = {
                    'type': 'paragraph',
                    'base_style': style.base_style.name if style.base_style else None
                }
        
        # Process document body
        for element in doc.element.body:
            block = self._process_element(element, doc)
            if block:
                result['content'].append(block)
        
        return result
    
    def _extract_metadata(self, doc) -> dict:
        """Extract document metadata."""
        props = doc.core_properties
        return {
            'title': props.title or '',
            'author': props.author or '',
            'created': str(props.created) if props.created else '',
            'modified': str(props.modified) if props.modified else '',
            'subject': props.subject or '',
            'keywords': props.keywords or ''
        }
    
    def _process_element(self, element, doc) -> Optional[dict]:
        """Process a document element."""
        from docx.oxml.ns import qn
        
        tag = element.tag.split('}')[-1] if '}' in element.tag else element.tag
        
        if tag == 'p':
            return self._process_paragraph(element, doc)
        elif tag == 'tbl':
            return self._process_table(element, doc)
        
        return None
    
    def _process_paragraph(self, element, doc) -> dict:
        """Process a paragraph element."""
        from docx.text.paragraph import Paragraph
        
        para = Paragraph(element, doc)
        
        result = {
            'type': 'paragraph',
            'style': para.style.name if para.style else 'Normal',
            'runs': []
        }
        
        for run in para.runs:
            run_data = {
                'text': run.text,
                'bold': run.bold,
                'italic': run.italic,
                'underline': run.underline,
                'font_name': run.font.name,
                'font_size': str(run.font.size) if run.font.size else None
            }
            result['runs'].append(run_data)
        
        return result
    
    def _process_table(self, element, doc) -> dict:
        """Process a table element."""
        from docx.table import Table
        
        table = Table(element, doc)
        
        result = {
            'type': 'table',
            'rows': []
        }
        
        for row in table.rows:
            row_data = []
            for cell in row.cells:
                cell_text = cell.text.strip()
                row_data.append(cell_text)
            result['rows'].append(row_data)
        
        return result
