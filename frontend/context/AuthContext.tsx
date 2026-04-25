'use client'

/**
 * AuthContext — provides Firebase auth state + backend user info across the app
 *
 * Flow:
 *   Signup → backend creates Firebase user + Firestore record → Firebase Client SDK signs in
 *   Login  → backend verifies password via Firebase REST API → returns real idToken
 *            frontend also signs in via Firebase Client SDK for onAuthStateChanged
 */

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
    useCallback,
} from 'react'
import {
    User as FirebaseUser,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    getIdToken,
} from 'firebase/auth'
import { auth as firebaseAuth, firebaseAvailable } from '@/lib/firebase'
import { apiPost, apiGet, AuthApiResponse } from '@/lib/api'

// ── Types ────────────────────────────────────────────────────────

interface UserProfileResponse {
    success: boolean
    user: {
        uid: string
        email: string
        name: string
        company?: string
        loginCount?: number
    }
}

interface AuthUser {
    uid: string
    email: string
    name: string
    company?: string
    idToken: string
    loginCount?: number
}

interface AuthContextValue {
    user: AuthUser | null
    firebaseUser: FirebaseUser | null
    loading: boolean
    error: string | null
    login: (email: string, password: string) => Promise<void>
    signup: (name: string, email: string, company: string, password: string) => Promise<void>
    logout: () => Promise<void>
    clearError: () => void
}

// ── Context ──────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
    return ctx
}

// ── Provider ─────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
    const [user, setUser] = useState<AuthUser | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Hydrate user state from Firebase session on page load / reload
    // Falls back gracefully if Firebase is not available
    useEffect(() => {
        if (!firebaseAvailable || !firebaseAuth) {
            // Firebase not initialized - use backend API only
            setLoading(false)
            return
        }

        const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
            if (fbUser) {
                setFirebaseUser(fbUser)
                try {
                    const idToken = await getIdToken(fbUser, /* forceRefresh */ false)
                    let name = fbUser.displayName ?? ''

                    // If displayName is missing, try to fetch it from the backend
                    if (!name) {
                        try {
                            const profile = await apiGet<UserProfileResponse>(`/api/users/${fbUser.uid}`, idToken)
                            if (profile.success && profile.user.name) {
                                name = profile.user.name
                            }
                        } catch (err) {
                            console.warn('Failed to fetch user profile from backend', err)
                        }
                    }

                    setUser({
                        uid: fbUser.uid,
                        email: fbUser.email ?? '',
                        name: name,
                        idToken,
                    })
                } catch {
                    // Token refresh failed — user needs to re-login
                    setUser(null)
                    setFirebaseUser(null)
                }
            } else {
                setFirebaseUser(null)
                setUser(null)
            }
            setLoading(false)
        })

        return () => unsubscribe()
    }, [])

    // ── login ──────────────────────────────────────────────────────
    const login = useCallback(async (email: string, password: string) => {
        setError(null)
        setLoading(true)
        try {
            // Call backend (updates lastLogin / loginCount in Firestore)
            const backendRes = await apiPost<AuthApiResponse>('/api/auth/login', { email, password })

            // Try to sign in via Firebase Client SDK if available
            if (firebaseAvailable && firebaseAuth) {
                try {
                    await signInWithEmailAndPassword(firebaseAuth, email, password)
                    const fbUser = firebaseAuth.currentUser!
                    const idToken = await getIdToken(fbUser, true)

                    const userName = fbUser.displayName || (backendRes.user ? backendRes.user.name : '') || '';
                    setUser({
                        uid: fbUser.uid,
                        email: fbUser.email ?? email,
                        name: userName,
                        idToken,
                        loginCount: backendRes.user.loginCount,
                    })
                } catch (fbError) {
                    console.warn('Firebase login failed, using backend tokens', fbError)
                    // Use backend response tokens instead
                    setUser({
                        uid: backendRes.user.uid,
                        email: email,
                        name: backendRes.user.name ?? '',
                        idToken: backendRes.user.idToken ?? '',
                        loginCount: backendRes.user.loginCount,
                    })
                }
            } else {
                // Firebase not available - use backend response directly
                setUser({
                    uid: backendRes.user.uid,
                    email: email,
                    name: backendRes.user.name ?? '',
                    idToken: backendRes.user.idToken ?? '',
                    loginCount: backendRes.user.loginCount,
                })
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Login failed'
            setError(msg)
            throw new Error(msg)
        } finally {
            setLoading(false)
        }
    }, [])

    // ── signup ─────────────────────────────────────────────────────
    const signup = useCallback(
        async (name: string, email: string, company: string, password: string) => {
            setError(null)
            setLoading(true)
            try {
                // Backend creates Firebase Auth user + Firestore record
                const backendRes = await apiPost<AuthApiResponse>('/api/auth/signup', {
                    name,
                    email,
                    password,
                    company,
                })

                // Try to sign in locally with Firebase Client SDK if available
                if (firebaseAvailable && firebaseAuth) {
                    try {
                        await signInWithEmailAndPassword(firebaseAuth, email, password)
                        const fbUser = firebaseAuth.currentUser!
                        const idToken = await getIdToken(fbUser, true)

                        setUser({
                            uid: fbUser.uid,
                            email: fbUser.email ?? email,
                            name: fbUser.displayName ?? name,
                            company,
                            idToken,
                            loginCount: 0,
                        })
                    } catch (fbError) {
                        console.warn('Firebase signup login failed, using backend tokens', fbError)
                        // Use backend response tokens instead
                        setUser({
                            uid: backendRes.user.uid,
                            email: email,
                            name: name,
                            company,
                            idToken: backendRes.user.idToken ?? '',
                            loginCount: 0,
                        })
                    }
                } else {
                    // Firebase not available - use backend response directly
                    setUser({
                        uid: backendRes.user.uid,
                        email: email,
                        name: name,
                        company,
                        idToken: backendRes.user.idToken ?? '',
                        loginCount: 0,
                    })
                }
            } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : 'Signup failed'
                setError(msg)
                throw new Error(msg)
            } finally {
                setLoading(false)
            }
        },
        []
    )

    // ── logout ─────────────────────────────────────────────────────
    const logout = useCallback(async () => {
        setError(null)
        try {
            await apiPost('/api/auth/logout', {}).catch(() => { }) // best-effort
            if (firebaseAvailable && firebaseAuth) {
                await firebaseSignOut(firebaseAuth).catch(() => { })
            }
            setUser(null)
            setFirebaseUser(null)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Logout failed'
            setError(msg)
        }
    }, [])

    const clearError = useCallback(() => setError(null), [])

    return (
        <AuthContext.Provider
            value={{ user, firebaseUser, loading, error, login, signup, logout, clearError }}
        >
            {children}
        </AuthContext.Provider>
    )
}
