import { FaKeyboard } from 'react-icons/fa'

function KeyboardShortcuts({ onClose }) {
  const shortcuts = [
    { keys: ['⌘/Ctrl', 'Enter'], description: 'Convert to LaTeX' },
    { keys: ['⌘/Ctrl', 'C'], description: 'Copy LaTeX output' },
    { keys: ['⌘/Ctrl', 'S'], description: 'Download .tex file' },
    { keys: ['⌘/Ctrl', 'P'], description: 'Generate PDF' },
    { keys: ['⌘/Ctrl', 'D'], description: 'Toggle dark mode' },
    { keys: ['⌘/Ctrl', 'K'], description: 'Clear input' },
    { keys: ['⌘/Ctrl', '/'], description: 'Show shortcuts' },
    { keys: ['Escape'], description: 'Close dialogs' },
  ]
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <FaKeyboard className="text-blue-600" />
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-2xl"
          >
            ×
          </button>
        </div>
        
        <div className="space-y-3">
          {shortcuts.map((shortcut, index) => (
            <div 
              key={index}
              className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0"
            >
              <span className="text-slate-600 dark:text-slate-400">
                {shortcut.description}
              </span>
              <div className="flex items-center gap-1">
                {shortcut.keys.map((key, i) => (
                  <span key={i} className="flex items-center">
                    <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded text-sm font-mono">
                      {key}
                    </kbd>
                    {i < shortcut.keys.length - 1 && (
                      <span className="mx-1 text-slate-400">+</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <p className="text-xs text-slate-400 text-center mt-4">
          Press <kbd className="px-1 bg-slate-100 dark:bg-slate-700 rounded">Esc</kbd> to close
        </p>
      </div>
    </div>
  )
}

export default KeyboardShortcuts
