"use client"

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface PerformanceOptimizerProps {
  children: React.ReactNode
  className?: string
  lowEndMode?: boolean
}

export default function PerformanceOptimizer({ 
  children, 
  className, 
  lowEndMode = false 
}: PerformanceOptimizerProps) {
  const [isLowEndDevice, setIsLowEndDevice] = useState(lowEndMode)
  const [isSlowConnection, setIsSlowConnection] = useState(false)
  const [hasReducedMotion, setHasReducedMotion] = useState(false)

  useEffect(() => {
    // Detect low-end devices
    const checkDeviceCapabilities = () => {
      // Check hardware concurrency
      const isLowEnd = 
        (navigator.hardwareConcurrency || 4) <= 4 ||
        (navigator as any).deviceMemory <= 2 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      
      setIsLowEndDevice(isLowEnd)

      // Check connection speed
      if ('connection' in navigator) {
        const connection = (navigator as any).connection
        const isSlow = 
          connection?.effectiveType?.includes('2g') ||
          connection?.saveData ||
          connection?.downlink < 1
        
        setIsSlowConnection(isSlow)
      }

      // Check for reduced motion preference
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setHasReducedMotion(prefersReducedMotion)
    }

    checkDeviceCapabilities()

    // Listen for connection changes
    if ('connection' in navigator) {
      const connection = (navigator as any).connection
      const handleConnectionChange = () => {
        const isSlow = 
          connection?.effectiveType?.includes('2g') ||
          connection?.saveData ||
          connection?.downlink < 1
        setIsSlowConnection(isSlow)
      }

      connection.addEventListener('change', handleConnectionChange)
      return () => connection.removeEventListener('change', handleConnectionChange)
    }

    // Listen for reduced motion changes
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setHasReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleMotionChange)
    return () => mediaQuery.removeEventListener('change', handleMotionChange)
  }, [])

  // Apply performance optimizations
  const optimizedChildren = isLowEndDevice || isSlowConnection ? (
    <div className={cn("performance-optimized", className)}>
      {children}
    </div>
  ) : (
    <div className={cn("full-featured", className)}>
      {children}
    </div>
  )

  return (
    <>
      {optimizedChildren}
      
      {/* Inject performance-based CSS classes */}
      <style jsx global>{`
        .performance-optimized * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
        
        ${hasReducedMotion ? `
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        ` : ''}
        
        ${isSlowConnection ? `
          img {
            content-visibility: auto;
          }
          
          .lazy-load {
            content-visibility: auto;
            contain-intrinsic-size: 300px;
          }
        ` : ''}
      `}</style>
    </>
  )
}

// Hook for performance monitoring
export function usePerformanceMonitoring() {
  const [metrics, setMetrics] = useState({
    lcp: 0,
    fid: 0,
    cls: 0,
    fcp: 0,
    ttfb: 0
  })

  useEffect(() => {
    if ('performance' in window) {
      // Measure First Contentful Paint
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach((entry) => {
          if (entry.name === 'first-contentful-paint') {
            setMetrics(prev => ({ ...prev, fcp: entry.startTime }))
          }
        })
      })
      observer.observe({ entryTypes: ['paint'] })

      // Measure Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        setMetrics(prev => ({ ...prev, lcp: lastEntry.startTime }))
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })

      // Measure Cumulative Layout Shift
      let clsValue = 0
      const clsObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (!entry.hadRecentInput) {
            clsValue += (entry as any).value
            setMetrics(prev => ({ ...prev, cls: clsValue }))
          }
        })
      })
      clsObserver.observe({ entryTypes: ['layout-shift'] })

      // Measure Time to First Byte
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      if (navigation) {
        setMetrics(prev => ({ ...prev, ttfb: navigation.responseStart - navigation.requestStart }))
      }
    }

    // Cleanup
    return () => {
      if ('PerformanceObserver' in window) {
        // Observers will be automatically garbage collected
      }
    }
  }, [])

  return metrics
}

// Component for lazy loading images
interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  placeholder?: string
  threshold?: number
}

export function LazyImage({ 
  src, 
  alt, 
  placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af'%3ELoading...%3C/text%3E%3C/svg%3E",
  threshold = 0.1,
  className,
  ...props 
}: LazyImageProps) {
  const [imageSrc, setImageSrc] = useState(placeholder)
  const [imageRef, setImageRef] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    if (!imageRef) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setImageSrc(src)
          observer.unobserve(entry.target)
        }
      },
      { threshold }
    )

    observer.observe(imageRef)

    return () => {
      if (imageRef) {
        observer.unobserve(imageRef)
      }
    }
  }, [src, threshold, imageRef])

  return (
    <img
      ref={setImageRef}
      src={imageSrc}
      alt={alt}
      className={cn("transition-opacity duration-300", className)}
      loading="lazy"
      {...props}
    />
  )
}