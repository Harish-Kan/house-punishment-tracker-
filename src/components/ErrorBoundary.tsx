// Shows a readable error instead of a blank white page if a component crashes.

import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-lg p-8 text-center">
        <div className="text-5xl">💥</div>
        <h1 className="mt-2 text-xl font-bold">Something broke</h1>
        <p className="mt-2 break-words font-mono text-sm text-rose-700">{this.state.error.message}</p>
        <button className="sf-btn solid mt-4" onClick={() => window.location.reload()}>
          Reload the page
        </button>
      </div>
    );
  }
}
