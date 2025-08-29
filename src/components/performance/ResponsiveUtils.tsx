"use client"

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface ResponsiveContainerProps {
  children: React.ReactNode
  className?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
}

export function ResponsiveContainer({ 
  children, 
  className, 
  maxWidth = 'lg' 
}: ResponsiveContainerProps) {
  const containerClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    '2xl': 'max-w-7xl',
    full: 'max-w-full'
  }

  return (
    <div className={cn(
      "w-full mx-auto px-4 sm:px-6 lg:px-8",
      containerClasses[maxWidth],
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveGridProps {
  children: React.ReactNode
  className?: string
  cols?: {
    default: number
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  gap?: number
}

export function ResponsiveGrid({ 
  children, 
  className, 
  cols = { default: 1 },
  gap = 4 
}: ResponsiveGridProps) {
  const gridClasses = [
    `grid-cols-${cols.default}`,
    cols.sm && `sm:grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
    `gap-${gap}`
  ].filter(Boolean).join(' ')

  return (
    <div className={cn("grid", gridClasses, className)}>
      {children}
    </div>
  )
}

interface ResponsiveTextProps {
  children: React.ReactNode
  className?: string
  variant?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'
  responsive?: boolean
}

export function ResponsiveText({ 
  children, 
  className, 
  variant = 'base',
  responsive = true 
}: ResponsiveTextProps) {
  const textClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
    '3xl': 'text-3xl',
    '4xl': 'text-4xl'
  }

  const responsiveClasses = responsive ? {
    xs: 'text-xs sm:text-sm md:text-base',
    sm: 'text-sm sm:text-base md:text-lg',
    base: 'text-base sm:text-lg md:text-xl',
    lg: 'text-lg sm:text-xl md:text-2xl',
    xl: 'text-xl sm:text-2xl md:text-3xl',
    '2xl': 'text-2xl sm:text-3xl md:text-4xl',
    '3xl': 'text-3xl sm:text-4xl md:text-5xl',
    '4xl': 'text-4xl sm:text-5xl md:text-6xl'
  } : textClasses

  return (
    <span className={cn(responsive ? responsiveClasses[variant] : textClasses[variant], className)}>
      {children}
    </span>
  )
}

interface ResponsiveVisibilityProps {
  children: React.ReactNode
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl'
  hide?: boolean
}

export function ResponsiveVisibility({ 
  children, 
  breakpoint = 'md',
  hide = false 
}: ResponsiveVisibilityProps) {
  const visibilityClass = hide 
    ? `hidden ${breakpoint}:block`
    : `block ${breakpoint}:hidden`

  return (
    <div className={visibilityClass}>
      {children}
    </div>
  )
}

// Hook for responsive breakpoints
export function useResponsive() {
  const [windowSize, setWindowSize] = useState({
    width: 0,
    height: 0,
  })

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    window.addEventListener("resize", handleResize)
    handleResize()

    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const breakpoints = {
    xs: windowSize.width < 640,
    sm: windowSize.width >= 640 && windowSize.width < 768,
    md: windowSize.width >= 768 && windowSize.width < 1024,
    lg: windowSize.width >= 1024 && windowSize.width < 1280,
    xl: windowSize.width >= 1280 && windowSize.width < 1536,
    '2xl': windowSize.width >= 1536,
  }

  return {
    windowSize,
    isMobile: windowSize.width < 768,
    isTablet: windowSize.width >= 768 && windowSize.width < 1024,
    isDesktop: windowSize.width >= 1024,
    ...breakpoints,
  }
}

// Component for touch-friendly interactions
interface TouchFriendlyProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

export function TouchFriendly({ 
  children, 
  className, 
  onClick 
}: TouchFriendlyProps) {
  return (
    <div
      className={cn(
        "touch-manipulation select-none",
        "active:scale-95 transition-transform duration-150",
        "min-h-[44px] min-w-[44px] flex items-center justify-center",
        className
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
    >
      {children}
    </div>
  )
}

// Component for safe area insets (mobile devices)
interface SafeAreaProps {
  children: React.ReactNode
  className?: string
  top?: boolean
  bottom?: boolean
  left?: boolean
  right?: boolean
}

export function SafeArea({ 
  children, 
  className, 
  top = true, 
  bottom = true, 
  left = true, 
  right = true 
}: SafeAreaProps) {
  const safeAreaClasses = [
    top && 'pt-safe-top',
    bottom && 'pb-safe-bottom',
    left && 'pl-safe-left',
    right && 'pr-safe-right'
  ].filter(Boolean).join(' ')

  return (
    <div className={cn(safeAreaClasses, className)}>
      {children}
    </div>
  )
}

// Add CSS custom properties for safe areas
const SafeAreaStyles = () => (
  <style jsx global>{`
    :root {
      --safe-top: env(safe-area-inset-top);
      --safe-bottom: env(safe-area-inset-bottom);
      --safe-left: env(safe-area-inset-left);
      --safe-right: env(safe-area-inset-right);
    }
    
    .pt-safe-top { padding-top: env(safe-area-inset-top); }
    .pb-safe-bottom { padding-bottom: env(safe-area-inset-bottom); }
    .pl-safe-left { padding-left: env(safe-area-inset-left); }
    .pr-safe-right { padding-right: env(safe-area-inset-right); }
  `}</style>
)