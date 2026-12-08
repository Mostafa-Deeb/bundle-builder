import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react'
import { clearSavedSystem } from '../../state/persistence'
import styles from './ErrorBoundary.module.css'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
  /** Changing it remounts the children, so the app starts fresh after a reset. */
  attempt: number
}

/**
 * Shows a friendly screen instead of a blank page when rendering throws.
 * Error boundaries still have to be class components in React 19.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, attempt: 0 }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this is where an error-reporting service (e.g. Sentry) would be called.
    console.error('Bundle builder crashed:', error, info.componentStack)
  }

  private reset = () => this.setState((s) => ({ error: null, attempt: s.attempt + 1 }))

  private startOver = () => {
    clearSavedSystem()
    this.reset()
  }

  render() {
    if (!this.state.error) return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>

    return (
      <div className={styles.screen} role="alert">
        <h1 className={styles.title}>Something went wrong</h1>
        <p className={styles.text}>
          We couldn’t load your security system. Try again, or start over with the recommended system.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={this.reset}>
            Try again
          </button>
          <button type="button" className={styles.secondary} onClick={this.startOver}>
            Start over
          </button>
        </div>
      </div>
    )
  }
}
