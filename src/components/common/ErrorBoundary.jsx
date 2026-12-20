import React from 'react';
import { Store, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 rounded-[12px] bg-plum border-[1.5px] border-plum shadow-hard flex items-center justify-center mb-6">
            <Store className="w-7 h-7 text-cream" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-plum mb-2">Something went wrong</h1>
          <p className="text-body-sm text-plum/70 max-w-md mb-8">
            An unexpected error occurred. Don't worry, your data is safe. Try refreshing the page to continue.
          </p>
          <button
            onClick={this.handleReload}
            className="btn-primary rounded-full px-6 py-3"
          >
            <RefreshCw className="w-4 h-4" strokeWidth={1.75} />
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
