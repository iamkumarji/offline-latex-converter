import useStore from '../store/useStore'
import toast from 'react-hot-toast'
import { FaUndo } from 'react-icons/fa'

function Settings() {
  const { settings, updateSettings, resetAll } = useStore()
  
  const documentClasses = [
    { value: 'article', label: 'Article', desc: 'Short documents, journal articles' },
    { value: 'report', label: 'Report', desc: 'Longer documents with chapters' },
    { value: 'book', label: 'Book', desc: 'Complete books' },
    { value: 'thesis', label: 'Thesis', desc: 'Academic theses and dissertations' },
    { value: 'beamer', label: 'Beamer', desc: 'Presentations' },
  ]
  
  const fontSizes = [
    { value: '10pt', label: '10pt' },
    { value: '11pt', label: '11pt' },
    { value: '12pt', label: '12pt' },
  ]
  
  const paperSizes = [
    { value: 'a4paper', label: 'A4' },
    { value: 'letterpaper', label: 'Letter' },
    { value: 'legalpaper', label: 'Legal' },
    { value: 'a5paper', label: 'A5' },
  ]
  
  const handleResetSettings = () => {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      resetAll()
      toast.success('Settings reset to defaults')
    }
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
          ⚙️ Document Settings
        </h2>
        <button
          onClick={handleResetSettings}
          className="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
        >
          <FaUndo size={12} />
          Reset
        </button>
      </div>
      
      {/* Document Class */}
      <div className="space-y-2">
        <label className="block font-medium text-slate-700 dark:text-slate-300">Document Class</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {documentClasses.map((cls) => (
            <button
              key={cls.value}
              onClick={() => updateSettings({ doc_class: cls.value })}
              className={`
                p-3 rounded-lg border-2 text-left transition-all
                ${settings.doc_class === cls.value 
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' 
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 dark:bg-slate-700'
                }
              `}
            >
              <p className="font-medium text-slate-800 dark:text-slate-200">{cls.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{cls.desc}</p>
            </button>
          ))}
        </div>
      </div>
      
      {/* Font Size & Paper Size */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block font-medium text-slate-700 dark:text-slate-300">Font Size</label>
          <select
            value={settings.font_size}
            onChange={(e) => updateSettings({ font_size: e.target.value })}
            className="w-full p-3 border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
          >
            {fontSizes.map((size) => (
              <option key={size.value} value={size.value}>{size.label}</option>
            ))}
          </select>
        </div>
        
        <div className="space-y-2">
          <label className="block font-medium text-slate-700 dark:text-slate-300">Paper Size</label>
          <select
            value={settings.paper_size}
            onChange={(e) => updateSettings({ paper_size: e.target.value })}
            className="w-full p-3 border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
          >
            {paperSizes.map((size) => (
              <option key={size.value} value={size.value}>{size.label}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Document Info */}
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block font-medium text-slate-700 dark:text-slate-300">Title</label>
          <input
            type="text"
            value={settings.title}
            onChange={(e) => updateSettings({ title: e.target.value })}
            placeholder="Document Title"
            className="w-full p-3 border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 placeholder:text-slate-400"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block font-medium text-slate-700 dark:text-slate-300">Author</label>
          <input
            type="text"
            value={settings.author}
            onChange={(e) => updateSettings({ author: e.target.value })}
            placeholder="Author Name"
            className="w-full p-3 border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 placeholder:text-slate-400"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block font-medium text-slate-700 dark:text-slate-300">Date</label>
          <input
            type="text"
            value={settings.date}
            onChange={(e) => updateSettings({ date: e.target.value })}
            placeholder="\today or custom date"
            className="w-full p-3 border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 placeholder:text-slate-400"
          />
        </div>
      </div>
      
      {/* Options */}
      <div className="space-y-3">
        <label className="block font-medium text-slate-700 dark:text-slate-300">Options</label>
        
        <CheckboxOption
          label="Table of Contents"
          checked={settings.include_toc}
          onChange={(checked) => updateSettings({ include_toc: checked })}
        />
        
        <CheckboxOption
          label="List of Figures"
          checked={settings.include_lof}
          onChange={(checked) => updateSettings({ include_lof: checked })}
        />
        
        <CheckboxOption
          label="List of Tables"
          checked={settings.include_lot}
          onChange={(checked) => updateSettings({ include_lot: checked })}
        />
        
        <CheckboxOption
          label="Bibliography Section"
          checked={settings.include_bib}
          onChange={(checked) => updateSettings({ include_bib: checked })}
        />
        
        <CheckboxOption
          label="Line Numbers"
          checked={settings.line_numbers}
          onChange={(checked) => updateSettings({ line_numbers: checked })}
        />
        
        <CheckboxOption
          label="Double Spacing"
          checked={settings.double_spacing}
          onChange={(checked) => updateSettings({ double_spacing: checked })}
        />
      </div>
    </div>
  )
}

function CheckboxOption({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 bg-white dark:bg-slate-700"
      />
      <span className="text-slate-700 dark:text-slate-300">{label}</span>
    </label>
  )
}

export default Settings
