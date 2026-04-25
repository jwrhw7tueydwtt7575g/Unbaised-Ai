'use client'

import { DashboardLayout } from '../dashboard-layout'
import { GlassCard } from '@/components/glass-card'
import { ProtectedAttributesInput } from '@/components/protected-attributes-input'
import { Cloud, Play, Loader2, FileUp, Database, CheckCircle2, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import { cn } from '@/lib/utils'
import type { ProtectedAttribute } from '@/lib/upload-types'
import { DOMAIN_OPTIONS } from '@/lib/upload-types'
import { useAuth } from '@/context/AuthContext'
import { apiUpload, type UploadApiResponse } from '@/lib/api'

// Zod validation schema
const uploadFormSchema = z.object({
  domain: z.enum(['hiring', 'loan', 'healthcare', 'other']),
  modelFile: z
    .instanceof(File)
    .optional()
    .refine((file) => !file || file.size <= 500 * 1024 * 1024, {
      message: 'Model file must be less than 500MB',
    })
    .refine(
      (file) =>
        !file ||
        ['csv', 'json', 'pkl', 'h5', 'parquet', 'joblib'].includes(
          file.name.split('.').pop()?.toLowerCase() || '',
        ),
      { message: 'Unsupported model file format' },
    ),
  dataFile: z
    .instanceof(File)
    .optional()
    .refine((file) => !file || file.size <= 500 * 1024 * 1024, {
      message: 'Data file must be less than 500MB',
    })
    .refine(
      (file) =>
        !file ||
        ['csv', 'json', 'parquet', 'xlsx', 'xls'].includes(
          file.name.split('.').pop()?.toLowerCase() || '',
        ),
      { message: 'Unsupported data file format' },
    ),
  protectedAttributes: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1),
      description: z.string().optional(),
    }),
  ),
})

type UploadFormValues = z.infer<typeof uploadFormSchema>

interface UploadStatus {
  type: 'success' | 'error'
  message: string
  details?: UploadApiResponse
}

