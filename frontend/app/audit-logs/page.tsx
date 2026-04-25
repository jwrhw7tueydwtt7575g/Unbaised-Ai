'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { motion } from 'framer-motion'
import { Search, Calendar, Filter, Download, ChevronDown } from 'lucide-react'
import { useState } from 'react'

const auditData = [
  { runId: 'RUN-2024-0847', timestamp: '2024-01-15 14:32', model: 'HiringModel-v2.1', dataset: 'EEOC Data', metricsChecked: 6, severity: 'Critical', user: 'Alex Johnson' },
  { runId: 'RUN-2024-0846', timestamp: '2024-01-15 10:15', model: 'LoanApproval-BERT', dataset: 'HMDA Records', metricsChecked: 5, severity: 'Warning', user: 'Sarah Chen' },
  { runId: 'RUN-2024-0845', timestamp: '2024-01-14 16:48', model: 'HealthTriage-XGB', dataset: 'Medical DB', metricsChecked: 6, severity: 'Compliant', user: 'Alex Johnson' },
  { runId: 'RUN-2024-0844', timestamp: '2024-01-14 09:22', model: 'HiringModel-v2.1', dataset: 'LinkedIn Data', metricsChecked: 6, severity: 'Warning', user: 'Marcus Davis' },
  { runId: 'RUN-2024-0843', timestamp: '2024-01-13 15:10', model: 'CreditScore-RF', dataset: 'Credit Report', metricsChecked: 5, severity: 'Compliant', user: 'Alex Johnson' },
  { runId: 'RUN-2024-0842', timestamp: '2024-01-13 11:35', model: 'FaceRecog-CNN', dataset: 'Facial DB', metricsChecked: 4, severity: 'Critical', user: 'Emma Wilson' },
  { runId: 'RUN-2024-0841', timestamp: '2024-01-12 14:20', model: 'LoanApproval-BERT', dataset: 'HMDA Records', metricsChecked: 5, severity: 'Compliant', user: 'Alex Johnson' },
  { runId: 'RUN-2024-0840', timestamp: '2024-01-12 09:45', model: 'HealthTriage-XGB', dataset: 'Medical DB', metricsChecked: 6, severity: 'Warning', user: 'Sarah Chen' },
  { runId: 'RUN-2024-0839', timestamp: '2024-01-11 16:30', model: 'HiringModel-v2.1', dataset: 'EEOC Data', metricsChecked: 6, severity: 'Critical', user: 'Marcus Davis' },
  { runId: 'RUN-2024-0838', timestamp: '2024-01-11 10:15', model: 'CreditScore-RF', dataset: 'Credit Report', metricsChecked: 5, severity: 'Compliant', user: 'Alex Johnson' },
]

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'Critical':
      return 'bg-red-500/20 text-red-300'
    case 'Warning':
      return 'bg-amber-500/20 text-amber-300'
    case 'Compliant':
      return 'bg-green-500/20 text-green-300'
    default:
      return 'bg-gray-500/20 text-gray-300'
  }
}

export default function AuditLogsPage() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const totalPages = Math.ceil(auditData.length / itemsPerPage)
  const paginatedData = auditData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-foreground">Audit Logs</h1>
          <p className="text-foreground/60 mt-2">Complete history of model audits and bias analyses</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <GlassCard className="md:col-span-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-input">
              <Search className="w-4 h-4 text-foreground/50" />
              <input
                type="text"
                placeholder="Search run ID, model, or dataset..."
                className="flex-1 bg-transparent text-foreground placeholder:text-foreground/40 focus:outline-none"
              />
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-input">
              <Calendar className="w-4 h-4 text-foreground/50" />
              <input
                type="date"
                className="flex-1 bg-transparent text-foreground focus:outline-none"
              />
            </div>
          </GlassCard>

          <GlassCard>
            <select className="w-full px-3 py-2 rounded-lg bg-input text-foreground focus:outline-none">
              <option>All Severities</option>
              <option>Critical</option>
              <option>Warning</option>
              <option>Compliant</option>
            </select>
          </GlassCard>
        </motion.div>

        {/* Export Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex justify-end"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-cyan to-blue-500 text-white font-semibold rounded-lg"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </motion.button>
        </motion.div>

        {/* Audit Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-foreground/70 font-semibold">Run ID</th>
                    <th className="text-left py-3 px-4 text-foreground/70 font-semibold">Timestamp</th>
                    <th className="text-left py-3 px-4 text-foreground/70 font-semibold">Model</th>
                    <th className="text-left py-3 px-4 text-foreground/70 font-semibold">Dataset</th>
                    <th className="text-center py-3 px-4 text-foreground/70 font-semibold">Metrics</th>
                    <th className="text-center py-3 px-4 text-foreground/70 font-semibold">Severity</th>
                    <th className="text-left py-3 px-4 text-foreground/70 font-semibold">User</th>
                    <th className="text-center py-3 px-4 text-foreground/70 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((row, index) => (
                    <motion.tr
                      key={row.runId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="border-b border-border hover:bg-white/5 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-accent-cyan text-xs">{row.runId}</td>
                      <td className="py-3 px-4 text-foreground/70">{row.timestamp}</td>
                      <td className="py-3 px-4 text-foreground">{row.model}</td>
                      <td className="py-3 px-4 text-foreground/70">{row.dataset}</td>
                      <td className="py-3 px-4 text-center text-foreground">{row.metricsChecked}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSeverityColor(row.severity)}`}>
                          {row.severity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-foreground/70">{row.user}</td>
                      <td className="py-3 px-4 text-center">
                        <motion.button
                          onClick={() => setExpandedRow(expandedRow === row.runId ? null : row.runId)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              expandedRow === row.runId ? 'rotate-180' : ''
                            }`}
                          />
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <motion.button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-lg bg-white/5 text-foreground hover:bg-white/10 disabled:opacity-50 transition-colors"
              >
                Previous
              </motion.button>
              <span className="text-sm text-foreground/70">
                Page {currentPage} of {totalPages}
              </span>
              <motion.button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-lg bg-white/5 text-foreground hover:bg-white/10 disabled:opacity-50 transition-colors"
              >
                Next
              </motion.button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}
