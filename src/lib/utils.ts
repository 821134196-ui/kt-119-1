import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number, decimals = 2) {
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatPercent(num: number, decimals = 2) {
  return `${(num * 100).toFixed(decimals)}%`
}

export function formatHours(hours: number) {
  if (hours < 24) {
    return `${hours.toFixed(1)}小时`
  }
  const days = Math.floor(hours / 24)
  const remain = hours % 24
  return remain > 0 ? `${days}天${remain.toFixed(0)}小时` : `${days}天`
}
