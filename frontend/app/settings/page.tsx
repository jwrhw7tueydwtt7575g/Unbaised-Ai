'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { motion } from 'framer-motion'
import { Upload, Mail, Slack, Bell, AlertTriangle, Trash2, Loader2, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

export default function SettingsPage() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [criticalThreshold, setCriticalThreshold] = useState(75)
  const [warningThreshold, setWarningThreshold] = useState(80)
  const [safeThreshold, setSafeThreshold] = useState(90)
  const [mounted, setMounted] = useState(false)
  const [notifications, setNotifications] = useState({
    email: true,
    slack: false,
    inApp: true,
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  const toggleNotification = (type: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [type]: !prev[type] }))
  }

  const handleDeleteData = () => {
    setIsLoading('delete')
    setTimeout(() => {
      setIsLoading(null)
      setShowDeleteConfirm(false)
    }, 2000)
  }

  const handleLogout = async () => {
    setIsLoading('logout')
    try {
      await logout()
      router.push('/login')
    } catch (error) {
      console.error('Logout failed', error)
      setIsLoading(null)
    }
  }

  if (!mounted) return null

  const initials = user?.name ? getInitials(user.name) : '??'
  const displayName = user?.name || ''
  const displayEmail = user?.email || ''
  const displayRole = (user as any)?.role || 'User'

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-3xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-foreground/60 mt-2">Manage your profile and preferences</p>
        </motion.div>

        {/* Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard>
            <h3 className="text-xl font-semibold text-foreground mb-6">Profile</h3>
            <div className="space-y-6">
              {/* Avatar Upload */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">
                  Avatar
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center text-white text-xl font-bold">
                    {initials}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-4 py-2 bg-white/5 text-foreground font-semibold rounded-lg hover:bg-white/10"
                  >
                    <Upload className="w-4 h-4" />
                    Change Avatar
                  </motion.button>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  readOnly
                  className="w-full px-4 py-2 rounded-lg bg-input/50 text-foreground/70 border border-border focus:outline-none cursor-not-allowed opacity-80"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={displayEmail}
                  readOnly
                  className="w-full px-4 py-2 rounded-lg bg-input/50 text-foreground/70 border border-border focus:outline-none cursor-not-allowed opacity-80"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Role
                </label>
                <div className="px-4 py-2 rounded-lg bg-input/50 text-foreground/70 border border-border opacity-80 capitalize">
                  {displayRole}
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Notification Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard>
            <h3 className="text-xl font-semibold text-foreground mb-6">Notification Preferences</h3>
            <div className="space-y-4">
              {[
                {
                  key: 'email',
                  icon: Mail,
                  title: 'Email Alerts',
                  description: 'Receive critical bias alerts via email',
                },
                {
                  key: 'slack',
                  icon: Slack,
                  title: 'Slack Webhooks',
                  description: 'Send notifications to your Slack workspace',
                },
                {
                  key: 'inApp',
                  icon: Bell,
                  title: 'In-App Notifications',
                  description: 'Show notifications in the dashboard',
                },
              ].map(({ key, icon: Icon, title, description }) => (
                <motion.div
                  key={key}
                  whileHover={{ x: 2 }}
                  className="flex items-center justify-between p-4 rounded-lg hover:bg-white/5 transition-colors border border-border"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-accent-cyan" />
                    <div>
                      <p className="font-semibold text-foreground">{title}</p>
                      <p className="text-sm text-foreground/60">{description}</p>
                    </div>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleNotification(key as keyof typeof notifications)}
                    className={`relative inline-block w-12 h-6 rounded-full transition-colors ${notifications[key as keyof typeof notifications]
                      ? 'bg-gradient-to-r from-accent-cyan to-blue-500'
                      : 'bg-white/10'
                      }`}
                  >
                    <motion.div
                      animate={{
                        x: notifications[key as keyof typeof notifications] ? '100%' : '0%',
                      }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full"
                    />
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Threshold Configuration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard>
            <h3 className="text-xl font-semibold text-foreground mb-6">Threshold Configuration</h3>
            <div className="space-y-6">
              {[
                {
                  label: 'Critical Threshold',
                  value: criticalThreshold,
                  setValue: setCriticalThreshold,
                  color: 'from-red-500 to-red-600',
                },
                {
                  label: 'Warning Threshold',
                  value: warningThreshold,
                  setValue: setWarningThreshold,
                  color: 'from-amber-500 to-amber-600',
                },
                {
                  label: 'Safe Threshold',
                  value: safeThreshold,
                  setValue: setSafeThreshold,
                  color: 'from-green-500 to-green-600',
                },
              ].map(({ label, value, setValue, color }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-foreground">{label}</label>
                    <span className={`text-xl font-bold bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
                      {value}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => setValue(parseInt(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
                  />
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Appearance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard>
            <h3 className="text-xl font-semibold text-foreground mb-4">Appearance</h3>
            <p className="text-foreground/70 text-sm mb-4">
              Theme is automatically set to Dark Mode for optimal performance. Light Mode is available in the navbar.
            </p>
          </GlassCard>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <GlassCard className="border-l-4 border-l-red-500">
            <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Danger Zone
            </h3>
            <p className="text-foreground/70 text-sm mb-4">
              Permanently delete all audit data. This action cannot be undone.
            </p>
            <motion.button
              onClick={() => setShowDeleteConfirm(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-6 py-2 bg-red-500/20 text-red-300 font-semibold rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete All Audit Data
            </motion.button>
          </GlassCard>
        </motion.div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-red-500/50 rounded-2xl p-6 max-w-md w-full mx-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold text-foreground">Confirm Deletion</h2>
              </div>

              <p className="text-foreground/70">
                Are you sure you want to permanently delete all audit data? This action cannot be undone.
              </p>

              <div className="flex gap-3 pt-4">
                <motion.button
                  onClick={() => setShowDeleteConfirm(false)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1 px-4 py-2 bg-white/5 text-foreground font-semibold rounded-lg hover:bg-white/10"
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleDeleteData}
                  disabled={isLoading === 'delete'}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1 px-4 py-2 bg-red-500/20 text-red-300 font-semibold rounded-lg hover:bg-red-500/30 disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isLoading === 'delete' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete'
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Logout Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="pt-8 border-t border-border/30"
        >
          <h2 className="text-2xl font-bold text-foreground mb-4">Session</h2>
          <GlassCard className="border-2 border-red-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">Sign Out</h3>
                <p className="text-sm text-foreground/60 mt-1">
                  You will be logged out of your account
                </p>
              </div>
              <motion.button
                onClick={handleLogout}
                disabled={isLoading === 'logout'}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-lg transition-all flex items-center gap-2 disabled:opacity-70"
              >
                {isLoading === 'logout' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </>
                )}
              </motion.button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}
