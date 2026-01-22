import { useState, useRef, useEffect } from 'react'
import useStore from '../store/useStore'
import useThemeStore from '../store/useThemeStore'
import { generatePDF, downloadTex, previewLatex } from '../services/api'
import toast from 'react-hot-toast'
import { FaCopy, FaDownload, FaFilePdf, FaTrash, FaCheck, FaExclamationTriangle, FaCode, FaExpand, FaCompress } from 'react-icons/fa'

function LatexOutput() {
  const { latexOutput, bodyOnly, clearOutput, settings, conversionError } = useStore()
  const { isDarkMode } = useThemeStore()
  const [isDownloading, setIsDownloading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copiedBody, setCopiedBody] = useState(false)
  const [validationErrors, setValidationErrors] = useState([])
  const [showBodyOnly, setShowBodyOnly] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const codeRef = useRef(null)
  
  useEffect(() => {
    // Validate LaTeX when output changes
    if (latexOutput) {
      validateLatex()
    }
  }, [latexOutput])
  
  const validateLatex = async () => {
    try {
      const result = await previewLatex(latexOutput)
      setValidationErrors(result.errors || [])
    } catch (error) {
      console.error('Validation error:', error)
    }
  }
  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(latexOutput)
      setCopied(true)
      toast.success('Full document copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = latexOutput
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    }
  }
  
  const handleCopyBodyOnly = async () => {
    if (!bodyOnly) {
      toast.error('Body content not available')
      return
    }
    try {
      await navigator.clipboard.writeText(bodyOnly)
      setCopiedBody(true)
      toast.success('Body content copied! (without preamble)')
      setTimeout(() => setCopiedBody(false), 2000)
    } catch (error) {
      const textarea = document.createElement('textarea')
      textarea.value = bodyOnly
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopiedBody(true)
      toast.success('Body content copied!')
      setTimeout(() => setCopiedBody(false), 2000)
    }
  }
  
  const handleDownloadTex = async () => {
    try {
      setIsDownloading(true)
      const response = await downloadTex(latexOutput, settings.title || 'document')
      
      // Create download
      const blob = new Blob([response.data], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${settings.title || 'document'}.tex`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast.success('Downloaded .tex file!')
    } catch (error) {
      toast.error('Failed to download file')
    } finally {
      setIsDownloading(false)
    }
  }
  
  const handleGeneratePDF = async () => {
    try {
      setIsDownloading(true)
      toast.loading('Generating PDF...', { id: 'pdf' })
      
      const response = await generatePDF(latexOutput, settings.title || 'document')
      
      // Check if we got a PDF or an error response
      if (response.headers['content-type'].includes('application/pdf')) {
        const blob = new Blob([response.data], { type: 'application/pdf' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${settings.title || 'document'}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        
        toast.success('PDF generated successfully!', { id: 'pdf' })
      } else {
        throw new Error('PDF generation failed')
      }
    } catch (error) {
      console.error('PDF generation error:', error)
      toast.error(
        'PDF generation failed. Try downloading the .tex file and compiling locally.',
        { id: 'pdf', duration: 6000 }
      )
    } finally {
      setIsDownloading(false)
    }
  }
  
  const highlightLatex = (code) => {
    if (!code) return ''
    
    // Simple LaTeX syntax highlighting
    return code
      .replace(/\\(documentclass|usepackage|begin|end|section|subsection|subsubsection|chapter|paragraph|textbf|textit|emph|item|title|author|date|maketitle|tableofcontents)\b/g, 
        '<span class="text-purple-600 font-semibold">\\$1</span>')
      .replace(/\\([a-zA-Z]+)/g, '<span class="text-blue-600">\\$1</span>')
      .replace(/(\{|\})/g, '<span class="text-yellow-600 font-bold">$1</span>')
      .replace(/(%.+)$/gm, '<span class="text-green-600 italic">$1</span>')
  }
  
  if (!latexOutput && !conversionError) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
        <div className="text-6xl mb-4">📜</div>
        <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-2">LaTeX Output</h3>
        <p className="text-slate-500 dark:text-slate-400">
          Your converted LaTeX code will appear here after conversion.
        </p>
        <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg text-left">
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mb-2">Quick Tips:</p>
          <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
            <li>• Use # for headings (# H1, ## H2, etc.)</li>
            <li>• Use - or * for bullet points</li>
            <li>• Use 1. 2. 3. for numbered lists</li>
            <li>• Configure settings before converting</li>
            <li>• Press <kbd className="px-1 bg-slate-200 dark:bg-slate-600 rounded text-xs">⌘+Enter</kbd> to convert quickly</li>
          </ul>
        </div>
      </div>
    )
  }
  
  if (conversionError) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-4">
          <FaExclamationTriangle className="text-2xl" />
          <h3 className="text-xl font-semibold">Conversion Error</h3>
        </div>
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-300">{conversionError}</p>
        </div>
        <button
          onClick={clearOutput}
          className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-all"
        >
          Try Again
        </button>
      </div>
    )
  }
  
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden ${isFullscreen ? 'fixed inset-4 z-50' : ''}`}>
      <div className="p-4 bg-slate-800 dark:bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">📜</span>
          <h3 className="font-semibold">LaTeX Output</h3>
          {validationErrors.length === 0 ? (
            <span className="text-xs bg-green-600 px-2 py-0.5 rounded-full flex items-center gap-1">
              <FaCheck /> Valid
            </span>
          ) : (
            <span className="text-xs bg-yellow-600 px-2 py-0.5 rounded-full">
              {validationErrors.length} warnings
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">
            {latexOutput.length} characters
          </span>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-slate-400 hover:text-white transition-colors"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <FaCompress /> : <FaExpand />}
          </button>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="p-4 bg-slate-100 dark:bg-slate-700 flex flex-wrap gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
          title="Copy full document with preamble"
        >
          {copied ? <FaCheck /> : <FaCopy />}
          {copied ? 'Copied!' : 'Copy All'}
        </button>
        
        {bodyOnly && (
          <button
            onClick={handleCopyBodyOnly}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all"
            title="Copy body content only (without preamble)"
          >
            {copiedBody ? <FaCheck /> : <FaCode />}
            {copiedBody ? 'Copied!' : 'Copy Body'}
          </button>
        )}
        
        <button
          onClick={handleDownloadTex}
          disabled={isDownloading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50"
        >
          <FaDownload />
          Download .tex
        </button>
        
        <button
          onClick={handleGeneratePDF}
          disabled={isDownloading}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50"
        >
          <FaFilePdf />
          Generate PDF
        </button>
        
        <button
          onClick={clearOutput}
          className="flex items-center gap-2 px-4 py-2 bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-400 dark:hover:bg-slate-500 transition-all ml-auto"
        >
          <FaTrash />
          Clear
        </button>
      </div>
      
      {/* View Toggle */}
      {bodyOnly && (
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-750 border-b border-slate-200 dark:border-slate-600">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">View:</span>
            <button
              onClick={() => setShowBodyOnly(false)}
              className={`px-3 py-1 text-sm rounded-md transition-all ${!showBodyOnly ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300'}`}
            >
              Full Document
            </button>
            <button
              onClick={() => setShowBodyOnly(true)}
              className={`px-3 py-1 text-sm rounded-md transition-all ${showBodyOnly ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300'}`}
            >
              Body Only
            </button>
          </div>
        </div>
      )}
      
      {/* Validation Warnings */}
      {validationErrors.length > 0 && (
        <div className="px-4 py-2 bg-yellow-50 dark:bg-yellow-900/30 border-b border-yellow-200 dark:border-yellow-800">
          <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">Warnings:</p>
          <ul className="text-sm text-yellow-700 dark:text-yellow-300">
            {validationErrors.slice(0, 3).map((err, i) => (
              <li key={i}>• {err}</li>
            ))}
          </ul>
        </div>
      )}
      
      {/* LaTeX Code */}
      <div className={`p-4 bg-slate-900 overflow-auto ${isFullscreen ? 'flex-1' : 'max-h-[600px]'}`}>
        <pre 
          ref={codeRef}
          className="text-sm font-mono text-slate-300 whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: highlightLatex(showBodyOnly && bodyOnly ? bodyOnly : latexOutput) }}
        />
      </div>
      
      {/* Usage Tips */}
      <div className="p-4 bg-slate-50 dark:bg-slate-750 border-t border-slate-200 dark:border-slate-700">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <strong>Tip:</strong> Copy this code to{' '}
          <a href="https://www.overleaf.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            Overleaf
          </a>
          {' '}or compile locally with <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">pdflatex document.tex</code>
        </p>
      </div>
    </div>
  )
}

export default LatexOutput
