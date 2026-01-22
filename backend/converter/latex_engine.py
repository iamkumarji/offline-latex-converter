"""
LaTeX Conversion Engine - Core conversion logic
Handles all document to LaTeX transformations locally
"""
import re
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, field
from enum import Enum


class DocumentClass(Enum):
    ARTICLE = "article"
    REPORT = "report"
    BOOK = "book"
    THESIS = "thesis"
    LETTER = "letter"
    BEAMER = "beamer"


class PaperSize(Enum):
    A4 = "a4paper"
    LETTER = "letterpaper"
    LEGAL = "legalpaper"
    A5 = "a5paper"


class FontSize(Enum):
    PT10 = "10pt"
    PT11 = "11pt"
    PT12 = "12pt"


@dataclass
class DocumentSettings:
    """LaTeX document settings"""
    doc_class: str = "article"
    font_size: str = "12pt"
    paper_size: str = "a4paper"
    title: str = ""
    author: str = ""
    date: str = "\\today"
    include_toc: bool = False
    include_lof: bool = False  # List of figures
    include_lot: bool = False  # List of tables
    include_bib: bool = False
    line_numbers: bool = False
    double_spacing: bool = False
    custom_packages: List[str] = field(default_factory=list)
    custom_preamble: str = ""
    margins: Dict[str, str] = field(default_factory=lambda: {
        "top": "1in",
        "bottom": "1in", 
        "left": "1in",
        "right": "1in"
    })


