import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error boundary to catch and handle React errors gracefully
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application Error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-6">
          <div className="max-w-2xl w-full space-y-8 animate-in zoom-in-95 fade-in duration-500">
            
            {/* Error Icon */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-orange-500 rounded-full blur-2xl opacity-50 animate-pulse" />
                <div className="relative w-32 h-32 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl">
                  <AlertTriangle className="w-20 h-20 text-white" strokeWidth={2.5} />
                </div>
              </div>
            </div>

            {/* Error Message */}
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                Oops! Something Went Wrong
              </h1>
              <p className="text-lg text-slate-700 font-medium leading-relaxed max-w-lg mx-auto">
                Don't worry - your progress has been saved. Try refreshing the page or contact support if the problem persists.
              </p>
            </div>

            {/* Error Details (development only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-slate-900 rounded-2xl p-6 text-left overflow-auto max-h-64">
                <p className="text-red-400 font-mono text-sm mb-2 font-bold">
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <pre className="text-slate-400 font-mono text-xs overflow-auto">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={this.handleReset}
                className="
                  flex items-center justify-center gap-2 px-8 py-4
                  bg-gradient-to-r from-red-600 to-orange-600
                  text-white rounded-xl font-black uppercase tracking-wider text-sm
                  shadow-lg hover:shadow-xl hover:scale-105
                  transition-all duration-300
                "
              >
                <RefreshCw className="w-5 h-5" />
                Try Again
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="
                  flex items-center justify-center gap-2 px-8 py-4
                  bg-white border-2 border-slate-200 hover:border-slate-300
                  text-slate-700 rounded-xl font-bold uppercase tracking-wider text-sm
                  shadow-lg hover:shadow-xl hover:scale-105
                  transition-all duration-300
                "
              >
                <Home className="w-5 h-5" />
                Go Home
              </button>
            </div>

            {/* Support Info */}
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-slate-200 shadow-xl p-6">
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider mb-3">
                Need Help?
              </h3>
              <p className="text-sm text-slate-600 font-medium mb-4">
                If you continue experiencing issues, please contact our support team:
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
                <a
                  href="mailto:support@example.com"
                  className="text-blue-600 hover:text-blue-700 font-bold underline"
                >
                  support@example.com
                </a>
                <span className="hidden sm:block text-slate-300">|</span>
                <a
                  href="tel:+18005551234"
                  className="text-blue-600 hover:text-blue-700 font-bold underline"
                >
                  (800) 555-1234
                </a>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
