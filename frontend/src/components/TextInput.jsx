import { useState } from 'react'
import useStore from '../store/useStore'
import useThemeStore from '../store/useThemeStore'
import { convertText } from '../services/api'
import toast from 'react-hot-toast'
import { FaPlay, FaTrash, FaMagic } from 'react-icons/fa'

function TextInput() {
  const { 
    inputText, 
    setInputText, 
    settings, 
    setLatexOutput, 
    setConverting, 
    isConverting,
    setConversionError 
  } = useStore()
  
  const { addToHistory } = useThemeStore()
  
  const handleConvert = async () => {
    if (!inputText.trim()) {
      toast.error('Please enter some text to convert')
      return
    }
    
    setConverting(true)
    
    try {
      const result = await convertText(inputText, settings)
      
      if (result.success) {
        setLatexOutput(result.latex, result.body_only)
        // Add to history
        addToHistory({
          title: settings.title || 'Untitled',
          inputText,
          latex: result.latex,
          settings,
        })
        toast.success('Conversion successful!')
      } else {
        throw new Error(result.error || 'Conversion failed')
      }
    } catch (error) {
      console.error('Conversion error:', error)
      setConversionError(error.message)
      toast.error(`Conversion failed: ${error.response?.data?.error || error.message}`)
    } finally {
      setConverting(false)
    }
  }
  
  const handleClear = () => {
    setInputText('')
    toast.success('Input cleared')
  }
  
  const insertSampleText = () => {
    const sample = `# Introduction

This is a sample document to demonstrate the LaTeX conversion capabilities. The converter handles various formatting options automatically.

## Background

Research in this field has shown significant progress over the past decade. Key findings include:

- Improved accuracy in automated systems
- Reduced processing time by 40%
- Enhanced user experience

## Methodology

The study employed a mixed-methods approach:

1. Quantitative analysis of 500 data points
2. Qualitative interviews with 30 participants
3. Statistical modeling using regression techniques

### Data Collection

Data was collected through surveys and direct observation. The sample size was determined using power analysis (α = 0.05, β = 0.80).

## Results

The results indicate a strong correlation (r = 0.85, p < 0.001) between the variables studied. Table 1 shows the summary statistics.

| Variable | Mean | SD | N |
|----------|------|-----|---|
| Age | 34.5 | 8.2 | 500 |
| Score | 78.3 | 12.1 | 500 |

## Conclusion

This study demonstrates the effectiveness of the proposed approach. Future work should focus on expanding the sample size and exploring additional variables.

## References

Further reading and citations can be added using the bibliography section.`
    
    setInputText(sample)
    toast.success('Sample text inserted')
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
          📝 Enter Your Text
        </h2>
        <button
          onClick={insertSampleText}
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
        >
          <FaMagic />
          Insert Sample
        </button>
      </div>
      
      <p className="text-slate-500 dark:text-slate-400 text-sm">
        Paste your thesis, article, or any text. Use # for headings, - for bullet points, 
        1. for numbered lists. Markdown formatting is supported.
      </p>
      
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Paste your text here...

# Heading 1
## Heading 2
### Heading 3

Regular paragraphs...

- Bullet point 1
- Bullet point 2

1. Numbered item 1
2. Numbered item 2

**Bold text** and *italic text* are supported."
        className="w-full h-80 p-4 border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all resize-y font-mono text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
      />
      
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>{inputText.length} characters | {inputText.split(/\s+/).filter(Boolean).length} words</span>
        <span className="text-xs">Press <kbd className="px-1 bg-slate-200 dark:bg-slate-600 rounded">⌘+Enter</kbd> to convert</span>
      </div>
      
      <div className="flex gap-3">
        <button
          onClick={handleConvert}
          disabled={isConverting || !inputText.trim()}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold shadow-lg shadow-green-500/30 hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isConverting ? (
            <>
              <span className="animate-spin">⏳</span>
              Converting...
            </>
          ) : (
            <>
              <FaPlay />
              Convert to LaTeX
            </>
          )}
        </button>
        
        <button
          onClick={handleClear}
          className="px-4 py-3 bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition-all"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  )
}

export default TextInput
