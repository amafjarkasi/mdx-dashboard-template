'use client';

import React from 'react';
import {
  Box,
  CircularProgress,
  LinearProgress,
  Skeleton,
  Typography,
  Card,
  CardContent,
  Grid,
  Fade,
  Backdrop
} from '@mui/material';
import { keyframes } from '@mui/system';

// Pulse animation for skeleton loading
const pulse = keyframes`
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  100% {
    opacity: 1;
  }
`;

// Shimmer animation
const shimmer = keyframes`
  0% {
    background-position: -468px 0;
  }
  100% {
    background-position: 468px 0;
  }
`;

interface LoadingSpinnerProps {
  size?: number;
  message?: string;
  overlay?: boolean;
}

export function LoadingSpinner({ size = 40, message, overlay = false }: LoadingSpinnerProps) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        p: 3
      }}
    >
      <CircularProgress size={size} />
      {message && (
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );

  if (overlay) {
    return (
      <Backdrop open sx={{ zIndex: 1300, color: 'common.white' }}>
        {content}
      </Backdrop>
    );
  }

  return content;
}

interface ProgressBarProps {
  value?: number;
  message?: string;
  variant?: 'determinate' | 'indeterminate';
}

export function ProgressBar({ value, message, variant = 'indeterminate' }: ProgressBarProps) {
  return (
    <Box sx={{ width: '100%', p: 2 }}>
      <LinearProgress 
        variant={variant} 
        value={value} 
        sx={{ mb: 1, height: 8, borderRadius: 4 }}
      />
      {message && (
        <Typography variant="body2" color="text.secondary" align="center">
          {message}
          {variant === 'determinate' && value !== undefined && ` (${Math.round(value)}%)`}
        </Typography>
      )}
    </Box>
  );
}

export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <Card>
      <CardContent>
        <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" width="100%" height={height} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Skeleton variant="text" width="20%" />
          <Skeleton variant="text" width="20%" />
          <Skeleton variant="text" width="20%" />
        </Box>
      </CardContent>
    </Card>
  );
}

export function MetricCardSkeleton() {
  return (
    <Card>
      <CardContent>
        <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="40%" height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="30%" height={20} />
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} variant="text" width="100%" height={32} />
        ))}
      </Box>
      
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Box key={rowIndex} sx={{ display: 'flex', gap: 2, mb: 1 }}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} variant="text" width="100%" height={24} />
          ))}
        </Box>
      ))}
    </Box>
  );
}

export function DashboardSkeleton() {
  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Skeleton variant="text" width="30%" height={40} sx={{ mb: 3 }} />
      
      {/* Metrics Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <MetricCardSkeleton />
          </Grid>
        ))}
      </Grid>
      
      {/* Charts Row */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <ChartSkeleton height={400} />
        </Grid>
        <Grid item xs={12} md={4}>
          <ChartSkeleton height={400} />
        </Grid>
      </Grid>
    </Box>
  );
}

interface ShimmerLoadingProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: number;
}

export function ShimmerLoading({ 
  width = '100%', 
  height = 20, 
  borderRadius = 4 
}: ShimmerLoadingProps) {
  return (
    <Box
      sx={{
        width,
        height,
        borderRadius,
        background: `linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)`,
        backgroundSize: '400% 100%',
        animation: `${shimmer} 1.2s ease-in-out infinite`
      }}
    />
  );
}

interface PulseLoadingProps {
  children: React.ReactNode;
  loading?: boolean;
}

export function PulseLoading({ children, loading = true }: PulseLoadingProps) {
  return (
    <Box
      sx={{
        animation: loading ? `${pulse} 1.5s ease-in-out infinite` : 'none'
      }}
    >
      {children}
    </Box>
  );
}

interface LazyLoadingProps {
  children: React.ReactNode;
  loading?: boolean;
  fallback?: React.ReactNode;
  delay?: number;
}

export function LazyLoading({ 
  children, 
  loading = false, 
  fallback = <LoadingSpinner />,
  delay = 200 
}: LazyLoadingProps) {
  const [showFallback, setShowFallback] = React.useState(false);

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (loading) {
      timer = setTimeout(() => {
        setShowFallback(true);
      }, delay);
    } else {
      setShowFallback(false);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loading, delay]);

  if (loading && showFallback) {
    return <Fade in>{fallback as React.ReactElement}</Fade>;
  }

  if (loading) {
    return null; // Don't show anything during delay
  }

  return <Fade in>{children as React.ReactElement}</Fade>;
}

// Specialized loading states for different content types
export function ContentLoading({ type }: { type: 'chart' | 'table' | 'metrics' | 'dashboard' }) {
  switch (type) {
    case 'chart':
      return <ChartSkeleton />;
    case 'table':
      return <TableSkeleton />;
    case 'metrics':
      return <MetricCardSkeleton />;
    case 'dashboard':
      return <DashboardSkeleton />;
    default:
      return <LoadingSpinner />;
  }
}

// Loading state with retry functionality
interface LoadingWithRetryProps {
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
  children: React.ReactNode;
  loadingComponent?: React.ReactNode;
}

export function LoadingWithRetry({
  loading,
  error,
  onRetry,
  children,
  loadingComponent = <LoadingSpinner />
}: LoadingWithRetryProps) {
  if (loading) {
    return <>{loadingComponent}</>;
  }

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
          textAlign: 'center'
        }}
      >
        <Typography variant="h6" color="error" gutterBottom>
          Something went wrong
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {error}
        </Typography>
        {onRetry && (
          <button onClick={onRetry}>
            Try Again
          </button>
        )}
      </Box>
    );
  }

  return <>{children}</>;
}
