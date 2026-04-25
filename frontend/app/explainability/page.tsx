'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const featureImportance = [
  { feature: 'Age', importance: 0.28, color: '#ef4444' },
  { feature: 'Income', importance: 0.22, color: '#ef4444' },
  { feature: 'ZIP Code', importance: 0.18, color: '#f59e0b' },
  { feature: 'Education', importance: 0.15, color: '#f59e0b' },
  { feature: 'Gender', importance: 0.10, color: '#10b981' },
  { feature: 'Race', importance: 0.04, color: '#10b981' },
  { feature: 'Credit Score', importance: 0.02, color: '#10b981' },
  { feature: 'Employment', importance: 0.01, color: '#10b981' },
]

export default function ExplainabilityPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-foreground">Model Explainability</h1>
          <p className="text-foreground/60 mt-2">SHAP Analysis — Understanding Feature Importance</p>
        </motion.div>

        {/* Feature Attribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">Feature Attribution</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={featureImportance}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis type="number" stroke="currentColor" className="text-foreground/50" />
                <YAxis dataKey="feature" type="category" stroke="currentColor" className="text-foreground/50" width={140} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(6, 182, 212, 0.5)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#06b6d4' }}
                />
                <Bar dataKey="importance" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </motion.div>

        {/* SHAP Analysis Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* SHAP Summary */}
          <GlassCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">SHAP Summary</h3>
            <div className="space-y-3">
              {featureImportance.map((feature, index) => (
                <motion.div
                  key={feature.feature}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: feature.color }}
                  >
                    {(feature.importance * 100).toFixed(0)}%
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{feature.feature}</p>
                    <div className="w-full bg-white/10 rounded-full h-2 mt-1">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${feature.importance * 100}%` }}
                        transition={{ duration: 0.5, delay: 0.4 + index * 0.05 }}
                        className="bg-gradient-to-r from-accent-cyan to-accent-violet h-2 rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Decision Explanation */}
          <GlassCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">Decision Explanation</h3>
            <div className="space-y-4">
              <div className="border-b border-border pb-4">
                <p className="text-sm text-foreground/70 mb-2 font-semibold">Input Values</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-foreground/70">Age:</span>
                    <span className="text-foreground font-semibold">35</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground/70">Income:</span>
                    <span className="text-foreground font-semibold">$65,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground/70">Education:</span>
                    <span className="text-foreground font-semibold">Bachelor&apos;s</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-foreground/70 mb-3 font-semibold">SHAP Force Plot</p>
                <div className="flex items-center gap-2 h-8">
                  <div className="flex-1 h-6 bg-red-500/30 rounded-l flex items-center pl-2">
                    <span className="text-xs text-red-300">- Age</span>
                  </div>
                  <div className="flex-1 h-6 bg-blue-500/30 rounded-r flex items-center justify-end pr-2">
                    <span className="text-xs text-blue-300">Income +</span>
                  </div>
                </div>
                <p className="text-xs text-foreground/50 mt-2 text-center">Model Output: Approved</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}
