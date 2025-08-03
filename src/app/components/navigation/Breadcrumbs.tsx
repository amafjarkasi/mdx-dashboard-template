'use client';

import React from 'react';
import {
  Breadcrumbs as MuiBreadcrumbs,
  Link,
  Typography,
  Box,
  Chip,
  useTheme
} from '@mui/material';
import {
  NavigateNext,
  Home,
  ChevronRight
} from '@mui/icons-material';
import NextLink from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  maxItems?: number;
  showHome?: boolean;
  homeHref?: string;
  variant?: 'default' | 'outlined' | 'contained';
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'inherit';
}

export function Breadcrumbs({
  items,
  separator = <NavigateNext fontSize="small" />,
  maxItems = 8,
  showHome = true,
  homeHref = '/',
  variant = 'default',
  size = 'medium',
  color = 'inherit'
}: BreadcrumbsProps) {
  const theme = useTheme();

  const getTextVariant = () => {
    switch (size) {
      case 'small': return 'caption';
      case 'large': return 'body1';
      default: return 'body2';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small': return 16;
      case 'large': return 24;
      default: return 20;
    }
  };

  const renderBreadcrumbItem = (item: BreadcrumbItem, index: number, isLast: boolean) => {
    const content = (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {item.icon && (
          <Box sx={{ display: 'flex', fontSize: getIconSize() }}>
            {item.icon}
          </Box>
        )}
        <Typography
          variant={getTextVariant()}
          color={isLast || item.active ? 'text.primary' : 'text.secondary'}
          sx={{
            fontWeight: isLast || item.active ? 500 : 400,
            textDecoration: 'none'
          }}
        >
          {item.label}
        </Typography>
      </Box>
    );

    if (variant === 'contained' || variant === 'outlined') {
      return (
        <Chip
          key={index}
          label={content}
          variant={variant === 'outlined' ? 'outlined' : 'filled'}
          size={size}
          color={isLast || item.active ? (color === 'inherit' ? 'default' : color as any) : 'default'}
          disabled={item.disabled}
          component={item.href && !item.disabled ? NextLink : 'div'}
          href={item.href && !item.disabled ? item.href : undefined}
          clickable={!!item.href && !item.disabled}
          sx={{
            '& .MuiChip-label': {
              px: 1
            },
            textDecoration: 'none'
          }}
        />
      );
    }

    if (item.href && !item.disabled && !isLast && !item.active) {
      return (
        <Link
          key={index}
          component={NextLink}
          href={item.href}
          underline="hover"
          color="inherit"
          sx={{
            display: 'flex',
            alignItems: 'center',
            textDecoration: 'none',
            '&:hover': {
              color: theme.palette.primary.main
            }
          }}
        >
          {content}
        </Link>
      );
    }

    return (
      <Box key={index} sx={{ display: 'flex', alignItems: 'center' }}>
        {content}
      </Box>
    );
  };

  const allItems = showHome 
    ? [{ label: 'Home', href: homeHref, icon: <Home sx={{ fontSize: getIconSize() }} /> }, ...items]
    : items;

  if (variant === 'contained' || variant === 'outlined') {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {allItems.map((item, index) => 
          renderBreadcrumbItem(item, index, index === allItems.length - 1)
        )}
      </Box>
    );
  }

  return (
    <MuiBreadcrumbs
      separator={separator}
      maxItems={maxItems}
      sx={{
        '& .MuiBreadcrumbs-separator': {
          color: 'text.secondary',
          mx: 0.5
        }
      }}
    >
      {allItems.map((item, index) => 
        renderBreadcrumbItem(item, index, index === allItems.length - 1)
      )}
    </MuiBreadcrumbs>
  );
}
