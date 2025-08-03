'use client';

import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Avatar,
  Tooltip,
  useTheme
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Warning,
  Info,
  RadioButtonUnchecked,
  Schedule,
  Sync,
  Pause,
  Stop
} from '@mui/icons-material';

export interface StatusIndicatorProps {
  status: 'success' | 'error' | 'warning' | 'info' | 'pending' | 'loading' | 'paused' | 'stopped' | 'neutral';
  label?: string;
  description?: string;
  variant?: 'dot' | 'chip' | 'badge' | 'icon' | 'text';
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
  showIcon?: boolean;
  showLabel?: boolean;
  tooltip?: string;
  onClick?: () => void;
}

export function StatusIndicator({
  status,
  label,
  description,
  variant = 'chip',
  size = 'medium',
  animated = false,
  showIcon = true,
  showLabel = true,
  tooltip,
  onClick
}: StatusIndicatorProps) {
  const theme = useTheme();

  const getStatusConfig = () => {
    switch (status) {
      case 'success':
        return {
          color: theme.palette.success.main,
          backgroundColor: theme.palette.success.light,
          icon: <CheckCircle />,
          chipColor: 'success' as const,
          defaultLabel: 'Success'
        };
      case 'error':
        return {
          color: theme.palette.error.main,
          backgroundColor: theme.palette.error.light,
          icon: <Error />,
          chipColor: 'error' as const,
          defaultLabel: 'Error'
        };
      case 'warning':
        return {
          color: theme.palette.warning.main,
          backgroundColor: theme.palette.warning.light,
          icon: <Warning />,
          chipColor: 'warning' as const,
          defaultLabel: 'Warning'
        };
      case 'info':
        return {
          color: theme.palette.info.main,
          backgroundColor: theme.palette.info.light,
          icon: <Info />,
          chipColor: 'info' as const,
          defaultLabel: 'Info'
        };
      case 'pending':
        return {
          color: theme.palette.grey[600],
          backgroundColor: theme.palette.grey[200],
          icon: <Schedule />,
          chipColor: 'default' as const,
          defaultLabel: 'Pending'
        };
      case 'loading':
        return {
          color: theme.palette.primary.main,
          backgroundColor: theme.palette.primary.light,
          icon: <Sync />,
          chipColor: 'primary' as const,
          defaultLabel: 'Loading'
        };
      case 'paused':
        return {
          color: theme.palette.warning.main,
          backgroundColor: theme.palette.warning.light,
          icon: <Pause />,
          chipColor: 'warning' as const,
          defaultLabel: 'Paused'
        };
      case 'stopped':
        return {
          color: theme.palette.error.main,
          backgroundColor: theme.palette.error.light,
          icon: <Stop />,
          chipColor: 'error' as const,
          defaultLabel: 'Stopped'
        };
      default:
        return {
          color: theme.palette.grey[500],
          backgroundColor: theme.palette.grey[100],
          icon: <RadioButtonUnchecked />,
          chipColor: 'default' as const,
          defaultLabel: 'Neutral'
        };
    }
  };

  const config = getStatusConfig();
  const displayLabel = label || config.defaultLabel;

  const getDotSize = () => {
    switch (size) {
      case 'small': return 8;
      case 'large': return 16;
      default: return 12;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small': return 16;
      case 'large': return 32;
      default: return 24;
    }
  };

  const renderDot = () => (
    <Box
      sx={{
        width: getDotSize(),
        height: getDotSize(),
        borderRadius: '50%',
        backgroundColor: config.color,
        display: 'inline-block',
        ...(animated && status === 'loading' && {
          animation: 'pulse 2s infinite'
        }),
        '@keyframes pulse': {
          '0%': {
            opacity: 1,
          },
          '50%': {
            opacity: 0.5,
          },
          '100%': {
            opacity: 1,
          },
        }
      }}
    />
  );

  const renderChip = () => (
    <Chip
      icon={showIcon ? React.cloneElement(config.icon, { 
        sx: { 
          fontSize: getIconSize(),
          ...(animated && status === 'loading' && {
            animation: 'spin 2s linear infinite'
          }),
          '@keyframes spin': {
            '0%': { transform: 'rotate(0deg)' },
            '100%': { transform: 'rotate(360deg)' }
          }
        } 
      }) : undefined}
      label={showLabel ? displayLabel : ''}
      color={config.chipColor}
      size={size}
      variant="filled"
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default'
      }}
    />
  );

  const renderBadge = () => (
    <Avatar
      sx={{
        width: getIconSize() + 8,
        height: getIconSize() + 8,
        backgroundColor: config.backgroundColor,
        color: config.color,
        cursor: onClick ? 'pointer' : 'default'
      }}
      onClick={onClick}
    >
      {React.cloneElement(config.icon, { 
        sx: { 
          fontSize: getIconSize() * 0.7,
          ...(animated && status === 'loading' && {
            animation: 'spin 2s linear infinite'
          })
        } 
      })}
    </Avatar>
  );

  const renderIcon = () => (
    <Box
      sx={{
        color: config.color,
        display: 'flex',
        alignItems: 'center',
        cursor: onClick ? 'pointer' : 'default'
      }}
      onClick={onClick}
    >
      {React.cloneElement(config.icon, { 
        sx: { 
          fontSize: getIconSize(),
          ...(animated && status === 'loading' && {
            animation: 'spin 2s linear infinite'
          })
        } 
      })}
    </Box>
  );

  const renderText = () => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        cursor: onClick ? 'pointer' : 'default'
      }}
      onClick={onClick}
    >
      {showIcon && renderDot()}
      {showLabel && (
        <Box>
          <Typography
            variant={size === 'small' ? 'caption' : size === 'large' ? 'body1' : 'body2'}
            color={config.color}
            fontWeight={500}
          >
            {displayLabel}
          </Typography>
          {description && (
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
            >
              {description}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );

  const renderIndicator = () => {
    switch (variant) {
      case 'dot': return renderDot();
      case 'chip': return renderChip();
      case 'badge': return renderBadge();
      case 'icon': return renderIcon();
      case 'text': return renderText();
      default: return renderChip();
    }
  };

  const indicator = renderIndicator();

  if (tooltip) {
    return (
      <Tooltip title={tooltip}>
        <Box component="span">
          {indicator}
        </Box>
      </Tooltip>
    );
  }

  return indicator;
}
