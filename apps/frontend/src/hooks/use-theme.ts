import { useState } from 'react'

type Theme = 'light' | 'dark'

function getStoredTheme(): Theme {
  return (localStorage.getItem('mt-theme') as Theme) ?? 'light'
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  localStorage.setItem('mt-theme', theme)
}

// Apply on module load so the class is set before any component renders
applyTheme(getStoredTheme())

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getStoredTheme)

  function setTheme(t: Theme) {
    setThemeState(t)
    applyTheme(t)
  }

  function toggleTheme() {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  return { theme, setTheme, toggleTheme }
}
