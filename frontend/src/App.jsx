import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import TabNavigation from './components/TabNavigation'
import TextInput from './components/TextInput'
import FileUpload from './components/FileUpload'
import Settings from './components/Settings'
import LatexOutput from './components/LatexOutput'
import AdvancedFeatures from './components/AdvancedFeatures'
import History from './components/History'
import KeyboardShortcuts from './components/KeyboardShortcuts'
import useStore from './store/useStore'
import useThemeStore from './store/useThemeStore'
import { checkStatus, convertText } from './services/api'
import toast from 'react-hot-toast'

function App() {
  const [activeTab, setActiveTab] = useState('text')
  const [showShortcuts, setShowShortcuts] = useState(false)
  const { setSystemStatus, latexOutput, inputText, settings, setLatexOutput, setConverting, isConverting } = useStore()
  const { isDarkMode, toggleDarkMode, addToHistory } = useThemeStore()
  
  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])
  
  // Quick convert function for keyboard shortcut
  const handleQuickConvert = useCallback(async () => {
    if (!inputText.trim() || isConverting) return
    
    setConverting(true)
    try {
      const result = await convertText(inputText, settings)
      if (result.success) {
        setLatexOutput(result.latex, result.body_only)
        addToHistory({
          title: settings.title || 'Untitled',
          inputText,
          latex: result.latex,
          settings,
        })
        toast.success('Conversion successful!')
      }
    } catch (error) {
      toast.error('Conversion failed')
    } finally {
      setConverting(false)
    }
  }, [inputText, settings, isConverting, setConverting, setLatexOutput, addToHistory])
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey
      
      if (isCtrlOrCmd && e.key === 'Enter') {
        e.preventDefault()
        handleQuickConvert()
      } else if (isCtrlOrCmd && e.key === 'd') {
        e.preventDefault()
        toggleDarkMode()
      } else if (isCtrlOrCmd && e.key === '/') {
        e.preventDefault()
        setShowShortcuts(true)
      } else if (e.key === 'Escape') {
        setShowShortcuts(false)
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleQuickConvert, toggleDarkMode])
  
  useEffect(() => {
    // Check system status on load
    const checkSystem = async () => {
      try {
        const status = await checkStatus()
        setSystemStatus(status)
        
        if (!status.latex.installed) {
          toast.error('LaTeX not installed. PDF generation will use fallback mode.', {
            duration: 6000,
            icon: '⚠️'
          })
        }
      } catch (error) {
        console.error('Failed to check system status:', error)
        toast.error('Cannot connect to backend server. Make sure Django is running.')
      }
    }
    
    checkSystem()
  }, [setSystemStatus])
  
  const tabs = [
    { id: 'text', label: 'Text Input', icon: '📝' },
    { id: 'file', label: 'Upload File', icon: '📄' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
    { id: 'advanced', label: 'Advanced', icon: '🔧' },
    { id: 'history', label: 'History', icon: '📜' },
  ]
  
  const renderTabContent = () => {
    switch (activeTab) {
      case 'text':
        return <TextInput />
      case 'file':
        return <FileUpload />
      case 'settings':
        return <Settings />
      case 'advanced':
        return <AdvancedFeatures />
      case 'history':
        return <History />
      default:
        return <TextInput />
    }
  }
  
  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-900' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Input */}
          <div className="space-y-4">
            <TabNavigation 
              tabs={tabs} 
              activeTab={activeTab} 
              onChange={setActiveTab} 
            />
            
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 tab-content">
              {renderTabContent()}
            </div>
          </div>
          
          {/* Right Panel - Output */}
          <div className="lg:sticky lg:top-4 lg:self-start">
            <LatexOutput />
          </div>
        </div>
      </main>
      
      <footer className="container mx-auto px-4 py-8 text-center text-slate-500 dark:text-slate-400">
        <p className="flex items-center justify-center gap-2">
          <span>🔒</span>
          <span>All processing happens locally. Your data never leaves your computer.</span>
        </p>
        <p className="mt-2 text-sm">
          Offline LaTeX Converter v1.0.0 | Press <kbd className="px-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">⌘/</kbd> for shortcuts
        </p>
      </footer>
      
      {/* Keyboard shortcuts modal */}
      {showShortcuts && (
        <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />
      )}
    </div>
  )
}

export default App
