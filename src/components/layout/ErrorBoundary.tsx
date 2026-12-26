import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/** Catches render errors per route so one broken module never blanks the app. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ProSound] UI error', error, info.componentStack);
  }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto mt-16 max-w-lg px-4">
        <div className="panel p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-danger/40 bg-danger/10 text-danger">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold">Something went wrong</h2>
          <p className="mt-2 text-sm text-muted">This module hit an unexpected error. Your saved data is safe.</p>
          <pre className="mt-4 max-h-32 overflow-auto rounded-lg bg-surface-2 p-3 text-left font-mono text-xs text-danger">{this.state.error.message}</pre>
          <button
            onClick={() => this.setState({ error: null })}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-line bg-surface-3 px-4 py-2 text-sm hover:border-accent/50"
          >
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
        </div>
      </div>
    );
  }
}
