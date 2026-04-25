'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const metricsData = [
  { metric: 'Demographic Parity', score: 0.71, threshold: 0.80, status: 'FAIL' },
  { metric: 'Equal Opportunity', score: 0.85, threshold: 0.80, status: 'PASS' },
  { metric: 'Equalized Odds', score: 0.78, threshold: 0.80, status: 'WARN' },
  { metric: 'Predictive Parity', score: 0.82, threshold: 0.80, status: 'PASS' },
  { metric: 'Individual Fairness', score: 0.69, threshold: 0.80, status: 'FAIL' },
  { metric: 'Disparate Impact', score: 0.76, threshold: 0.80, status: 'WARN' },
]

const comparisonData = [
  { metric: 'Demographic', groupA: 0.71, groupB: 0.68 },
  { metric: 'Opportunity', groupA: 0.85, groupB: 0.82 },
  { metric: 'Odds', groupA: 0.78, groupB: 0.75 },
  { metric: 'Parity', groupA: 0.82, groupB: 0.80 },
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'PASS':
      return 'bg-green-500/20 text-green-300'
    case 'WARN':
      return 'bg-amber-500/20 text-amber-300'
    case 'FAIL':
      return 'bg-red-500/20 text-red-300'
    default:
      return 'bg-gray-500/20 text-gray-300'
  }
}

export default function FairnessPage() {
  const passed = metricsData.filter(m => m.status === 'PASS').length
  const total = metricsData.length

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-foreground">Fairness Metrics</h1>
          <p className="text-foreground/60 mt-2">Detailed analysis of model fairness across multiple dimensions</p>
        </motion.div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <GlassCard>
            <p className="text-sm text-foreground/70 mb-1">Metrics Passed</p>
            <p className="text-2xl font-bold text-accent-green">{passed}/{total}</p>
          </GlassCard>
          <GlassCard>
            <p className="text-sm text-foreground/70 mb-1">Highest Risk</p>
            <p className="text-2xl font-bold text-accent-red">Demographic Parity</p>
          </GlassCard>
          <GlassCard>
            <p className="text-sm text-foreground/70 mb-1">Last Audit</p>
            <p className="text-2xl font-bold text-accent-cyan">2 hours ago</p>
          </GlassCard>
        </motion.div>

        {/* Metrics Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">Metric Scores</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-foreground/70 font-semibold">Metric Name</th>
                    <th className="text-center py-3 px-4 text-foreground/70 font-semibold">Score</th>
                    <th className="text-center py-3 px-4 text-foreground/70 font-semibold">Threshold</th>
                    <th className="text-center py-3 px-4 text-foreground/70 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {metricsData.map((row, index) => (
                    <motion.tr
                      key={row.metric}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="border-b border-border hover:bg-white/5 transition-colors"
                    >
                      <td className="py-3 px-4 text-foreground">{row.metric}</td>
                      <td className="py-3 px-4 text-center font-semibold text-foreground">{row.score}</td>
                      <td className="py-3 px-4 text-center text-foreground/70">{row.threshold}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                          {row.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>

        {/* Comparison Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard>
            <h3 className="text-lg font-semibold text-foreground mb-4">Group Comparison</h3>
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
                <Bar dataKey="groupA" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="groupB" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}
