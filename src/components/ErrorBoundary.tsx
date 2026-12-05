import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08191D] text-[#F5FAFA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-3xl p-8 bg-[#102B30] border border-[#29494D] space-y-4">
            <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#68C9CD]">
              Application Notice
            </p>
            <h1 className="font-display text-2xl font-bold">
              Something interrupted this view.
            </h1>
            <p className="text-sm text-[#9DBABC] leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
