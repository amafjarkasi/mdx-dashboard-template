'use client';

import React from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  CircularProgress,
  Card,
  CardContent,
  useTheme
} from '@mui/material';

export interface ProgressIndicatorProps {
  value: number;
  max?: number;
  label?: string;
  variant?: 'linear' | 'circular';
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  showValue?: boolean;
  showPercentage?: boolean;
  thickness?: number;
  height?: number;
  animated?: boolean;
  gradient?: boolean;
  segments?: Array<{ value: number; color: string; label?: string }>;
  card?: boolean;
}

export function ProgressIndicator({
  value,
  max = 100,
  label,
  variant = 'linear',
  size = 'medium',
  color = 'primary',
  showValue = true,
  showPercentage = true,
  thickness = 4,
  height = 8,
  animated = true,
  gradient = false,
  segments,
  card = false
}: ProgressIndicatorProps) {
  const theme = useTheme();
  
  const percentage = Math.min((value / max) * 100, 100);
  
  const getCircularSize = () => {
    switch (size) {
      case 'small': return 60;
      case 'large': return 120;
      default: return 80;
    }
  };

  const getLinearHeight = () => {
    switch (size) {
      case 'small': return height * 0.75;
      case 'large': return height * 1.5;
      default: return height;
    }
  };

  const getGradientId = () => `gradient-${color}-${Math.random().toString(36).substr(2, 9)}`;

  const renderLinearProgress = () => {
    if (segments) {
      return (
        <Box sx={{ position: 'relative', width: '100%' }}>
          <Box
            sx={{
              width: '100%',
              height: getLinearHeight(),
              bgcolor: 'grey.200',
              borderRadius: getLinearHeight() / 2,
              overflow: 'hidden',
              position: 'relative'
            }}
          >
            {segments.map((segment, index) => {
              const segmentWidth = (segment.value / max) * 100;
              const leftOffset = segments
                .slice(0, index)
                .reduce((acc, s) => acc + (s.value / max) * 100, 0);
              
              return (
                <Box
                  key={index}
                  sx={{
                    position: 'absolute',
                    left: `${leftOffset}%`,
                    width: `${segmentWidth}%`,
                    height: '100%',
                    bgcolor: segment.color,
                    transition: animated ? 'all 0.3s ease-in-out' : 'none'
                  }}
                />
              );
            })}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            {segments.map((segment, index) => (
              <Typography key={index} variant="caption" color="text.secondary">
                {segment.label}
              </Typography>
            ))}
          </Box>
        </Box>
      );
    }

    const gradientId = gradient ? getGradientId() : undefined;

    return (
      <Box sx={{ position: 'relative', width: '100%' }}>
        {gradient && (
          <svg width="0" height="0">
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={theme.palette[color].light} />
                <stop offset="100%" stopColor={theme.palette[color].main} />
              </linearGradient>
            </defs>
          </svg>
        )}
        <LinearProgress
          variant="determinate"
          value={percentage}
          sx={{
            height: getLinearHeight(),
            borderRadius: getLinearHeight() / 2,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: getLinearHeight() / 2,
              bgcolor: gradient ? `url(#${gradientId})` : undefined,
              transition: animated ? 'transform 0.3s ease-in-out' : 'none'
            }
          }}
          color={gradient ? undefined : color}
        />
      </Box>
    );
  };

  const renderCircularProgress = () => {
    const circularSize = getCircularSize();
    
    return (
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={circularSize}
          thickness={thickness}
          sx={{
            color: 'grey.200',
            position: 'absolute'
          }}
        />
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={circularSize}
          thickness={thickness}
          color={color}
          sx={{
            '& .MuiCircularProgress-circle': {
              transition: animated ? 'stroke-dashoffset 0.3s ease-in-out' : 'none'
            }
          }}
        />
        {(showValue || showPercentage) && (
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column'
            }}
          >
            {showValue && (
              <Typography
                variant={size === 'small' ? 'caption' : size === 'large' ? 'h6' : 'body2'}
                component="div"
                color="text.primary"
                fontWeight="bold"
              >
                {value}
              </Typography>
            )}
            {showPercentage && (
              <Typography
                variant="caption"
                component="div"
                color="text.secondary"
              >
                {`${Math.round(percentage)}%`}
              </Typography>
            )}
          </Box>
        )}
      </Box>
    );
  };

  const progressElement = (
    <Box>
      {label && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" color="text.primary" fontWeight={500}>
            {label}
          </Typography>
          {variant === 'linear' && (showValue || showPercentage) && (
            <Typography variant="body2" color="text.secondary">
              {showValue && showPercentage ? `${value} (${Math.round(percentage)}%)` :
               showValue ? value :
               `${Math.round(percentage)}%`}
            </Typography>
          )}
        </Box>
      )}
      
      {variant === 'circular' ? renderCircularProgress() : renderLinearProgress()}
    </Box>
  );

  if (card) {
    return (
      <Card>
        <CardContent>
          {progressElement}
        </CardContent>
      </Card>
    );
  }

  return progressElement;
}
