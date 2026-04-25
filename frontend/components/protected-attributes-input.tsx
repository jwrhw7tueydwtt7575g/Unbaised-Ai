'use client'

import React, { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { ProtectedAttribute } from '@/lib/upload-types'

interface ProtectedAttributesInputProps {
  value: ProtectedAttribute[]
  onChange: (attributes: ProtectedAttribute[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
}

/**
 * Component for managing protected attributes as tags/chips
 * Allows adding, removing, and managing sensitive attributes
 */
export const ProtectedAttributesInput = React.forwardRef<
  HTMLDivElement,
  ProtectedAttributesInputProps
>(
  (
    {
      value = [],
      onChange,
      placeholder = 'e.g. gender, race, age, disability',
      error,
      disabled = false,
    },
    ref,
  ) => {
    const [input, setInput] = useState('')
    const [isFocused, setIsFocused] = useState(false)

    const handleAddAttribute = () => {
      const trimmedInput = input.trim()

      if (!trimmedInput) return

      // Check if attribute already exists
      if (value.some((attr) => attr.name.toLowerCase() === trimmedInput.toLowerCase())) {
        return
      }

      const newAttribute: ProtectedAttribute = {
        id: `attr-${Date.now()}-${Math.random()}`,
        name: trimmedInput,
      }

      onChange([...value, newAttribute])
      setInput('')
    }

    const handleRemoveAttribute = (id: string) => {
      onChange(value.filter((attr) => attr.id !== id))
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleAddAttribute()
      } else if (e.key === ',' || e.key === ';') {
        e.preventDefault()
        handleAddAttribute()
      }
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault()
      const text = e.clipboardData.getData('text')
      const items = text.split(/[,;]/).map((item) => item.trim())

      const newAttributes = items
        .filter(
          (item) =>
            item &&
            !value.some((attr) => attr.name.toLowerCase() === item.toLowerCase()),
        )
        .map((item) => ({
          id: `attr-${Date.now()}-${Math.random()}`,
          name: item,
        }))

      if (newAttributes.length > 0) {
        onChange([...value, ...newAttributes])
      }
    }

    return (
      <div ref={ref} className="space-y-3">
        {/* Header with title and count */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground/80">
            Protected Attributes
            <span className="text-xs font-normal text-foreground/50 ml-2">(Optional)</span>
          </label>
          <span className="text-xs font-medium text-foreground/60 bg-foreground/5 px-2.5 py-1 rounded-full">
            {value.length} added
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-foreground/60 leading-relaxed">
          Add sensitive attributes to analyze for bias (e.g., gender, race, age, disability, religion)
        </p>

        {/* Input area with tags */}
        <div
          className={cn(
            'rounded-lg border-2 transition-colors',
            isFocused ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-border',
            error ? 'border-destructive bg-destructive/5' : '',
            disabled ? 'opacity-50 cursor-not-allowed bg-foreground/5' : '',
          )}
        >
          <div className="flex flex-wrap gap-2 p-4">
            <AnimatePresence mode="popLayout">
              {value.map((attribute) => (
                <motion.div
                  key={attribute.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                >
                  <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 text-sm font-medium text-foreground">
                    <span className="text-xs font-semibold">{attribute.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttribute(attribute.id)}
                      disabled={disabled}
                      className="ml-1 rounded-full hover:bg-foreground/20 p-1 transition-colors disabled:cursor-not-allowed hover:scale-110"
                      aria-label={`Remove ${attribute.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="flex-1 min-w-[150px]">
              <Input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="Type attribute name..."
                disabled={disabled}
                className="border-0 bg-transparent focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 text-foreground placeholder:text-foreground/40 h-auto w-full"
              />
            </div>
          </div>
        </div>

        {/* Helper text and error messages */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-foreground/50">
            {value.length === 0 ? (
              <>Press <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-foreground/10 rounded border border-foreground/20">Enter</kbd>, <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-foreground/10 rounded border border-foreground/20">,</kbd> or <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-foreground/10 rounded border border-foreground/20">;</kbd> to add</>
            ) : (
              <>✓ {value.length} attribute{value.length !== 1 ? 's' : ''} selected{input && ' • Keep typing to add more'}</>
            )}
          </span>
          {error && (
            <span className="text-xs text-destructive font-medium flex items-center gap-1">
              ✕ {error}
            </span>
          )}
        </div>
      </div>
    )
  },
)

ProtectedAttributesInput.displayName = 'ProtectedAttributesInput'
