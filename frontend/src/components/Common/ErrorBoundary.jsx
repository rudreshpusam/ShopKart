import React from 'react'
import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo })
    console.error('Error caught by boundary:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="card max-w-md w-full p-8 text-center">
            <div className="mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <FiAlertTriangle className="text-red-600" size={40} />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-ink-800 mb-2">
              Oops! Something went wrong
            </h2>
            
            <p className="text-ink-600 mb-6">
              We're sorry for the inconvenience. Please try refreshing the page.
            </p>

            {this.state.error && (
              <div className="bg-ink-100 p-4 rounded-xl mb-6 text-left">
                <p className="text-sm font-semibold text-red-600 mb-1">Error:</p>
                <p className="text-sm text-ink-700 break-all">
                  {this.state.error.toString()}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReload}
                className="btn btn-primary w-full"
              >
                <FiRefreshCw />
                <span>Refresh Page</span>
              </button>
              
              <button
                onClick={this.handleReset}
                className="btn btn-secondary w-full"
              >
                Try Again
              </button>
            </div>

            <p className="text-sm text-ink-500 mt-6">
              If the problem persists, please contact our support team.
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary