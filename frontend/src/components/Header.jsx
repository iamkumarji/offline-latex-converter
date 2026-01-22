import useStore from '../store/useStore'
import useThemeStore from '../store/useThemeStore'
import DarkModeToggle from './DarkModeToggle'
import { FaShieldAlt, FaLock, FaDesktop } from 'react-icons/fa'

function Header() {
  const { systemStatus, latexInstalled } = useStore()
  const { isDarkMode } = useThemeStore()
  
  return (
    <header className={`${isDarkMode ? 'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900' : 'bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900'} text-white shadow-xl`}>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center relative">
          {/* Dark mode toggle - top right */}
          <div className="absolute right-0 top-0">
            <DarkModeToggle />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center justify-center gap-3">
            <span className="text-4xl">📜</span>
            Offline LaTeX Converter
          </h1>
          <p className={`${isDarkMode ? 'text-slate-300' : 'text-blue-200'} text-lg mb-6`}>
            Convert Word Documents & Text to LaTeX Format - 100% Secure & Private
          </p>
          
          <div className="flex flex-wrap justify-center gap-3">
            <Badge icon={<FaShieldAlt />} text="No Data Leaves Your Computer" />
            <Badge icon={<FaLock />} text="No AI Detection" />
            <Badge icon={<FaDesktop />} text="Runs Locally" />
            {latexInstalled && (
              <Badge 
                icon={<span className="text-green-300">✓</span>} 
                text="LaTeX Installed" 
                className="bg-green-600/30"
              />
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function Badge({ icon, text, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur rounded-full text-sm ${className}`}>
      {icon}
      {text}
    </span>
  )
}

export default Header
