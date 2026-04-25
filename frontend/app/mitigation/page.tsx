'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { motion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const strategies = [
  {
    name: 'Reweighing (Pre-processing)',
    description: 'Assigns sample weights to training data to reduce group disparities before training',
    currentScore: 0.71,
    projectedScore: 0.87,
  },
  {
    name: 'Reject Option Classification (Post-processing)',
    description: 'Allows classifiers to abstain on borderline cases to improve fairness',
    currentScore: 0.71,
    projectedScore: 0.83,
  },
  {
    name: 'Adversarial Debiasing (In-processing)',
    description: 'Uses adversarial networks to remove bias during model training',
    currentScore: 0.71,
    projectedScore: 0.89,
  },
]

const comparisonData = [
  { metric: 'Demographic Parity', before: 0.71, after: 0.87 },
  { metric: 'Equal Opportunity', before: 0.85, after: 0.91 },
  { metric: 'Disparate Impact', before: 0.76, after: 0.84 },
  { metric: 'Individual Fairness', before: 0.69, after: 0.80 },
]

export default function MitigationPage() {
  const [appliedStrategies, setAppliedStrategies] = useState<string[]>([])
  const [loadingStrategies, setLoadingStrategies] = useState<string[]>([])

  const handleApplyStrategy = (strategyName: string) => {
    setLoadingStrategies([...loadingStrategies, strategyName])
    setTimeout(() => {
      setAppliedStrategies([...appliedStrategies, strategyName])
      setLoadingStrategies(loadingStrategies.filter(s => s !== strategyName))
    }, 2000)
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-foreground">Bias Mitigation Strategies</h1>
          <p className="text-foreground/60 mt-2">Apply proven techniques to reduce model bias</p>
        </motion.div>

        {/* Strategy Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {strategies.map((strategy, index) => {
            const isApplied = appliedStrategies.includes(strategy.name)
            const isLoading = loadingStrategies.includes(strategy.name)
            const improvement = (strategy.projectedScore - strategy.currentScore).toFixed(2)

            return (
              <motion.div
                key={strategy.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
              >
                <GlassCard className="h-full flex flex-col">
                  <h3 className="text-lg font-semibold text-foreground mb-2">{strategy.name}</h3>
                  <p className="text-sm text-foreground/70 mb-4 flex-1">{strategy.description}</p>

                  <div className="space-y-3 mb-4 border-t border-border pt-4">
                    <div>
                      <p className="text-xs text-foreground/60 mb-1">Current Score</p>
                      <p className="text-lg font-bold text-accent-cyan">{strategy.currentScore}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground/60 mb-1">Projected Score</p>
                      <p className="text-lg font-bold text-accent-green">{strategy.projectedScore}</p>
                    </div>
                    <div className="bg-green-500/20 px-3 py-1 rounded-lg text-center">
                      <p className="text-sm font-bold text-green-300">+{improvement} improvement</p>
                    </div>
                  </div>

                  <motion.button
                    onClick={() => handleApplyStrategy(strategy.name)}
                    disabled={isLoading || isApplied}
                    whileHover={{ scale: isLoading || isApplied ? 1 : 1.05 }}
                    whileTap={{ scale: isLoading || isApplied ? 1 : 0.95 }}
                    className={`w-full py-2 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                      isApplied
                        ? 'bg-green-500/20 text-green-300'
                        : 'bg-gradient-to-r from-accent-cyan to-blue-500 text-white hover:shadow-lg'
                    } disabled:opacity-70`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Applying...
                      </>
                    ) : isApplied ? (
                      'Strategy Applied'
                    ) : (
                      <>
                        Apply Strategy
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </GlassCard>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Before/After Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">Before/After Comparison</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="metric" stroke="currentColor" className="text-foreground/50" />
                <YAxis stroke="currentColor" className="text-foreground/50" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(6, 182, 212, 0.5)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#06b6d4' }}
                />
                <Legend />
                <Bar dataKey="before" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="after" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}
