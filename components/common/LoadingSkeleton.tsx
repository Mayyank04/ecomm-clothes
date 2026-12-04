"use client"

import { cn } from "@/lib/utils"

interface LoadingSkeletonProps {
  className?: string
  variant?: "text" | "circular" | "rectangular"
  width?: string | number
  height?: string | number
}

export function LoadingSkeleton({
  className,
  variant = "text",
  width,
  height,
}: LoadingSkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse bg-muted rounded",
        variant === "circular" && "rounded-full",
        variant === "rectangular" && "rounded-lg",
        className
      )}
      style={{
        width: width ? (typeof width === "number" ? `${width}px` : width) : undefined,
        height: height ? (typeof height === "number" ? `${height}px` : height) : undefined,
      }}
    />
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <LoadingSkeleton variant="rectangular" className="aspect-[3/4] w-full" />
      <LoadingSkeleton variant="text" width="75%" />
      <LoadingSkeleton variant="text" width="50%" />
      <LoadingSkeleton variant="text" width="25%" />
    </div>
  )
}

export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 animate-pulse">
      <LoadingSkeleton variant="rectangular" className="h-24 w-24 flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <LoadingSkeleton variant="text" width="80%" />
        <LoadingSkeleton variant="text" width="60%" />
        <LoadingSkeleton variant="text" width="40%" />
        <div className="flex items-center gap-4">
          <LoadingSkeleton variant="rectangular" width="80px" height="36px" />
          <LoadingSkeleton variant="text" width="60px" />
        </div>
      </div>
    </div>
  )
}

export function CheckoutSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 md:grid-cols-2">
        <LoadingSkeleton variant="text" width="100%" />
        <LoadingSkeleton variant="text" width="100%" />
        <LoadingSkeleton variant="text" className="md:col-span-2" />
        <LoadingSkeleton variant="text" className="md:col-span-2" />
        <LoadingSkeleton variant="text" />
        <LoadingSkeleton variant="text" />
        <LoadingSkeleton variant="text" className="md:col-span-2" />
      </div>
      <LoadingSkeleton variant="rectangular" className="h-64 w-full" />
    </div>
  )
}

export function OrderSummarySkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <LoadingSkeleton variant="text" width="60%" />
      <LoadingSkeleton variant="text" width="40%" />
      <LoadingSkeleton variant="text" width="60%" />
      <LoadingSkeleton variant="text" width="40%" />
      <LoadingSkeleton variant="text" width="80%" height="1px" className="mt-4 border-t" />
      <LoadingSkeleton variant="text" width="50%" className="text-lg font-bold" />
    </div>
  )
}