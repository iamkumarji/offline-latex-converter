import { useState } from 'react'
import useThemeStore from '../store/useThemeStore'
import useStore from '../store/useStore'
import { FaHistory, FaTrash, FaClock, FaArrowRight } from 'react-icons/fa'
import toast from 'react-hot-toast'

function History() {
  const { history, removeFromHistory, clearHistory } = useThemeStore()
  const { setInputText, setLatexOutput, updateSettings } = useStore()
  const [selectedId, setSelectedId] = useState(null)
  
  const handleLoadHistory = (item) => {
    setInputText(item.inputText || '')
    setLatexOutput(item.latex || '', '')
    if (item.settings) {
      updateSettings(item.settings)
    }
    toast.success('Loaded from history')
  }
  
  const handleDeleteItem = (e, id) => {
    e.stopPropagation()
    removeFromHistory(id)
    toast.success('Removed from history')
  }
  
  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      clearHistory()
      toast.success('History cleared')
    }
  }
  
  const formatDate = (isoString) => {
    const date = new Date(isoString)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }
  
  if (history.length === 0) {
    return (
      <div className="text-center py-8">
        <FaHistory className="text-4xl text-slate-300 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400">No History Yet</h3>
        <p className="text-slate-500 text-sm mt-1">
          Your recent conversions will appear here
        </p>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <FaHistory />
          Recent Conversions
        </h3>
        <button
          onClick={handleClearAll}
          className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1"
        >
          <FaTrash size={12} />
          Clear All
        </button>
      </div>
      
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {history.map((item) => (
          <div
            key={item.id}
            onClick={() => handleLoadHistory(item)}
            className={`
              p-3 rounded-lg border-2 cursor-pointer transition-all
              ${selectedId === item.id 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' 
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }
              dark:bg-slate-800
            `}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.title || 'Untitled Document'}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {item.preview}
                </p>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                  <FaClock size={10} />
                  <span>{formatDate(item.timestamp)}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => handleDeleteItem(e, item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <FaTrash size={12} />
                </button>
                <FaArrowRight className="text-slate-400" size={12} />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <p className="text-xs text-slate-400 text-center">
        Click an item to restore it
      </p>
    </div>
  )
}

export default History