export default function UploadPage() {
  const { user } = useAuth()
  const [isDragActive, setIsDragActive] = useState(false)
  const [dragType, setDragType] = useState<'model' | 'data' | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus | null>(null)
  const modelFileInputRef = useRef<HTMLInputElement>(null)
  const dataFileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      domain: 'hiring',
      modelFile: undefined,
      dataFile: undefined,
      protectedAttributes: [],
    },
  })

  const modelFile = form.watch('modelFile')
  const dataFile = form.watch('dataFile')
  const protectedAttributes = form.watch('protectedAttributes')

  const handleRunAnalysis = async () => {
    if (!modelFile && !dataFile) {
      form.setError('modelFile', {
        type: 'manual',
        message: 'Please upload at least a model or data file',
      })
      return
    }

    if (!user) {
      setUploadStatus({ type: 'error', message: 'You must be signed in to upload files.' })
      return
    }

    setIsLoading(true)
    setUploadStatus(null)

    try {
      const formData = new FormData()

      // User identification — GCS subfolder key
      formData.append('user_id', user.uid)
      formData.append('domain', form.getValues('domain'))

      // Files
      if (modelFile) formData.append('model_file', modelFile)
      if (dataFile) formData.append('data_file', dataFile)

      // Optional protected attributes as JSON string
      if (protectedAttributes.length > 0) {
        formData.append('protected_attributes', JSON.stringify(protectedAttributes))
      }

      const result = await apiUpload(formData, user.idToken)

      setUploadStatus({
        type: 'success',
        message: result.message || 'Files uploaded successfully!',
        details: result,
      })
    } catch (err: unknown) {
      setUploadStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed. Please try again.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fileType: 'model' | 'data',
  ) => {
    const file = e.target.files?.[0]
    if (file) {
      form.setValue(fileType === 'model' ? 'modelFile' : 'dataFile', file)
      setUploadStatus(null)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, fileType: 'model' | 'data') => {
    e.preventDefault()
    setIsDragActive(true)
    setDragType(fileType)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragActive(false)
    setDragType(null)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, fileType: 'model' | 'data') => {
    e.preventDefault()
    setIsDragActive(false)
    setDragType(null)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      form.setValue(fileType === 'model' ? 'modelFile' : 'dataFile', file)
      setUploadStatus(null)
    }
  }

  const removeFile = (fileType: 'model' | 'data') => {
    form.setValue(fileType === 'model' ? 'modelFile' : 'dataFile', undefined)
    if (fileType === 'model' && modelFileInputRef.current) {
      modelFileInputRef.current.value = ''
    } else if (fileType === 'data' && dataFileInputRef.current) {
      dataFileInputRef.current.value = ''
    }
    setUploadStatus(null)
  }

  const hasFiles = modelFile || dataFile

  return (
    <DashboardLayout>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleRunAnalysis)} className="space-y-8">
          {/* Header */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl font-bold text-foreground">Upload and Analyze</h1>
            <p className="text-foreground/60 mt-2">
              Upload your model and/or dataset to analyze for potential biases
            </p>
            {user && (
              <p className="text-xs text-foreground/40 mt-1">
                Files will be stored in your secure GCS folder:{' '}
                <span className="font-mono text-cyan-400/70">{user.uid}/</span>
              </p>
            )}
          </motion.div>

          {/* File Upload Zones */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Model File Upload */}
            <GlassCard>
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <FileUp className="w-5 h-5 text-accent-violet" />
                  <label className="text-sm font-semibold text-foreground">
                    Model File <span className="text-foreground/60">(Optional)</span>
                  </label>
                </div>
                <motion.div
                  onMouseEnter={() => !modelFile && setIsDragActive(true)}
                  onMouseLeave={() => !modelFile && setIsDragActive(false)}
                  onDragOver={(e) => handleDragOver(e, 'model')}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'model')}
                  animate={{
                    borderColor:
                      isDragActive && dragType === 'model'
                        ? '#8b5cf6'
                        : 'rgba(255,255,255,0.1)',
                    backgroundColor:
                      isDragActive && dragType === 'model'
                        ? 'rgba(139, 92, 246, 0.05)'
                        : 'transparent',
                  }}
                  className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all"
                >
                  {modelFile ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3"
                    >
                      <FileUp className="w-12 h-12 text-accent-violet mx-auto" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{modelFile.name}</p>
                        <p className="text-xs text-foreground/60">
                          {(modelFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={() => removeFile('model')}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-1.5 text-xs bg-destructive/10 text-destructive rounded hover:bg-destructive/20 transition-colors"
                      >
                        Remove
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div whileHover={{ scale: 1.05 }} className="space-y-3">
                      <Cloud className="w-12 h-12 text-accent-violet mx-auto opacity-60" />
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">Drop model file here</h4>
                        <p className="text-xs text-foreground/60">CSV, JSON, PKL, H5, or Parquet</p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={() => modelFileInputRef.current?.click()}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-1.5 text-xs bg-accent-violet/20 text-accent-violet rounded hover:bg-accent-violet/30 transition-colors"
                      >
                        Browse
                      </motion.button>
                    </motion.div>
                  )}
                  <input
                    ref={modelFileInputRef}
                    type="file"
                    onChange={(e) => handleFileChange(e, 'model')}
                    className="hidden"
                    accept=".csv,.json,.pkl,.h5,.parquet,.joblib"
                  />
                </motion.div>
              </div>
            </GlassCard>

            {/* Data File Upload */}
            <GlassCard>
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Database className="w-5 h-5 text-accent-cyan" />
                  <label className="text-sm font-semibold text-foreground">
                    Data File <span className="text-foreground/60">(Optional)</span>
                  </label>
                </div>
                <motion.div
                  onMouseEnter={() => !dataFile && setIsDragActive(true)}
                  onMouseLeave={() => !dataFile && setIsDragActive(false)}
                  onDragOver={(e) => handleDragOver(e, 'data')}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'data')}
                  animate={{
                    borderColor:
                      isDragActive && dragType === 'data' ? '#06b6d4' : 'rgba(255,255,255,0.1)',
                    backgroundColor:
                      isDragActive && dragType === 'data'
                        ? 'rgba(6, 182, 212, 0.05)'
                        : 'transparent',
                  }}
                  className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all"
                >
                  {dataFile ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3"
                    >
                      <Database className="w-12 h-12 text-accent-cyan mx-auto" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{dataFile.name}</p>
                        <p className="text-xs text-foreground/60">
                          {(dataFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={() => removeFile('data')}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-1.5 text-xs bg-destructive/10 text-destructive rounded hover:bg-destructive/20 transition-colors"
                      >
                        Remove
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div whileHover={{ scale: 1.05 }} className="space-y-3">
                      <Cloud className="w-12 h-12 text-accent-cyan mx-auto opacity-60" />
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">Drop data file here</h4>
                        <p className="text-xs text-foreground/60">CSV, JSON, Parquet, XLSX, or XLS</p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={() => dataFileInputRef.current?.click()}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-1.5 text-xs bg-accent-cyan/20 text-accent-cyan rounded hover:bg-accent-cyan/30 transition-colors"
                      >
                        Browse
                      </motion.button>
                    </motion.div>
                  )}
                  <input
                    ref={dataFileInputRef}
                    type="file"
                    onChange={(e) => handleFileChange(e, 'data')}
                    className="hidden"
                    accept=".csv,.json,.parquet,.xlsx,.xls"
                  />
                </motion.div>
              </div>
            </GlassCard>
          </motion.div>

          {/* File required hint */}
          {!hasFiles && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 rounded-lg bg-accent-amber/10 border border-accent-amber/30 text-accent-amber text-sm"
            >
              Please upload at least one file (model or data) to proceed with analysis.
            </motion.div>
          )}

          {/* Upload Status Banner */}
          {uploadStatus && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'p-4 rounded-lg flex items-start gap-3 text-sm border',
                uploadStatus.type === 'success'
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400',
              )}
            >
              {uploadStatus.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-medium">{uploadStatus.message}</p>
                {uploadStatus.details && (
                  <div className="mt-2 space-y-1 text-xs opacity-80">
                    {uploadStatus.details.uploads.model && (
                      <p>
                        📦 Model: <span className="font-mono">{uploadStatus.details.uploads.model.gs_uri}</span>
                      </p>
                    )}
                    {uploadStatus.details.uploads.data && (
                      <p>
                        📊 Data: <span className="font-mono">{uploadStatus.details.uploads.data.gs_uri}</span>
                      </p>
                    )}
                    {uploadStatus.details.protected_attributes.length > 0 && (
                      <p>
                        🔒 Protected attrs:{' '}
                        {uploadStatus.details.protected_attributes.map((a) => a.name).join(', ')}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Configuration */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Domain Selector */}
            <GlassCard>
              <FormField
                control={form.control}
                name="domain"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Domain</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className="w-full px-4 py-2 rounded-lg bg-input text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-accent-cyan transition-all"
                      >
                        {DOMAIN_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                  </FormItem>
                )}
              />
            </GlassCard>

            {/* Protected Attributes */}
            <GlassCard>
              <FormField
                control={form.control}
                name="protectedAttributes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Protected Attributes (Optional)</FormLabel>
                    <FormControl>
                      <ProtectedAttributesInput
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="e.g. gender, race, age, disability, religion"
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="mt-3 text-xs text-foreground/60">
                Add sensitive attributes to analyze for bias. Sent as JSON to the backend.
              </div>
            </GlassCard>
          </motion.div>

          {/* Submit */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlassCard>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isLoading || !hasFiles}
                className={cn(
                  'w-full py-3 bg-gradient-to-r from-accent-cyan to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2',
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Uploading to GCS...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Run Bias Analysis
                  </>
                )}
              </motion.button>
            </GlassCard>
          </motion.div>
        </form>
      </Form>
    </DashboardLayout>
  )
}