class LaTeXConverter:
    """
    Core LaTeX conversion engine.
    Converts various document formats to LaTeX.
    """
    
    # Special characters that need escaping in LaTeX
    SPECIAL_CHARS = {
        '\\': '\\textbackslash{}',
        '{': '\\{',
        '}': '\\}',
        '$': '\\$',
        '&': '\\&',
        '#': '\\#',
        '%': '\\%',
        '_': '\\_',
        '^': '\\textasciicircum{}',
        '~': '\\textasciitilde{}',
        '<': '\\textless{}',
        '>': '\\textgreater{}',
        '|': '\\textbar{}',
    }
    
    def __init__(self, settings: Optional[DocumentSettings] = None):
        self.settings = settings or DocumentSettings()
        
    def escape_latex(self, text: str) -> str:
        """Escape special LaTeX characters in text."""
        if not text:
            return ""
            
        result = []
        i = 0
        while i < len(text):
            char = text[i]
            if char == '\\':
                result.append('\\textbackslash{}')
            elif char in self.SPECIAL_CHARS:
                result.append(self.SPECIAL_CHARS[char])
            else:
                result.append(char)
            i += 1
        return ''.join(result)
    
    def convert_plain_text(self, text: str) -> str:
        """Convert plain text to LaTeX body content."""
        if not text:
            return ""
            
        latex_parts = []
        paragraphs = re.split(r'\n\s*\n', text)
        
        for para in paragraphs:
            para = para.strip()
            if not para:
                continue
                
            # Check for various content types
            if self._is_markdown_heading(para):
                latex_parts.append(self._convert_markdown_heading(para))
            elif self._is_bullet_list(para):
                latex_parts.append(self._convert_bullet_list(para))
            elif self._is_numbered_list(para):
                latex_parts.append(self._convert_numbered_list(para))
            elif self._is_code_block(para):
                latex_parts.append(self._convert_code_block(para))
            elif self._is_quote(para):
                latex_parts.append(self._convert_quote(para))
            elif self._is_table(para):
                latex_parts.append(self._convert_simple_table(para))
            elif self._looks_like_heading(para):
                latex_parts.append(self._convert_detected_heading(para))
            else:
                # Regular paragraph with inline formatting
                latex_parts.append(self._convert_paragraph(para))
                
        return '\n'.join(latex_parts)
    
    def _is_markdown_heading(self, text: str) -> bool:
        """Check if text is a markdown-style heading."""
        return bool(re.match(r'^#{1,6}\s+', text.split('\n')[0]))
    
    def _convert_markdown_heading(self, text: str) -> str:
        """Convert markdown heading to LaTeX."""
        first_line = text.split('\n')[0]
        match = re.match(r'^(#{1,6})\s+(.+)', first_line)
        if not match:
            return self.escape_latex(text) + '\n\n'
            
        level = len(match.group(1))
        content = self.escape_latex(match.group(2))
        
        commands = {
            1: '\\section',
            2: '\\subsection',
            3: '\\subsubsection',
            4: '\\paragraph',
            5: '\\subparagraph',
            6: '\\subparagraph'
        }
        
        return f"{commands[level]}{{{content}}}\n\n"
    
    def _looks_like_heading(self, text: str) -> bool:
        """Detect if text looks like a section heading."""
        lines = text.split('\n')
        if len(lines) > 2:
            return False
            
        first_line = lines[0].strip()
        
        # Short line in all caps
        if first_line.isupper() and 3 < len(first_line) < 80:
            return True
            
        # Common heading patterns
        heading_patterns = [
            r'^(Chapter|Section|Part)\s+\d+',
            r'^(Abstract|Introduction|Conclusion|Summary|References|Bibliography)',
            r'^(Acknowledgements?|Appendix|Methods|Results|Discussion)',
            r'^(Background|Literature\s+Review|Methodology|Findings)',
            r'^\d+\.\s+[A-Z]',  # Numbered sections like "1. Introduction"
        ]
        
        for pattern in heading_patterns:
            if re.match(pattern, first_line, re.IGNORECASE):
                return True
                
        return False
    
    def _convert_detected_heading(self, text: str) -> str:
        """Convert a detected heading to appropriate LaTeX command."""
        first_line = text.split('\n')[0].strip()
        escaped = self.escape_latex(first_line)
        
        # Determine heading level
        if re.match(r'^(Chapter|Part)\s+\d+', first_line, re.IGNORECASE):
            return f"\\chapter{{{escaped}}}\n\n"
        elif first_line.isupper() or re.match(r'^(Abstract|Introduction|Conclusion|References)', first_line, re.IGNORECASE):
            return f"\\section{{{escaped}}}\n\n"
        elif re.match(r'^\d+\.\s+', first_line):
            return f"\\section{{{escaped}}}\n\n"
        elif re.match(r'^\d+\.\d+\s+', first_line):
            return f"\\subsection{{{escaped}}}\n\n"
        else:
            return f"\\subsection{{{escaped}}}\n\n"
    
    def _is_bullet_list(self, text: str) -> bool:
        """Check if text is a bullet list."""
        lines = [l for l in text.split('\n') if l.strip()]
        if not lines:
            return False
            
        bullet_pattern = r'^\s*[-•*▪▸►]\s+'
        bullet_count = sum(1 for line in lines if re.match(bullet_pattern, line))
        return bullet_count >= len(lines) * 0.5
    
    def _convert_bullet_list(self, text: str) -> str:
        """Convert bullet list to LaTeX itemize."""
        lines = text.split('\n')
        items = []
        current_item = []
        
        for line in lines:
            match = re.match(r'^\s*[-•*▪▸►]\s+(.+)', line)
            if match:
                if current_item:
                    items.append(' '.join(current_item))
                current_item = [match.group(1).strip()]
            elif line.strip() and current_item:
                current_item.append(line.strip())
        
        if current_item:
            items.append(' '.join(current_item))
        
        if not items:
            return self.escape_latex(text) + '\n\n'
            
        latex = "\\begin{itemize}\n"
        for item in items:
            latex += f"    \\item {self.escape_latex(item)}\n"
        latex += "\\end{itemize}\n\n"
        return latex
    
    def _is_numbered_list(self, text: str) -> bool:
        """Check if text is a numbered list."""
        lines = [l for l in text.split('\n') if l.strip()]
        if not lines:
            return False
            
        number_pattern = r'^\s*\d+[.)]\s+'
        number_count = sum(1 for line in lines if re.match(number_pattern, line))
        return number_count >= len(lines) * 0.5
    
    def _convert_numbered_list(self, text: str) -> str:
        """Convert numbered list to LaTeX enumerate."""
        lines = text.split('\n')
        items = []
        current_item = []
        
        for line in lines:
            match = re.match(r'^\s*\d+[.)]\s+(.+)', line)
            if match:
                if current_item:
                    items.append(' '.join(current_item))
                current_item = [match.group(1).strip()]
            elif line.strip() and current_item:
                current_item.append(line.strip())
        
        if current_item:
            items.append(' '.join(current_item))
        
        if not items:
            return self.escape_latex(text) + '\n\n'
            
        latex = "\\begin{enumerate}\n"
        for item in items:
            latex += f"    \\item {self.escape_latex(item)}\n"
        latex += "\\end{enumerate}\n\n"
        return latex
    
    def _is_code_block(self, text: str) -> bool:
        """Check if text is a code block (triple backticks)."""
        return text.strip().startswith('```') and text.strip().endswith('```')
    
    def _convert_code_block(self, text: str) -> str:
        """Convert code block to LaTeX verbatim or lstlisting."""
        lines = text.strip().split('\n')
        
        # Extract language if specified
        first_line = lines[0].strip()
        language = ""
        if first_line.startswith('```') and len(first_line) > 3:
            language = first_line[3:].strip()
            lines = lines[1:]
        else:
            lines = lines[1:]
            
        # Remove trailing ```
        if lines and lines[-1].strip() == '```':
            lines = lines[:-1]
        
        code = '\n'.join(lines)
        
        if language:
            return f"\\begin{{lstlisting}}[language={language}]\n{code}\n\\end{{lstlisting}}\n\n"
        else:
            return f"\\begin{{verbatim}}\n{code}\n\\end{{verbatim}}\n\n"
    
    def _is_quote(self, text: str) -> bool:
        """Check if text is a quote (starts with >)."""
        lines = text.split('\n')
        return all(l.strip().startswith('>') or not l.strip() for l in lines if l.strip())
    
    def _convert_quote(self, text: str) -> str:
        """Convert quoted text to LaTeX quote environment."""
        lines = text.split('\n')
        quote_text = []
        
        for line in lines:
            line = line.strip()
            if line.startswith('>'):
                quote_text.append(line[1:].strip())
            elif line:
                quote_text.append(line)
        
        content = self.escape_latex(' '.join(quote_text))
        return f"\\begin{{quote}}\n{content}\n\\end{{quote}}\n\n"
    
    def _is_table(self, text: str) -> bool:
        """Check if text looks like a table (pipe-separated or tab-separated)."""
        lines = [l for l in text.split('\n') if l.strip()]
        if len(lines) < 2:
            return False
            
        # Check for pipe-separated table
        pipe_count = sum(1 for line in lines if '|' in line and line.count('|') >= 2)
        if pipe_count >= len(lines) * 0.5:
            return True
            
        # Check for tab-separated
        tab_count = sum(1 for line in lines if '\t' in line)
        return tab_count >= len(lines) * 0.5
    
    def _convert_simple_table(self, text: str) -> str:
        """Convert simple table to LaTeX tabular."""
        lines = [l for l in text.split('\n') if l.strip()]
        if not lines:
            return self.escape_latex(text) + '\n\n'
        
        # Determine separator
        separator = '|' if '|' in lines[0] else '\t'
        
        rows = []
        for line in lines:
            # Skip separator lines (like |---|---|)
            if re.match(r'^[\s|:-]+$', line):
                continue
            cells = [c.strip() for c in line.split(separator) if c.strip() or separator == '\t']
            if cells:
                rows.append(cells)
        
        if not rows:
            return self.escape_latex(text) + '\n\n'
        
        # Determine column count
        col_count = max(len(row) for row in rows)
        col_spec = '|' + 'l|' * col_count
        
        latex = "\\begin{table}[H]\n\\centering\n"
        latex += f"\\begin{{tabular}}{{{col_spec}}}\n\\hline\n"
        
        for i, row in enumerate(rows):
            # Pad row if needed
            while len(row) < col_count:
                row.append('')
            cells = [self.escape_latex(cell) for cell in row]
            latex += ' & '.join(cells) + ' \\\\\n\\hline\n'
        
        latex += "\\end{tabular}\n"
        latex += "\\caption{Table caption}\n"
        latex += "\\end{table}\n\n"
        
        return latex
    
    def _convert_paragraph(self, text: str) -> str:
        """Convert regular paragraph with inline formatting."""
        # Handle inline formatting
        result = text
        
        # Bold: **text** or __text__
        result = re.sub(r'\*\*(.+?)\*\*', lambda m: f'\\textbf{{{self.escape_latex(m.group(1))}}}', result)
        result = re.sub(r'__(.+?)__', lambda m: f'\\textbf{{{self.escape_latex(m.group(1))}}}', result)
        
        # Italic: *text* or _text_
        result = re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', lambda m: f'\\textit{{{self.escape_latex(m.group(1))}}}', result)
        result = re.sub(r'(?<!_)_(?!_)(.+?)(?<!_)_(?!_)', lambda m: f'\\textit{{{self.escape_latex(m.group(1))}}}', result)
        
        # Inline code: `code`
        result = re.sub(r'`(.+?)`', lambda m: f'\\texttt{{{self.escape_latex(m.group(1))}}}', result)
        
        # If no inline formatting was applied, escape the whole thing
        if result == text:
            result = self.escape_latex(text)
        
        # Clean up line breaks
        result = re.sub(r'\n(?!\n)', ' ', result)
        
        return result + '\n\n'
    
    def convert_html(self, html: str) -> str:
        """Convert HTML content to LaTeX."""
        from html.parser import HTMLParser
        
        class HTMLToLaTeX(HTMLParser):
            def __init__(self, converter):
                super().__init__()
                self.converter = converter
                self.result = []
                self.list_stack = []
                self.in_code = False
                self.in_table = False
                self.table_rows = []
                self.current_row = []
                
            def handle_starttag(self, tag, attrs):
                attrs_dict = dict(attrs)
                
                if tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
                    level = int(tag[1])
                    commands = {1: '\\section{', 2: '\\subsection{', 3: '\\subsubsection{',
                               4: '\\paragraph{', 5: '\\subparagraph{', 6: '\\subparagraph{'}
                    self.result.append(commands.get(level, '\\paragraph{'))
                elif tag == 'p':
                    pass  # Handle in endtag
                elif tag in ['strong', 'b']:
                    self.result.append('\\textbf{')
                elif tag in ['em', 'i']:
                    self.result.append('\\textit{')
                elif tag == 'u':
                    self.result.append('\\underline{')
                elif tag in ['code', 'tt']:
                    if not self.in_code:
                        self.result.append('\\texttt{')
                elif tag == 'pre':
                    self.in_code = True
                    self.result.append('\\begin{verbatim}\n')
                elif tag == 'ul':
                    self.list_stack.append('itemize')
                    self.result.append('\\begin{itemize}\n')
                elif tag == 'ol':
                    self.list_stack.append('enumerate')
                    self.result.append('\\begin{enumerate}\n')
                elif tag == 'li':
                    self.result.append('    \\item ')
                elif tag == 'blockquote':
                    self.result.append('\\begin{quote}\n')
                elif tag == 'sup':
                    self.result.append('\\textsuperscript{')
                elif tag == 'sub':
                    self.result.append('\\textsubscript{')
                elif tag == 'br':
                    self.result.append('\\\\\n')
                elif tag == 'hr':
                    self.result.append('\\hrulefill\n\n')
                elif tag == 'table':
                    self.in_table = True
                    self.table_rows = []
                elif tag == 'tr':
                    self.current_row = []
                elif tag in ['td', 'th']:
                    pass
                elif tag == 'a':
                    href = attrs_dict.get('href', '')
                    self.result.append(f'\\href{{{href}}}{{')
                elif tag == 'img':
                    src = attrs_dict.get('src', 'image')
                    alt = attrs_dict.get('alt', 'Image')
                    self.result.append(f'\n\\begin{{figure}}[H]\n\\centering\n% \\includegraphics[width=0.8\\textwidth]{{{src}}}\n\\caption{{{self.converter.escape_latex(alt)}}}\n\\end{{figure}}\n')
                    
            def handle_endtag(self, tag):
                if tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
                    self.result.append('}\n\n')
                elif tag == 'p':
                    self.result.append('\n\n')
                elif tag in ['strong', 'b', 'em', 'i', 'u', 'sup', 'sub', 'a']:
                    self.result.append('}')
                elif tag in ['code', 'tt']:
                    if not self.in_code:
                        self.result.append('}')
                elif tag == 'pre':
                    self.in_code = False
                    self.result.append('\n\\end{verbatim}\n\n')
                elif tag == 'ul':
                    if self.list_stack:
                        self.list_stack.pop()
                    self.result.append('\\end{itemize}\n\n')
                elif tag == 'ol':
                    if self.list_stack:
                        self.list_stack.pop()
                    self.result.append('\\end{enumerate}\n\n')
                elif tag == 'li':
                    self.result.append('\n')
                elif tag == 'blockquote':
                    self.result.append('\\end{quote}\n\n')
                elif tag == 'table':
                    self.in_table = False
                    if self.table_rows:
                        col_count = max(len(row) for row in self.table_rows)
                        col_spec = '|' + 'l|' * col_count
                        table_latex = f"\\begin{{table}}[H]\n\\centering\n\\begin{{tabular}}{{{col_spec}}}\n\\hline\n"
                        for row in self.table_rows:
                            while len(row) < col_count:
                                row.append('')
                            table_latex += ' & '.join(row) + ' \\\\\n\\hline\n'
                        table_latex += "\\end{tabular}\n\\caption{Table}\n\\end{table}\n\n"
                        self.result.append(table_latex)
                elif tag == 'tr':
                    if self.current_row:
                        self.table_rows.append(self.current_row)
                elif tag in ['td', 'th']:
                    pass
                    
            def handle_data(self, data):
                if self.in_table and self.current_row is not None:
                    text = data.strip()
                    if text:
                        self.current_row.append(self.converter.escape_latex(text))
                elif self.in_code:
                    self.result.append(data)
                else:
                    self.result.append(self.converter.escape_latex(data))
                    
            def get_result(self):
                return ''.join(self.result)
        
        parser = HTMLToLaTeX(self)
        parser.feed(html)
        return parser.get_result()
    
    def generate_preamble(self) -> str:
        """Generate the LaTeX document preamble."""
        s = self.settings
        
        # Map thesis to report class
        doc_class = "report" if s.doc_class == "thesis" else s.doc_class
        
        preamble = f"\\documentclass[{s.font_size},{s.paper_size}]{{{doc_class}}}\n\n"
        
        # Essential packages
        preamble += "% Essential Packages\n"
        preamble += "\\usepackage[utf8]{inputenc}\n"
        preamble += "\\usepackage[T1]{fontenc}\n"
        preamble += "\\usepackage{lmodern}\n"
        preamble += "\n"
        
        # Math packages
        preamble += "% Math Support\n"
        preamble += "\\usepackage{amsmath,amssymb,amsfonts,amsthm}\n"
        preamble += "\\usepackage{mathtools}\n"
        preamble += "\n"
        
        # Graphics and figures
        preamble += "% Graphics and Figures\n"
        preamble += "\\usepackage{graphicx}\n"
        preamble += "\\usepackage{float}\n"
        preamble += "\\usepackage{caption}\n"
        preamble += "\\usepackage{subcaption}\n"
        preamble += "\n"
        
        # Tables
        preamble += "% Tables\n"
        preamble += "\\usepackage{booktabs}\n"
        preamble += "\\usepackage{array}\n"
        preamble += "\\usepackage{longtable}\n"
        preamble += "\\usepackage{multirow}\n"
        preamble += "\n"
        
        # Code listings
        preamble += "% Code Listings\n"
        preamble += "\\usepackage{listings}\n"
        preamble += "\\usepackage{xcolor}\n"
        preamble += "\\lstset{\n"
        preamble += "    basicstyle=\\ttfamily\\small,\n"
        preamble += "    breaklines=true,\n"
        preamble += "    frame=single,\n"
        preamble += "    numbers=left,\n"
        preamble += "    numberstyle=\\tiny\\color{gray},\n"
        preamble += "    keywordstyle=\\color{blue},\n"
        preamble += "    commentstyle=\\color{green!60!black},\n"
        preamble += "    stringstyle=\\color{red}\n"
        preamble += "}\n"
        preamble += "\n"
        
        # Links and references
        preamble += "% Links and References\n"
        preamble += "\\usepackage{hyperref}\n"
        preamble += "\\hypersetup{\n"
        preamble += "    colorlinks=true,\n"
        preamble += "    linkcolor=blue,\n"
        preamble += "    filecolor=magenta,\n"
        preamble += "    urlcolor=cyan,\n"
        preamble += "    citecolor=green\n"
        preamble += "}\n"
        preamble += "\n"
        
        # Page layout
        preamble += "% Page Layout\n"
        margins = s.margins
        preamble += f"\\usepackage[top={margins['top']},bottom={margins['bottom']},"
        preamble += f"left={margins['left']},right={margins['right']}]{{geometry}}\n"
        preamble += "\n"
        
        # Text formatting
        preamble += "% Text Formatting\n"
        preamble += "\\usepackage{parskip}\n"
        preamble += "\\usepackage[normalem]{ulem}\n"  # For strikethrough
        
        if s.double_spacing:
            preamble += "\\usepackage{setspace}\n"
            preamble += "\\doublespacing\n"
        
        if s.line_numbers:
            preamble += "\\usepackage{lineno}\n"
        
        preamble += "\n"
        
        # Bibliography
        if s.include_bib:
            preamble += "% Bibliography\n"
            preamble += "\\usepackage[numbers,sort&compress]{natbib}\n"
            preamble += "\n"
        
        # Custom packages
        if s.custom_packages:
            preamble += "% Custom Packages\n"
            for pkg in s.custom_packages:
                preamble += f"\\usepackage{{{pkg}}}\n"
            preamble += "\n"
        
        # Custom preamble
        if s.custom_preamble:
            preamble += "% Custom Preamble\n"
            preamble += s.custom_preamble + "\n\n"
        
        # Document metadata
        if s.title:
            preamble += f"\\title{{{self.escape_latex(s.title)}}}\n"
        if s.author:
            preamble += f"\\author{{{self.escape_latex(s.author)}}}\n"
        preamble += f"\\date{{{s.date}}}\n"
        preamble += "\n"
        
        return preamble
    
    def generate_document(self, body_content: str) -> str:
        """Generate complete LaTeX document."""
        s = self.settings
        
        doc = self.generate_preamble()
        
        doc += "\\begin{document}\n\n"
        
        if s.line_numbers:
            doc += "\\linenumbers\n\n"
        
        if s.title:
            doc += "\\maketitle\n\n"
        
        if s.include_toc:
            doc += "\\tableofcontents\n"
            doc += "\\newpage\n\n"
        
        if s.include_lof:
            doc += "\\listoffigures\n\\newpage\n\n"
        
        if s.include_lot:
            doc += "\\listoftables\n\\newpage\n\n"
        
        doc += body_content
        
        if s.include_bib:
            doc += "\n% Bibliography\n"
            doc += "\\bibliographystyle{plain}\n"
            doc += "% \\bibliography{references}  % Add your .bib file name\n\n"
        
        doc += "\\end{document}\n"
        
        return doc
