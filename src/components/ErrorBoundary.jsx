import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    // Hard reload if needed
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: 'var(--bg-0)',
          padding: '2rem',
          fontFamily: 'var(--font-base)',
        }}>
          <div style={{
            maxWidth: 520,
            padding: '2rem',
            background: 'var(--bg-1)',
            border: '1px solid var(--red-dim)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <AlertCircle size={32} color="var(--red)" />
              <h1 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                Something went wrong
              </h1>
            </div>

            <p style={{
              color: 'var(--text-secondary)',
              marginBottom: '1.5rem',
              lineHeight: 1.6,
            }}>
              TurboETL encountered an unexpected error. Try reloading the page or clearing your data.
            </p>

            {this.state.error && (
              <div style={{
                background: 'var(--bg-2)',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                fontFamily: 'monospace',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                maxHeight: '150px',
                overflowY: 'auto',
                border: '1px solid rgba(255, 0, 0, 0.1)',
              }}>
                <strong style={{ color: 'var(--red)' }}>Error: </strong>
                {this.state.error.toString()}
                {this.state.errorInfo && (
                  <>
                    <br /><br />
                    <strong>Stack:</strong>
                    <br />
                    {this.state.errorInfo.componentStack}
                  </>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={this.handleReset}
                style={{
                  flex: 1,
                  padding: '0.75rem 1rem',
                  background: 'var(--cyan)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => e.target.style.background = 'var(--cyan-bright)'}
                onMouseLeave={(e) => e.target.style.background = 'var(--cyan)'}
              >
                <RotateCcw size={16} />
                Reload App
              </button>
              <button
                onClick={() => window.location.href = '/'}
                style={{
                  flex: 1,
                  padding: '0.75rem 1rem',
                  background: 'var(--bg-2)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => e.target.style.background = 'var(--bg-3)'}
                onMouseLeave={(e) => e.target.style.background = 'var(--bg-2)'}
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
