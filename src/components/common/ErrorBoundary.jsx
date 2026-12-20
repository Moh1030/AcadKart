import React from 'react';
import { RefreshCw } from 'lucide-react';
import { BrandTile, BrandWordmark } from '@/components/layout/Header/Logo';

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
          <BrandTile size="lg" className="shadow-hard mb-3" />
          <BrandWordmark className="text-2xl mb-6" />
          <h1 className="font-display text-4xl text-plum mb-2">Something went wrong</h1>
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
