"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
  text?: string
}

export function LoadingSpinner({ size = "md", className, text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12"
  }

  return (
    <div className={cn("flex flex-col items-center justify-center space-y-2", className)}>
      <div className={cn(
        "animate-spin rounded-full border-2 border-gray-300 border-t-orange-600",
        sizeClasses[size]
      )} />
      {text && (
        <p className="text-sm text-gray-600">{text}</p>
      )}
    </div>
  )
}

interface SkeletonProps {
  className?: string
  lines?: number
}

export function Skeleton({ className, lines = 1 }: SkeletonProps) {
  return (
    <div className="space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "skeleton rounded-md",
            i === 0 ? "h-4 w-3/4" : i === lines - 1 ? "h-4 w-1/2" : "h-4 w-full",
            className
          )}
        />
      ))}
    </div>
  )
}

interface CardSkeletonProps {
  className?: string
}

export function CardSkeleton({ className }: CardSkeletonProps) {
  return (
    <div className={cn("border rounded-lg p-4 space-y-4", className)}>
      <div className="flex items-center space-x-4">
        <div className="skeleton h-12 w-12 rounded-full" />
        <div className="space-y-2 flex-1">
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
      </div>
      <div className="flex justify-between">
        <div className="skeleton h-8 w-20" />
        <div className="skeleton h-8 w-24" />
      </div>
    </div>
  )
}

interface TableSkeletonProps {
  rows?: number
  columns?: number
  className?: string
}

export function TableSkeleton({ rows = 5, columns = 4, className }: TableSkeletonProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="skeleton h-8 w-full" />
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className={cn(
                "skeleton h-8 flex-1",
                colIndex === 0 ? "w-1/4" : colIndex === columns - 1 ? "w-1/6" : "flex-1"
              )}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

// Optimized component for lazy loading
interface LazyLoadProps {
  children: React.ReactNode
  placeholder?: React.ReactNode
  className?: string
  offset?: number
}

export function LazyLoad({ 
  children, 
  placeholder, 
  className,
  offset = 100 
}: LazyLoadProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      {
        rootMargin: `${offset}px`
      }
    )

    const element = document.createElement('div')
    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [offset])

  return (
    <div className={className}>
      {isVisible ? children : placeholder || <div className="h-32 skeleton" />}
    </div>
  )
}