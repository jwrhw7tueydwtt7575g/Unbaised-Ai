'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Mail, Lock, User, Building2, Eye, EyeOff, ArrowRight, Check, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

export default function SignupPage() {
  const router = useRouter()
  const { signup } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    company: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  // Ensure component only renders on client
  useEffect(() => {
    setMounted(true)
  }, [])

  const passwordValidation = {
    length: formData.password.length >= 8,
    hasUpper: /[A-Z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password),
    matches: formData.password === formData.confirmPassword && formData.password !== '',
  }

  const isValid =
    formData.fullName &&
    formData.email &&
    formData.company &&
    passwordValidation.length &&
    passwordValidation.hasUpper &&
    passwordValidation.hasNumber &&
    passwordValidation.matches &&
    agreedToTerms

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isValid) {
      setError('Please complete all fields and meet password requirements')
      return
    }

    setIsLoading(true)
    try {
      await signup(formData.fullName, formData.email, formData.company, formData.password)
      router.push('/')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  } as const

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  }

  return (
    <>
      {!mounted ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full border-2 border-cyan-500 border-t-violet-500 animate-spin mx-auto mb-4" />
            <p className="text-foreground/60">Loading...</p>
          </div>
        </div>
      ) : (
        <div className="min-h-screen flex items-center justify-center relative py-12">
      <motion.div
        className="w-full max-w-md px-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <motion.div className="inline-block mb-4" whileHover={{ rotate: 5, scale: 1.05 }}>
            <div className="w-12 h-12 rounded bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">⚖️</span>
            </div>
          </motion.div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400 mb-2">
            Join Unbiased AI
          </h1>
          <p className="text-foreground/60">Create your account and start detecting bias</p>
        </motion.div>

        {/* Signup Card */}
        <motion.div variants={itemVariants} className="glass-morphism p-8 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <motion.div animate={{ scale: focusedField === 'fullName' ? 1.02 : 1 }}>
              <label className="text-sm font-semibold text-foreground/80 block mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('fullName')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3 bg-input border border-border rounded outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 text-foreground placeholder-foreground/40"
                />
              </div>
            </motion.div>

            {/* Email */}
            <motion.div animate={{ scale: focusedField === 'email' ? 1.02 : 1 }}>
              <label className="text-sm font-semibold text-foreground/80 block mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="you@company.com"
                  className="w-full pl-11 pr-4 py-3 bg-input border border-border rounded outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 text-foreground placeholder-foreground/40"
                />
              </div>
            </motion.div>

            {/* Company */}
            <motion.div animate={{ scale: focusedField === 'company' ? 1.02 : 1 }}>
              <label className="text-sm font-semibold text-foreground/80 block mb-2">Company / Organization</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-violet-400/60" />
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('company')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Your Company Inc."
                  className="w-full pl-11 pr-4 py-3 bg-input border border-border rounded outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all duration-300 text-foreground placeholder-foreground/40"
                />
              </div>
            </motion.div>

            {/* Password */}
            <motion.div animate={{ scale: focusedField === 'password' ? 1.02 : 1 }}>
              <label className="text-sm font-semibold text-foreground/80 block mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400/60" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-12 py-3 bg-input border border-border rounded outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all duration-300 text-foreground placeholder-foreground/40"
                />
                <motion.button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/70 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </motion.button>
              </div>
            </motion.div>

            {/* Password Requirements */}
            <motion.div className="space-y-2 px-4 py-3 rounded bg-foreground/5 border border-border/30">
              <p className="text-xs font-semibold text-foreground/70 uppercase">Password requirements:</p>
              <div className="space-y-1">
                <PasswordRequirement met={passwordValidation.length} label="At least 8 characters" />
                <PasswordRequirement met={passwordValidation.hasUpper} label="One uppercase letter" />
                <PasswordRequirement met={passwordValidation.hasNumber} label="One number" />
              </div>
            </motion.div>

            {/* Confirm Password */}
            <motion.div animate={{ scale: focusedField === 'confirmPassword' ? 1.02 : 1 }}>
              <label className="text-sm font-semibold text-foreground/80 block mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400/60" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-12 py-3 bg-input border border-border rounded outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all duration-300 text-foreground placeholder-foreground/40"
                />
                <motion.button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/70 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </motion.button>
              </div>
              {formData.confirmPassword && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-2 flex items-center gap-2 text-sm"
                >
                  {passwordValidation.matches ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-green-500">Passwords match</span>
                    </>
                  ) : (
                    <>
                      <X className="w-4 h-4 text-red-500" />
                      <span className="text-red-500">Passwords don&apos;t match</span>
                    </>
                  )}
                </motion.div>
              )}
            </motion.div>

            {/* Error */}
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: error ? 1 : 0, height: error ? 'auto' : 0 }}
              className="text-red-400 text-sm font-medium overflow-hidden"
            >
              {error}
            </motion.div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer group py-2">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-4 h-4 rounded border border-border bg-input accent-violet-500 mt-1 flex-shrink-0"
              />
              <span className="text-sm text-foreground/70 group-hover:text-foreground transition-colors">
                I agree to the{' '}
                <Link href="/terms" className="text-violet-400 hover:text-violet-300 font-medium">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-violet-400 hover:text-violet-300 font-medium">
                  Privacy Policy
                </Link>
              </span>
            </label>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={isLoading || !isValid}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-600 hover:to-violet-600 disabled:from-foreground/30 disabled:to-foreground/30 text-white font-bold rounded transition-all duration-300 flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <motion.div
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Sign In Link */}
        <motion.div variants={itemVariants} className="text-center">
          <p className="text-foreground/70">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 transition-all"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </motion.div>
        </div>
      )}
    </>
  )
}

function PasswordRequirement({ met, label }: { met: boolean; label: string }) {
  return (
    <motion.div
      className="flex items-center gap-2 text-xs"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
    >
      {met ? (
        <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
      ) : (
        <X className="w-4 h-4 text-foreground/30 flex-shrink-0" />
      )}
      <span className={met ? 'text-green-500' : 'text-foreground/50'}>{label}</span>
    </motion.div>
  )
}
