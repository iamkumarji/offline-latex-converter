import { create } from 'zustand'

const useStore = create((set, get) => ({
  // Document settings
  settings: {
    doc_class: 'article',
    font_size: '12pt',
    paper_size: 'a4paper',
    title: '',
    author: '',
    date: '\\today',
    include_toc: false,
    include_lof: false,
    include_lot: false,
    include_bib: false,
    line_numbers: false,
    double_spacing: false,
    custom_packages: [],
    custom_preamble: '',
  },
  
  // Conversion state
  inputText: '',
  uploadedFile: null,
  latexOutput: '',
  bodyOnly: '',
  isConverting: false,
  conversionError: null,
  
  // System status
  systemStatus: null,
  latexInstalled: false,
  
  // Actions
  updateSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings }
  })),
  
  setInputText: (text) => set({ inputText: text }),
  
  setUploadedFile: (file) => set({ uploadedFile: file }),
  
  setLatexOutput: (latex, bodyOnly = '') => set({ 
    latexOutput: latex, 
    bodyOnly: bodyOnly,
    conversionError: null 
  }),
  
  setConverting: (status) => set({ isConverting: status }),
  
  setConversionError: (error) => set({ 
    conversionError: error,
    isConverting: false 
  }),
  
  setSystemStatus: (status) => set({ 
    systemStatus: status,
    latexInstalled: status?.latex?.installed || false
  }),
  
  clearOutput: () => set({ 
    latexOutput: '', 
    bodyOnly: '',
    conversionError: null 
  }),
  
  resetAll: () => set({
    inputText: '',
    uploadedFile: null,
    latexOutput: '',
    bodyOnly: '',
    conversionError: null,
    settings: {
      doc_class: 'article',
      font_size: '12pt',
      paper_size: 'a4paper',
      title: '',
      author: '',
      date: '\\today',
      include_toc: false,
      include_lof: false,
      include_lot: false,
      include_bib: false,
      line_numbers: false,
      double_spacing: false,
      custom_packages: [],
      custom_preamble: '',
    }
  })
}))

export default useStore
