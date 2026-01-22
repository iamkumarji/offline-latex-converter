import { useEffect, useCallback } from 'react'

/**
 * Custom hook for keyboard shortcuts
 */
export function useKeyboardShortcuts(shortcuts = {}) {
  const handleKeyDown = useCallback((event) => {
    const key = event.key.toLowerCase()
    const isCtrlOrCmd = event.ctrlKey || event.metaKey
    const isShift = event.shiftKey
    const isAlt = event.altKey

    // Build shortcut key string
    let shortcutKey = ''
    if (isCtrlOrCmd) shortcutKey += 'ctrl+'
    if (isShift) shortcutKey += 'shift+'
    if (isAlt) shortcutKey += 'alt+'
    shortcutKey += key

    // Check if this shortcut is registered
    if (shortcuts[shortcutKey]) {
      event.preventDefault()
      shortcuts[shortcutKey]()
    }
  }, [shortcuts])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}

export default useKeyboardShortcuts
