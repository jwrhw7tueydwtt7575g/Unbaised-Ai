'use client'

import { Bell, ChevronDown, LogOut, Settings, Menu } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from './theme-toggle'
import { useAuth } from '@/context/AuthContext'

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [showDropdown, setShowDropdown] = useState(false)
  const [mounted, setMounted] = useState(false)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  if (!mounted) return null

  const initials = user?.name ? getInitials(user.name) : '??'
  const displayName = user?.name || 'Guest User'
  const displayEmail = user?.email || 'Not signed in'

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-lg border-b border-white/10 dark:border-white/10 z-50">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left side - Logo and Menu toggle */}
        <div className="flex items-center gap-4">
          <motion.button
            onClick={onMenuClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="md:hidden p-2 hover:bg-white/10 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </motion.button>

          <div className="flex items-center gap-2">
            <svg className="w-8 h-8 text-accent-cyan" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="currentColor" />
              <path d="M12 6C8.69 6 6 8.69 6 12s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="currentColor" />
            </svg>
            <h1 className="text-xl font-bold text-foreground hidden sm:block">Unbiased AI</h1>
          </div>
        </div>

        {/* Right side - Theme, Notifications, Profile */}
        <div className="flex items-center gap-4">
          <ThemeToggle />

          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5 text-foreground" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            <span className="absolute top-0 right-0 text-xs font-bold text-white bg-red-500 rounded-full w-5 h-5 flex items-center justify-center">
              3
            </span>
          </motion.button>

          {/* Profile Dropdown */}
          <div className="relative">
            <motion.button
              onClick={() => setShowDropdown(!showDropdown)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center text-white text-xs font-bold">
                {initials}
              </div>
              <span className="text-sm font-medium text-foreground hidden sm:inline">{displayName}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </motion.button>

            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
                >
                  <div className="p-4 bg-white/5 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center text-white text-lg font-bold">
                        {initials}
                      </div>
                      <div className="text-sm overflow-hidden">
                        <p className="font-semibold text-foreground truncate">{displayName}</p>
                        <p className="text-foreground/60 text-xs truncate">{displayEmail}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-2">
                    <motion.button
                      whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}
                      className="w-full text-left px-3 py-2 text-sm text-foreground rounded-lg flex items-center gap-2 transition-all"
                    >
                      <Settings className="w-4 h-4 text-accent-violet" />
                      Settings
                    </motion.button>
                    <motion.button
                      onClick={handleLogout}
                      whileHover={{ x: 4, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                      className="w-full text-left px-3 py-2 text-sm text-red-400 rounded-lg flex items-center gap-2 transition-all mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </nav>
  )
}
