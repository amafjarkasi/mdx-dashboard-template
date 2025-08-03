'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Collapse,
  IconButton,
  Alert,
  AlertTitle,
  Chip
} from '@mui/material';
import {
  Error as ErrorIcon,
  Refresh,
  ExpandMore,
  ExpandLess,
  BugReport,
  Home
} from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showDetails?: boolean;
  level?: 'page' | 'component' | 'widget';
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
  errorId: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      errorId: ''
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      errorId: Math.random().toString(36).substr(2, 9)
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo
    });

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Call custom error handler
    this.props.onError?.(error, errorInfo);

    // In production, you might want to send this to an error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Example: Sentry.captureException(error, { extra: errorInfo });
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      errorId: ''
    });
  };

  handleToggleDetails = () => {
    this.setState(prevState => ({
      showDetails: !prevState.showDetails
    }));
  };

  handleReportBug = () => {
    const { error, errorInfo, errorId } = this.state;
    const errorReport = {
      errorId,
      message: error?.message,
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // In a real app, you'd send this to your bug tracking system
    console.log('Bug report:', errorReport);
    
    // For demo purposes, copy to clipboard
    navigator.clipboard.writeText(JSON.stringify(errorReport, null, 2));
    alert('Error report copied to clipboard');
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { level = 'component' } = this.props;
      const { error, errorInfo, showDetails, errorId } = this.state;

      // Different error UI based on level
      if (level === 'page') {
        return (
          <Box
            sx={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 3,
              backgroundColor: 'background.default'
            }}
          >
            <Card sx={{ maxWidth: 600, width: '100%' }}>
              <CardContent sx={{ textAlign: 'center', p: 4 }}>
                <ErrorIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
                <Typography variant="h4" gutterBottom>
                  Oops! Something went wrong
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  We're sorry, but something unexpected happened. Please try refreshing the page.
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<Refresh />}
                    onClick={() => window.location.reload()}
                  >
                    Refresh Page
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Home />}
                    onClick={() => window.location.href = '/'}
                  >
                    Go Home
                  </Button>
                </Box>

                <Chip
                  label={`Error ID: ${errorId}`}
                  size="small"
                  variant="outlined"
                  sx={{ mb: 2 }}
                />

                {process.env.NODE_ENV === 'development' && (
                  <Box>
                    <Button
                      size="small"
                      onClick={this.handleToggleDetails}
                      endIcon={showDetails ? <ExpandLess /> : <ExpandMore />}
                    >
                      {showDetails ? 'Hide' : 'Show'} Error Details
                    </Button>
                    
                    <Collapse in={showDetails}>
                      <Alert severity="error" sx={{ mt: 2, textAlign: 'left' }}>
                        <AlertTitle>Error Details</AlertTitle>
                        <Typography variant="body2" component="pre" sx={{ fontSize: '0.8rem', overflow: 'auto' }}>
                          {error?.message}
                          {'\n\n'}
                          {error?.stack}
                          {errorInfo?.componentStack && (
                            <>
                              {'\n\nComponent Stack:'}
                              {errorInfo.componentStack}
                            </>
                          )}
                        </Typography>
                      </Alert>
                    </Collapse>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        );
      }

      if (level === 'widget') {
        return (
          <Card sx={{ minHeight: 200 }}>
            <CardContent
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                p: 3
              }}
            >
              <ErrorIcon sx={{ fontSize: 32, color: 'error.main', mb: 1 }} />
              <Typography variant="subtitle2" gutterBottom>
                Widget Error
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                This widget encountered an error
              </Typography>
              <Button size="small" onClick={this.handleRetry} startIcon={<Refresh />}>
                Retry
              </Button>
            </CardContent>
          </Card>
        );
      }

      // Default component level error
      return (
        <Alert
          severity="error"
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              {process.env.NODE_ENV === 'development' && (
                <IconButton
                  size="small"
                  onClick={this.handleReportBug}
                  title="Report Bug"
                >
                  <BugReport />
                </IconButton>
              )}
              <IconButton size="small" onClick={this.handleRetry} title="Retry">
                <Refresh />
              </IconButton>
              <IconButton
                size="small"
                onClick={this.handleToggleDetails}
                title={showDetails ? 'Hide Details' : 'Show Details'}
              >
                {showDetails ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Box>
          }
        >
          <AlertTitle>Component Error</AlertTitle>
          Something went wrong in this component.
          
          <Collapse in={showDetails}>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" component="pre" sx={{ fontSize: '0.8rem' }}>
                {error?.message}
              </Typography>
              {process.env.NODE_ENV === 'development' && error?.stack && (
                <Typography variant="caption" component="pre" sx={{ fontSize: '0.7rem', mt: 1 }}>
                  {error.stack}
                </Typography>
              )}
            </Box>
          </Collapse>
        </Alert>
      );
    }

    return this.props.children;
  }
}

// HOC for wrapping components with error boundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

// Hook for error handling in functional components
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const handleError = React.useCallback((error: Error) => {
    setError(error);
  }, []);

  React.useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);

  return { handleError, resetError };
}
