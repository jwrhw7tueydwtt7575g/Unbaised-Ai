'use client'

import { DashboardLayout } from './dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { KPICard } from '@/components/kpi-card'
import { Database, AlertTriangle, TrendingUp, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const fairnessData = [
  { month: 'Jan', score: 72 },
  { month: 'Feb', score: 75 },
  { month: 'Mar', score: 78 },
  { month: 'Apr', score: 80 },
  { month: 'May', score: 82 },
  { month: 'Jun', score: 81 },
  { month: 'Jul', score: 83 },
  { month: 'Aug', score: 84 },
  { month: 'Sep', score: 84 },
  { month: 'Oct', score: 84 },
  { month: 'Nov', score: 84 },
  { month: 'Dec', score: 84 },
]

const severityData = [
  { name: 'Critical', value: 3, color: '#ef4444' },
  { name: 'Warning', value: 8, color: '#f59e0b' },
  { name: 'Compliant', value: 36, color: '#10b981' },
]

const recentActivity = [
  { id: 1, model: 'HiringModel-v2.1', dataset: 'EEOC Data', time: '2h ago', severity: 'red', status: 'Critical' },
  { id: 2, model: 'LoanApproval-BERT', dataset: 'HMDA Records', time: '5h ago', severity: 'amber', status: 'Warning' },
  { id: 3, model: 'HealthTriage-XGB', dataset: 'Medical DB', time: '12h ago', severity: 'green', status: 'Compliant' },
  { id: 4, model: 'HiringModel-v2.1', dataset: 'LinkedIn Data', time: '1d ago', severity: 'amber', status: 'Warning' },
  { id: 5, model: 'CreditScore-RF', dataset: 'Credit Report', time: '2d ago', severity: 'green', status: 'Compliant' },
  { id: 6, model: 'FaceRecog-CNN', dataset: 'Facial DB', time: '3d ago', severity: 'red', status: 'Critical' },
]

function Page() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-foreground">Dashboard Overview</h1>
          <p className="text-foreground/60 mt-2">Monitor ML model bias detection and fairness metrics</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <KPICard
              title="Models Audited"
              value={47}
              icon={Database}
              accentColor="cyan"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <KPICard
              title="Critical Alerts"
              value={3}
              icon={AlertTriangle}
              accentColor="red"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <KPICard
              title="Average Fairness Score"
              value={84}
              icon={TrendingUp}
              accentColor="green"
              suffix="%"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <KPICard
              title="Compliance Rate"
              value={91}
              icon={ShieldCheck}
              accentColor="violet"
              suffix="%"
            />
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Fairness Score Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2"
          >
            <GlassCard className="border-2">
              <h3 className="text-lg font-bold text-foreground mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Fairness Score Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={fairnessData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="month" stroke="currentColor" className="text-foreground/50" />
                  <YAxis stroke="currentColor" className="text-foreground/50" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(6, 182, 212, 0.5)',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#06b6d4' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#06b6d4"
                    strokeWidth={3}
                    dot={false}
                    isAnimationActive={true}
                  />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>
          </motion.div>

          {/* Alert Severity Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <GlassCard className="border-2">
              <h3 className="text-lg font-bold text-foreground mb-4 text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-400">Alert Severity</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {severityData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-foreground/70">
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <GlassCard className="border-2">
            <h3 className="text-lg font-bold text-foreground mb-4 text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400">Recent Activity</h3>
            <div className="space-y-2">
              {recentActivity.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.05 }}
                  whileHover={{ x: 4 }}
                  className="flex items-center justify-between p-3 rounded border border-border/50 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.severity === 'red'
                          ? 'bg-red-500'
                          : activity.severity === 'amber'
                          ? 'bg-amber-500'
                          : 'bg-green-500'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {activity.model}
                      </p>
                      <p className="text-xs text-foreground/50">{activity.dataset}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-foreground/50">{activity.time}</span>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${
                        activity.severity === 'red'
                          ? 'bg-red-500/20 text-red-300'
                          : activity.severity === 'amber'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-green-500/20 text-green-300'
                      }`}
                    >
                      {activity.status}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}

export default Page
