import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Hirakanjee Route ErrorBoundary caught an error:', error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onGoHome === 'function') {
      this.props.onGoHome();
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#/';
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="page-content"
          style={{
            maxWidth: '640px',
            margin: '48px auto',
            textAlign: 'center',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '32px 24px',
            boxShadow: 'var(--shadow-card)',
          }}
          role="alert"
        >
          <h2 style={{ marginBottom: '10px', color: 'var(--text-primary)' }}>
            Something went wrong loading this view
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.5 }}>
            {this.state.errorMessage}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={this.handleRetry}>
              Retry
            </button>
            <button type="button" className="btn btn-secondary" onClick={this.handleGoHome}>
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
