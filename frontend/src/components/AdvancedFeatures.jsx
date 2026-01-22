import { useState } from 'react'
import useStore from '../store/useStore'
import { FaPlus, FaCode, FaBook } from 'react-icons/fa'

function AdvancedFeatures() {
  const { settings, updateSettings, systemStatus } = useStore()
  const [customPackage, setCustomPackage] = useState('')
  
  const handleAddPackage = () => {
    if (customPackage.trim()) {
      const packages = [...(settings.custom_packages || []), customPackage.trim()]
      updateSettings({ custom_packages: packages })
      setCustomPackage('')
    }
  }
  
  const handleRemovePackage = (pkg) => {
    const packages = settings.custom_packages.filter(p => p !== pkg)
    updateSettings({ custom_packages: packages })
  }
  
  const commonPackages = [
    { name: 'tikz', desc: 'Drawing graphics' },
    { name: 'algorithm2e', desc: 'Algorithms' },
    { name: 'minted', desc: 'Code highlighting' },
    { name: 'biblatex', desc: 'Bibliography management' },
    { name: 'glossaries', desc: 'Glossary support' },
    { name: 'appendix', desc: 'Appendix formatting' },
    { name: 'fancyhdr', desc: 'Custom headers/footers' },
    { name: 'tocloft', desc: 'Table of contents formatting' },
  ]
  
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-800">
        🔧 Advanced Features
      </h2>
      
      {/* System Status */}
      <div className="bg-slate-50 rounded-lg p-4">
        <h3 className="font-medium text-slate-700 mb-3 flex items-center gap-2">
          <FaCode />
          System Status
        </h3>
        
        {systemStatus ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">LaTeX Installation:</span>
              <span className={`px-2 py-1 rounded text-sm ${
                systemStatus.latex.installed 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                {systemStatus.latex.installed ? '✓ Installed' : '⚠ Not Found'}
              </span>
            </div>
            
            {systemStatus.latex.installed && (
              <div className="text-sm text-slate-500">
                <p>Path: {systemStatus.latex.path}</p>
                <p>Version: {systemStatus.latex.version}</p>
              </div>
            )}
            
            {!systemStatus.latex.installed && systemStatus.latex.instructions && (
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm font-medium text-yellow-800 mb-2">
                  Install {systemStatus.latex.instructions.name}:
                </p>
                <code className="block bg-slate-800 text-green-400 p-2 rounded text-sm">
                  {systemStatus.latex.instructions.command}
                </code>
              </div>
            )}
          </div>
        ) : (
          <p className="text-slate-500">Checking system status...</p>
        )}
      </div>
      
      {/* Custom Packages */}
      <div className="space-y-3">
        <h3 className="font-medium text-slate-700 flex items-center gap-2">
          <FaBook />
          Custom LaTeX Packages
        </h3>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={customPackage}
            onChange={(e) => setCustomPackage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddPackage()}
            placeholder="Package name (e.g., tikz)"
            className="flex-1 p-3 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <button
            onClick={handleAddPackage}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
          >
            <FaPlus />
          </button>
        </div>
        
        {/* Added Packages */}
        {settings.custom_packages?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {settings.custom_packages.map((pkg) => (
              <span
                key={pkg}
                className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full"
              >
                {pkg}
                <button
                  onClick={() => handleRemovePackage(pkg)}
                  className="text-blue-500 hover:text-red-500"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        
        {/* Common Packages */}
        <div className="mt-4">
          <p className="text-sm text-slate-600 mb-2">Quick Add:</p>
          <div className="flex flex-wrap gap-2">
            {commonPackages.map((pkg) => (
              <button
                key={pkg.name}
                onClick={() => {
                  if (!settings.custom_packages?.includes(pkg.name)) {
                    updateSettings({ 
                      custom_packages: [...(settings.custom_packages || []), pkg.name] 
                    })
                  }
                }}
                disabled={settings.custom_packages?.includes(pkg.name)}
                className="px-3 py-1 text-sm bg-slate-100 text-slate-700 rounded-full hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title={pkg.desc}
              >
                {pkg.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Custom Preamble */}
      <div className="space-y-2">
        <label className="block font-medium text-slate-700">
          Custom Preamble Code
        </label>
        <p className="text-sm text-slate-500">
          Add custom LaTeX commands to the document preamble.
        </p>
        <textarea
          value={settings.custom_preamble || ''}
          onChange={(e) => updateSettings({ custom_preamble: e.target.value })}
          placeholder="% Custom commands
\newcommand{\R}{\mathbb{R}}
\DeclareMathOperator{\argmax}{arg\,max}"
          className="w-full h-40 p-4 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 font-mono text-sm"
        />
      </div>
      
      {/* LaTeX Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-800 mb-2">💡 LaTeX Tips</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Use <code className="bg-blue-100 px-1 rounded">\textbf{`{}`}</code> for bold text</li>
          <li>• Use <code className="bg-blue-100 px-1 rounded">\textit{`{}`}</code> for italic text</li>
          <li>• Math equations: <code className="bg-blue-100 px-1 rounded">$E = mc^2$</code></li>
          <li>• Citations: <code className="bg-blue-100 px-1 rounded">\cite{`{key}`}</code></li>
          <li>• References: <code className="bg-blue-100 px-1 rounded">\ref{`{label}`}</code></li>
        </ul>
      </div>
    </div>
  )
}

export default AdvancedFeatures
