import { FaSun, FaMoon } from 'react-icons/fa'
import useThemeStore from '../store/useThemeStore'

function DarkModeToggle() {
  const { isDarkMode, toggleDarkMode } = useThemeStore()
  
  return (
    <button
      onClick={toggleDarkMode}
      className={`
        relative w-14 h-8 rounded-full transition-colors duration-300
        ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}
      `}
      title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <div
        className={`
          absolute top-1 w-6 h-6 rounded-full transition-all duration-300 flex items-center justify-center
          ${isDarkMode 
            ? 'left-7 bg-slate-800 text-yellow-400' 
            : 'left-1 bg-white text-yellow-500'
          }
        `}
      >
        {isDarkMode ? <FaMoon size={12} /> : <FaSun size={12} />}
      </div>
    </button>
  )
}

export default DarkModeToggle
