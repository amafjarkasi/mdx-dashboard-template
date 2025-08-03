'use client';

import React from 'react';
import {
  Badge as MuiBadge,
  Box,
  Typography,
  useTheme
} from '@mui/material';

export interface BadgeProps {
  children: React.ReactNode;
  content?: React.ReactNode;
  count?: number;
  max?: number;
  showZero?: boolean;
  dot?: boolean;
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
  variant?: 'standard' | 'dot';
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  size?: 'small' | 'medium' | 'large';
  overlap?: 'rectangular' | 'circular';
  invisible?: boolean;
  pulse?: boolean;
  offset?: [number, number];
}

export function Badge({
  children,
  content,
  count,
  max = 99,
  showZero = false,
  dot = false,
  color = 'error',
  variant = 'standard',
  position = 'top-right',
  size = 'medium',
  overlap = 'rectangular',
  invisible = false,
  pulse = false,
  offset
}: BadgeProps) {
  const theme = useTheme();

  const getBadgeContent = () => {
    if (dot || variant === 'dot') return undefined;
    if (content !== undefined) return content;
    if (count !== undefined) {
      if (count === 0 && !showZero) return undefined;
      return count > max ? `${max}+` : count;
    }
    return undefined;
  };

  const getAnchorOrigin = () => {
    switch (position) {
      case 'top-left':
        return { vertical: 'top' as const, horizontal: 'left' as const };
      case 'bottom-right':
        return { vertical: 'bottom' as const, horizontal: 'right' as const };
      case 'bottom-left':
        return { vertical: 'bottom' as const, horizontal: 'left' as const };
      default:
        return { vertical: 'top' as const, horizontal: 'right' as const };
    }
  };

  const getBadgeSize = () => {
    switch (size) {
      case 'small':
        return {
          width: 16,
          height: 16,
          fontSize: '0.625rem',
          minWidth: 16
        };
      case 'large':
        return {
          width: 24,
          height: 24,
          fontSize: '0.875rem',
          minWidth: 24
        };
      default:
        return {
          width: 20,
          height: 20,
          fontSize: '0.75rem',
          minWidth: 20
        };
    }
  };

  const badgeSize = getBadgeSize();
  const badgeContent = getBadgeContent();

  return (
    <MuiBadge
      badgeContent={badgeContent}
      color={color}
      variant={dot || variant === 'dot' ? 'dot' : 'standard'}
      anchorOrigin={getAnchorOrigin()}
      overlap={overlap}
      invisible={invisible}
      sx={{
        '& .MuiBadge-badge': {
          ...badgeSize,
          ...(offset && {
            transform: `translate(${offset[0]}px, ${offset[1]}px)`
          }),
          ...(pulse && {
            animation: 'badge-pulse 2s infinite',
            '@keyframes badge-pulse': {
              '0%': {
                transform: 'scale(1)',
                opacity: 1,
              },
              '50%': {
                transform: 'scale(1.1)',
                opacity: 0.8,
              },
              '100%': {
                transform: 'scale(1)',
                opacity: 1,
              },
            }
          })
        }
      }}
    >
      {children}
    </MuiBadge>
  );
}

// Specialized badge components
export interface StatusBadgeProps {
  status: 'online' | 'offline' | 'away' | 'busy';
  children: React.ReactNode;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
}

export function StatusBadge({
  status,
  children,
  size = 'medium',
  animated = true
}: StatusBadgeProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'online': return 'success';
      case 'offline': return 'error';
      case 'away': return 'warning';
      case 'busy': return 'error';
      default: return 'error';
    }
  };

  return (
    <Badge
      dot
      color={getStatusColor()}
      size={size}
      pulse={animated && status === 'online'}
    >
      {children}
    </Badge>
  );
}

export interface NotificationBadgeProps {
  count: number;
  children: React.ReactNode;
  max?: number;
  showZero?: boolean;
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
}

export function NotificationBadge({
  count,
  children,
  max = 99,
  showZero = false,
  size = 'medium',
  color = 'error'
}: NotificationBadgeProps) {
  return (
    <Badge
      count={count}
      max={max}
      showZero={showZero}
      size={size}
      color={color}
      pulse={count > 0}
    >
      {children}
    </Badge>
  );
}
