'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { motion } from 'framer-motion'
import { Download, Share2, Plus, FileText, X, Loader2 } from 'lucide-react'
import { useState } from 'react'

const reports = [
  {
    id: 1,
    title: 'Q2 2024 Bias Audit — HiringModel v2.1',
    generatedDate: '2024-01-12',
    fileSize: '2.4 MB',
    severities: [{ label: 'Critical', count: 2, color: 'bg-red-500/20 text-red-300' }],
  },
  {
    id: 2,
    title: 'Annual Fairness Review — LoanApproval BERT',
    generatedDate: '2024-01-10',
    fileSize: '3.1 MB',
    severities: [{ label: 'Warning', count: 3, color: 'bg-amber-500/20 text-amber-300' }],
  },
  {
    id: 3,
    title: 'Compliance Report — HealthTriage XGB',
    generatedDate: '2024-01-08',
    fileSize: '1.8 MB',
    severities: [{ label: 'Compliant', count: 6, color: 'bg-green-500/20 text-green-300' }],
  },
  {
    id: 4,
    title: 'GDPR Fairness Assessment',
    generatedDate: '2024-01-05',
    fileSize: '2.9 MB',
    severities: [{ label: 'Warning', count: 2, color: 'bg-amber-500/20 text-amber-300' }],
  },
  {
    id: 5,
    title: 'Q1 2024 Fairness Metrics Summary',
    generatedDate: '2023-12-28',
    fileSize: '2.2 MB',
    severities: [{ label: 'Compliant', count: 5, color: 'bg-green-500/20 text-green-300' }],
  },
  {
    id: 6,
    title: 'Model Audit — FaceRecog CNN',
    generatedDate: '2023-12-20',
    fileSize: '3.5 MB',
    severities: [{ label: 'Critical', count: 1, color: 'bg-red-500/20 text-red-300' }],
  },
]

export default function ReportsPage() {
  const [showModal, setShowModal] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedModel, setSelectedModel] = useState('hiring')
  const [selectedSections, setSelectedSections] = useState({
    executive: true,
    metrics: true,
    charts: true,
    recommendations: true,
  })

  const handleGenerateReport = () => {
    setIsGenerating(true)
    setTimeout(() => {
      setIsGenerating(false)
      setShowModal(false)
    }, 2000)
  }

  const toggleSection = (section: keyof typeof selectedSections) => {
    setSelectedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with Generate Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-foreground">Reports</h1>
            <p className="text-foreground/60 mt-2">Generate and manage audit reports</p>
          </div>
          <motion.button
            onClick={() => setShowModal(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-accent-cyan to-blue-500 text-white font-semibold rounded-lg"
          >
            <Plus className="w-5 h-5" />
            Generate New Report
          </motion.button>
        </motion.div>

        {/* Reports Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {reports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.05 }}
            >
              <GlassCard className="h-full flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <FileText className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2 flex-1">
                  {report.title}
                </h3>
                <div className="space-y-3 mb-4 border-t border-border pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Generated</span>
                    <span className="text-foreground font-semibold">{report.generatedDate}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">File Size</span>
                    <span className="text-foreground font-semibold">{report.fileSize}</span>
                  </div>
                  <div className="space-y-1">
                    {report.severities.map((severity) => (
                      <span
                        key={severity.label}
                        className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${severity.color}`}
                      >
                        {severity.label}: {severity.count}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 pt-3 border-t border-border">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-accent-cyan to-blue-500 text-white text-sm font-semibold rounded-lg"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white/5 text-foreground text-sm font-semibold rounded-lg hover:bg-white/10"
                  >
                    <Share2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>

        {/* Generate Report Modal */}
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-2xl p-6 max-w-md w-full mx-4 space-y-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-foreground">Generate Report</h2>
                <motion.button
                  onClick={() => setShowModal(false)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1 hover:bg-white/10 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="space-y-4">
                {/* Model Selector */}
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Select Model
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-input text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-accent-cyan"
                  >
                    <option value="hiring">HiringModel-v2.1</option>
                    <option value="loan">LoanApproval-BERT</option>
                    <option value="health">HealthTriage-XGB</option>
                    <option value="credit">CreditScore-RF</option>
                  </select>
                </div>

                {/* Date Range */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1">
                      From
                    </label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 rounded-lg bg-input text-foreground border border-border focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1">
                      To
                    </label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 rounded-lg bg-input text-foreground border border-border focus:outline-none"
                    />
                  </div>
                </div>

                {/* Sections */}
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Include Sections
                  </label>
                  <div className="space-y-2">
                    {[
                      { key: 'executive', label: 'Executive Summary' },
                      { key: 'metrics', label: 'Metric Scores' },
                      { key: 'charts', label: 'SHAP Charts' },
                      { key: 'recommendations', label: 'Recommendations' },
                    ].map(({ key, label }) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedSections[key as keyof typeof selectedSections]}
                          onChange={() => toggleSection(key as keyof typeof selectedSections)}
                          className="w-4 h-4 accent-accent-cyan"
                        />
                        <span className="text-foreground text-sm">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <motion.button
                onClick={handleGenerateReport}
                disabled={isGenerating}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-2 bg-gradient-to-r from-accent-cyan to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate PDF'
                )}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  )
}
