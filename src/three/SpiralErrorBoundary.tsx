import { Component, type ErrorInfo, type ReactNode } from 'react'

interface SpiralErrorBoundaryProps {
  children: ReactNode
}

interface SpiralErrorBoundaryState {
  hasError: boolean
}

export default class SpiralErrorBoundary extends Component<SpiralErrorBoundaryProps, SpiralErrorBoundaryState> {
  state: SpiralErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SpiralErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Spiral canvas failed to render.', error, errorInfo)
  }

  render() {
    return this.state.hasError ? null : this.props.children
  }
}
