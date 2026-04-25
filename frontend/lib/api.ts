/**
 * API client for communicating with the FastAPI backend
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'

// ── JSON API ──────────────────────────────────────────────────────

export async function apiGet<T = unknown>(path: string, idToken?: string): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    }
    if (idToken) {
        headers['Authorization'] = `Bearer ${idToken}`
    }

    const res = await fetch(`${BACKEND_URL}${path}`, {
        method: 'GET',
        headers,
    })

    const data = await res.json()

    if (!res.ok) {
        throw new Error(data?.detail || data?.error || `Request failed (${res.status})`)
    }

    return data as T
}

export async function apiPost<T = unknown>(
    path: string,
    body: Record<string, unknown>,
    idToken?: string
): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    }
    if (idToken) {
        headers['Authorization'] = `Bearer ${idToken}`
    }

    const res = await fetch(`${BACKEND_URL}${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
    })

    const data = await res.json()

    if (!res.ok) {
        // FastAPI returns { detail: string } for errors
        throw new Error(data?.detail || data?.error || `Request failed (${res.status})`)
    }

    return data as T
}

// ── Multipart Upload ──────────────────────────────────────────────

export async function apiUpload(formData: FormData, idToken?: string): Promise<UploadApiResponse> {
    const headers: Record<string, string> = {}
    if (idToken) {
        headers['Authorization'] = `Bearer ${idToken}`
    }

    const res = await fetch(`${BACKEND_URL}/api/upload`, {
        method: 'POST',
        headers,
        body: formData,
    })

    const data = await res.json()

    if (!res.ok) {
        throw new Error(data?.detail || data?.error || `Upload failed (${res.status})`)
    }

    return data as UploadApiResponse
}

// ── Types ────────────────────────────────────────────────────────

export interface AuthApiResponse {
    success: boolean
    user: {
        uid: string
        email: string
        name: string
        company?: string
        idToken?: string
        refreshToken?: string
        expiresIn?: string
        loginCount?: number
        createdAt?: number | string | null
    }
}

export interface UploadApiResponse {
    success: boolean
    upload_id: string
    user_id: string
    domain: string
    protected_attributes: Array<{ id: string; name: string; description?: string }>
    uploads: {
        model?: FileUploadResult
        data?: FileUploadResult
    }
    timestamp: string
    message: string
}

export interface FileUploadResult {
    gcs_path: string
    bucket: string
    filename: string
    file_type: string
    size: number
    content_type: string
    uploaded_at: string
    gs_uri: string
}
