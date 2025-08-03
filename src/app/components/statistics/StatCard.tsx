'use client';

import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  useTheme
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  MoreVert,
  InfoOutlined
} from '@mui/icons-material';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'flat';
    period?: string;
  };
  icon?: React.ReactNode;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  variant?: 'default' | 'outlined' | 'gradient';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  onClick?: () => void;
  onMenuClick?: () => void;
  tooltip?: string;
  prefix?: string;
  suffix?: string;
  precision?: number;
}

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  color = 'primary',
  variant = 'default',
  size = 'medium',
  loading = false,
  onClick,
  onMenuClick,
  tooltip,
  prefix = '',
  suffix = '',
  precision = 0
}: StatCardProps) {
  const theme = useTheme();

  const formatValue = (val: string | number) => {
    if (typeof val === 'number') {
      return `${prefix}${val.toLocaleString(undefined, {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision
      })}${suffix}`;
    }
    return `${prefix}${val}${suffix}`;
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    
    switch (trend.direction) {
      case 'up':
        return <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />;
      case 'down':
        return <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />;
      default:
        return <TrendingFlat sx={{ fontSize: 16, color: 'text.secondary' }} />;
    }
  };

  const getTrendColor = () => {
    if (!trend) return 'default';
    
    switch (trend.direction) {
      case 'up':
        return 'success';
      case 'down':
        return 'error';
      default:
        return 'default';
    }
  };

  const getCardStyles = () => {
    const baseStyles = {
      height: '100%',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'all 0.2s ease-in-out',
      '&:hover': onClick ? {
        transform: 'translateY(-2px)',
        boxShadow: theme.shadows[4]
      } : {}
    };

    if (variant === 'gradient') {
      return {
        ...baseStyles,
        background: `linear-gradient(135deg, ${theme.palette[color].main} 0%, ${theme.palette[color].dark} 100%)`,
        color: theme.palette[color].contrastText,
        '& .MuiTypography-root': {
          color: 'inherit'
        }
      };
    }

    if (variant === 'outlined') {
      return {
        ...baseStyles,
        border: `2px solid ${theme.palette[color].main}`,
        backgroundColor: 'transparent'
      };
    }

    return baseStyles;
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { p: 2 };
      case 'large':
        return { p: 4 };
      default:
        return { p: 3 };
    }
  };

  const getValueVariant = () => {
    switch (size) {
      case 'small':
        return 'h6';
      case 'large':
        return 'h3';
      default:
        return 'h4';
    }
  };

  if (loading) {
    return (
      <Card sx={getCardStyles()}>
        <CardContent sx={getSizeStyles()}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ width: '60%', height: 16, bgcolor: 'grey.300', borderRadius: 1 }} />
            {onMenuClick && (
              <IconButton size="small" disabled>
                <MoreVert />
              </IconButton>
            )}
          </Box>
          <Box sx={{ width: '80%', height: 32, bgcolor: 'grey.300', borderRadius: 1, mb: 1 }} />
          {subtitle && <Box sx={{ width: '40%', height: 12, bgcolor: 'grey.300', borderRadius: 1 }} />}
        </CardContent>
      </Card>
    );
  }

  const cardContent = (
    <Card sx={getCardStyles()} onClick={onClick}>
      <CardContent sx={getSizeStyles()}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {icon && (
              <Avatar
                sx={{
                  bgcolor: variant === 'gradient' ? 'rgba(255,255,255,0.2)' : `${color}.light`,
                  color: variant === 'gradient' ? 'inherit' : `${color}.main`,
                  width: size === 'small' ? 32 : size === 'large' ? 48 : 40,
                  height: size === 'small' ? 32 : size === 'large' ? 48 : 40
                }}
              >
                {icon}
              </Avatar>
            )}
            <Typography
              variant={size === 'small' ? 'body2' : 'subtitle1'}
              color={variant === 'gradient' ? 'inherit' : 'text.secondary'}
              fontWeight={500}
            >
              {title}
            </Typography>
            {tooltip && (
              <Tooltip title={tooltip}>
                <InfoOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            )}
          </Box>
          {onMenuClick && (
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); onMenuClick(); }}>
              <MoreVert />
            </IconButton>
          )}
        </Box>

        <Typography
          variant={getValueVariant()}
          fontWeight="bold"
          color={variant === 'gradient' ? 'inherit' : 'text.primary'}
          sx={{ mb: 1 }}
        >
          {formatValue(value)}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {subtitle && (
            <Typography
              variant="body2"
              color={variant === 'gradient' ? 'inherit' : 'text.secondary'}
            >
              {subtitle}
            </Typography>
          )}
          
          {trend && (
            <Chip
              icon={getTrendIcon()}
              label={`${trend.value > 0 ? '+' : ''}${trend.value}%${trend.period ? ` ${trend.period}` : ''}`}
              size="small"
              color={getTrendColor()}
              variant={variant === 'gradient' ? 'filled' : 'outlined'}
              sx={{
                bgcolor: variant === 'gradient' ? 'rgba(255,255,255,0.2)' : undefined,
                color: variant === 'gradient' ? 'inherit' : undefined
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );

  return cardContent;
}
