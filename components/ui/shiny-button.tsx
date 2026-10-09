"use client"

import type React from "react"
import "./shiny-button.css"

interface ShinyButtonProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  type?: "button" | "submit" | "reset"
  disabled?: boolean
  ariaLabel?: string
}

export function ShinyButton({
  children,
  onClick,
  className = "",
  type = "button",
  disabled = false,
  ariaLabel,
}: ShinyButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`shiny-cta ${className}`}
      onClick={onClick}
    >
      <span>{children}</span>
    </button>
  )
}
