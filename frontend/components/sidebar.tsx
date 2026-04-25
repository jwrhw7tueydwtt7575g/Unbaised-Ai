'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Upload, 
  BarChart2, 
  Brain, 
  Wrench, 
  ScrollText, 
  FileText, 
  Settings,
  ChevronLeft,
  X
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

const navItems = [
  { label: 'Dashboard Overview', icon: LayoutDashboard, href: '/' },
  { label: 'Upload and Analyze', icon: Upload, href: '/upload' },
  { label: 'Fairness Metrics', icon: BarChart2, href: '/fairness' },
  { label: 'Explainability', icon: Brain, href: '/explainability' },
  { label: 'Mitigation Engine', icon: Wrench, href: '/mitigation' },
  { label: 'Audit Logs', icon: ScrollText, href: '/audit-logs' },
  { label: 'Reports', icon: FileText, href: '/reports' },
  { label: 'Settings', icon: Settings, href: '/settings' },
]

export function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 256 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={`fixed left-0 top-16 bottom-0 bg-card border-r border-border z-40 overflow-hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } md:relative md:translate-x-0 transition-transform`}
      >
        <div className="h-full flex flex-col">
          {/* Close button for mobile */}
          <div className="md:hidden p-4">
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Navigation items */}
          <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors relative
                      ${isActive 
                        ? 'bg-accent-cyan/20 text-accent-cyan' 
                        : 'text-foreground hover:bg-white/5'
                      }
                    `}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-border"
                        className="absolute left-0 top-0 bottom-0 w-1 bg-accent-cyan rounded-r-lg"
                      />
                    )}
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <span className="text-sm font-medium whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </motion.div>
                </Link>
              )
            })}
          </nav>

          {/* Collapse toggle */}
          <div className="border-t border-border p-3">
            <motion.button
              onClick={() => setCollapsed(!collapsed)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full flex items-center justify-center p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              <motion.div
                animate={{ rotate: collapsed ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.div>
            </motion.button>
          </div>
        </div>
      </motion.aside>
    </>
  )
}
