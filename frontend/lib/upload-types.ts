/**
 * Upload types and API interfaces for model, data, and protected attributes
 */

export type TaskDomain = 'hiring' | 'loan' | 'healthcare' | 'other'

export interface ProtectedAttribute {
  id: string
  name: string
  description?: string
}

export interface UploadFileConfig {
  type: 'model' | 'data'
  file: File
  name: string
  size: number
  format: string
}

export interface UploadPayload {
  domain: TaskDomain
  model?: UploadFileConfig
  data?: UploadFileConfig
  protectedAttributes: ProtectedAttribute[]
  metadata?: {
    description?: string
    tags?: string[]
  }
}

export interface UploadResponse {
  success: boolean
  uploadId: string
  domain: TaskDomain
  modelId?: string
  dataId?: string
  protectedAttributes: ProtectedAttribute[]
  message?: string
  timestamp: string
}

export interface UploadError {
  error: string
  code: string
  details?: Record<string, string>
}

/**
 * Validation constants
 */
export const SUPPORTED_FILE_FORMATS = ['csv', 'json', 'pkl', 'h5', 'parquet']
export const MAX_FILE_SIZE = 500 * 1024 * 1024 // 500MB
export const DOMAIN_OPTIONS: { label: string; value: TaskDomain }[] = [
  { label: 'Hiring', value: 'hiring' },
  { label: 'Loan Approval', value: 'loan' },
  { label: 'Healthcare', value: 'healthcare' },
  { label: 'Other', value: 'other' },
]
