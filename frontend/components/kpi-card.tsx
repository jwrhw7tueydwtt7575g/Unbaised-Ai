'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from './glass-card'
import { AnimatedCounter } from './animated-counter'

export function KPICard({
  title,
  value,
  icon: Icon,
  accentColor,
  suffix = '',
}: {
  title: string
  value: number
  icon: any
  accentColor: 'cyan' | 'red' | 'green' | 'violet'
  suffix?: string
}) {
  const colorMap = {
    cyan: { bg: 'bg-cyan-500/20', border: 'border-cyan-500/30', icon: 'text-cyan-400' },
    red: { bg: 'bg-red-500/20', border: 'border-red-500/30', icon: 'text-red-400' },
    green: { bg: 'bg-green-500/20', border: 'border-green-500/30', icon: 'text-green-400' },
    violet: { bg: 'bg-violet-500/20', border: 'border-violet-500/30', icon: 'text-violet-400' },
  }

  const colors = colorMap[accentColor]

  return (
    <GlassCard className="border-2 hover:border-2 transition-all duration-300">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-foreground/80 flex-1">{title}</h3>
          <motion.div
            whileHover={{ scale: 1.15, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className={`${colors.bg} border ${colors.border} p-2.5 rounded-lg flex-shrink-0`}
          >
            <Icon className={`w-5 h-5 ${colors.icon}`} />
          </motion.div>
        </div>
        <div className="space-y-3">
          <p className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            <AnimatedCounter value={value} suffix={suffix} />
          </p>
          <motion.div
            className={`h-1.5 bg-gradient-to-r ${accentColor === 'cyan' ? 'from-cyan-500' : accentColor === 'red' ? 'from-red-500' : accentColor === 'green' ? 'from-green-500' : 'from-violet-500'} to-transparent rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: '60%' }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
        </div>
      </motion.div>
    </GlassCard>
  )
}
