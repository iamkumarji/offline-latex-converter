import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useThemeStore = create(
  persist(
    (set, get) => ({
      // Theme state
      isDarkMode: false,
      
      // Conversion history
      history: [],
      maxHistoryItems: 10,
      
      // Actions
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      
      setDarkMode: (isDark) => set({ isDarkMode: isDark }),
      
      // Add to history
      addToHistory: (item) => set((state) => {
        const newItem = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          title: item.title || 'Untitled',
          preview: item.inputText?.substring(0, 100) + '...',
          inputText: item.inputText,
          latex: item.latex,
          settings: item.settings,
        }
        
        const newHistory = [newItem, ...state.history].slice(0, state.maxHistoryItems)
        return { history: newHistory }
      }),
      
      // Remove from history
      removeFromHistory: (id) => set((state) => ({
        history: state.history.filter(item => item.id !== id)
      })),
      
      // Clear all history
      clearHistory: () => set({ history: [] }),
      
      // Get history item
      getHistoryItem: (id) => {
        return get().history.find(item => item.id === id)
      },
    }),
    {
      name: 'latex-converter-storage',
      partialize: (state) => ({
        isDarkMode: state.isDarkMode,
        history: state.history,
      }),
    }
  )
)

export default useThemeStore
