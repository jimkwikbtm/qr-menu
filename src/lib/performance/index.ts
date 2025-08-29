// Performance monitoring utilities for low-end hosting optimization

export interface PerformanceMetrics {
  loadTime: number
  firstContentfulPaint: number
  largestContentfulPaint: number
  firstInputDelay: number
  cumulativeLayoutShift: number
  timeToInteractive: number
}

// Measure page load performance
export function measurePageLoad(): PerformanceMetrics {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  const paintEntries = performance.getEntriesByType('paint')
  
  const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint')?.startTime || 0
  const lcp = paintEntries.find(entry => entry.name === 'largest-contentful-paint')?.startTime || 0
  
  return {
    loadTime: navigation.loadEventEnd - navigation.fetchStart,
    firstContentfulPaint: fcp,
    largestContentfulPaint: lcp,
    firstInputDelay: 0, // Would need First Input Delay API
    cumulativeLayoutShift: 0, // Would need Layout Instability API
    timeToInteractive: navigation.domInteractive - navigation.fetchStart
  }
}

// Debounce function for performance optimization
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Throttle function for performance optimization
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// Lazy load images with intersection observer
export function setupLazyLoading() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return
  }

  const imageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement
          const src = img.dataset.src
          if (src) {
            img.src = src
            img.removeAttribute('data-src')
            observer.unobserve(img)
          }
        }
      })
    },
    {
      rootMargin: '50px 0px',
      threshold: 0.01
    }
  )

  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img)
  })
}

// Optimize scroll performance
export function optimizeScroll(callback: () => void) {
  let ticking = false
  
  return () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        callback()
        ticking = false
      })
      ticking = true
    }
  }
}

// Memory usage monitoring
export function getMemoryUsage(): {
  used: number
  total: number
  percentage: number
} | null {
  if (typeof window === 'undefined' || !('performance' in window) || !('memory' in performance)) {
    return null
  }

  const memory = (performance as any).memory
  return {
    used: Math.round(memory.usedJSHeapSize / 1048576), // Convert to MB
    total: Math.round(memory.totalJSHeapSize / 1048576),
    percentage: Math.round((memory.usedJSHeapSize / memory.totalJSHeapSize) * 100)
  }
}

// Network information for adaptive loading
export function getNetworkInfo(): {
  effectiveType?: string
  downlink?: number
  rtt?: number
  saveData?: boolean
} | null {
  if (typeof navigator === 'undefined' || !('connection' in navigator)) {
    return null
  }

  const connection = (navigator as any).connection
  return {
    effectiveType: connection.effectiveType,
    downlink: connection.downlink,
    rtt: connection.rtt,
    saveData: connection.saveData
  }
}

// Adaptive loading based on network and device
export function shouldOptimizeForLowEnd(): boolean {
  const networkInfo = getNetworkInfo()
  const memoryInfo = getMemoryUsage()
  
  // Check if slow network
  if (networkInfo) {
    if (networkInfo.saveData || 
        networkInfo.effectiveType === 'slow-2g' || 
        networkInfo.effectiveType === '2g' ||
        networkInfo.downlink < 1) {
      return true
    }
  }
  
  // Check if low memory
  if (memoryInfo && memoryInfo.percentage > 80) {
    return true
  }
  
  return false
}

// Cache management utilities
export class CacheManager {
  private prefix: string
  
  constructor(prefix: string = 'qr_menu_') {
    this.prefix = prefix
  }
  
  set(key: string, data: any, ttl: number = 3600000): void {
    try {
      const item = {
        data,
        timestamp: Date.now(),
        ttl
      }
      localStorage.setItem(this.prefix + key, JSON.stringify(item))
    } catch (error) {
      console.warn('Failed to cache data:', error)
    }
  }
  
  get(key: string): any | null {
    try {
      const item = localStorage.getItem(this.prefix + key)
      if (!item) return null
      
      const parsed = JSON.parse(item)
      const now = Date.now()
      
      if (now - parsed.timestamp > parsed.ttl) {
        localStorage.removeItem(this.prefix + key)
        return null
      }
      
      return parsed.data
    } catch (error) {
      console.warn('Failed to retrieve cached data:', error)
      return null
    }
  }
  
  remove(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key)
    } catch (error) {
      console.warn('Failed to remove cached data:', error)
    }
  }
  
  clear(): void {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key)
        }
      })
    } catch (error) {
      console.warn('Failed to clear cache:', error)
    }
  }
}

// Initialize performance optimizations
export function initializePerformanceOptimizations(): void {
  if (typeof window === 'undefined') return
  
  // Setup lazy loading
  setupLazyLoading()
  
  // Optimize scroll events
  let scrollTimeout: NodeJS.Timeout
  window.addEventListener('scroll', () => {
    if (scrollTimeout) {
      window.cancelAnimationFrame(scrollTimeout as any)
    }
    scrollTimeout = requestAnimationFrame(() => {
      // Handle scroll events efficiently
    })
  }, { passive: true })
  
  // Monitor performance
  if ('PerformanceObserver' in window) {
    try {
      // Observe layout shifts
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          // Handle Cumulative Layout Shift
          console.log('CLS:', entry)
        }
      })
      clsObserver.observe({ entryTypes: ['layout-shift'] })
      
      // Observe largest contentful paint
      const lcpObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          // Handle Largest Contentful Paint
          console.log('LCP:', entry)
        }
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })
    } catch (error) {
      console.warn('Performance observation not supported:', error)
    }
  }
}

// Export singleton cache manager
export const cacheManager = new CacheManager()