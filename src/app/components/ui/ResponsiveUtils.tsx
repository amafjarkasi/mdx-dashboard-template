'use client';

import React, { useState, useEffect } from 'react';
import { useTheme, useMediaQuery, Box, Container, Grid, Hidden } from '@mui/material';
import type { Breakpoint } from '@mui/material/styles';

// Hook for responsive breakpoints
export function useBreakpoint() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const isLarge = useMediaQuery(theme.breakpoints.up('lg'));
  const isXLarge = useMediaQuery(theme.breakpoints.up('xl'));

  return {
    isMobile,
    isTablet,
    isDesktop,
    isLarge,
    isXLarge,
    current: isMobile ? 'mobile' : isTablet ? 'tablet' : isDesktop ? 'desktop' : 'large'
  };
}

// Hook for window dimensions
export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    }

    window.addEventListener('resize', handleResize);
    handleResize(); // Set initial size

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
}

// Responsive container component
interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: Breakpoint | false;
  padding?: number | { mobile?: number; tablet?: number; desktop?: number };
  margin?: number | { mobile?: number; tablet?: number; desktop?: number };
}

export function ResponsiveContainer({
  children,
  maxWidth = 'lg',
  padding = 2,
  margin = 0
}: ResponsiveContainerProps) {
  const { isMobile, isTablet } = useBreakpoint();

  const getPadding = () => {
    if (typeof padding === 'number') return padding;
    if (isMobile) return padding.mobile ?? 1;
    if (isTablet) return padding.tablet ?? 2;
    return padding.desktop ?? 3;
  };

  const getMargin = () => {
    if (typeof margin === 'number') return margin;
    if (isMobile) return margin.mobile ?? 0;
    if (isTablet) return margin.tablet ?? 0;
    return margin.desktop ?? 0;
  };

  return (
    <Container maxWidth={maxWidth} sx={{ p: getPadding(), m: getMargin() }}>
      {children}
    </Container>
  );
}

// Responsive grid component with automatic column adjustment
interface ResponsiveGridProps {
  children: React.ReactNode;
  spacing?: number | { mobile?: number; tablet?: number; desktop?: number };
  columns?: { mobile?: number; tablet?: number; desktop?: number };
  minItemWidth?: number;
}

export function ResponsiveGrid({
  children,
  spacing = 2,
  columns = { mobile: 1, tablet: 2, desktop: 3 },
  minItemWidth = 250
}: ResponsiveGridProps) {
  const { isMobile, isTablet } = useBreakpoint();
  const { width } = useWindowSize();

  const getSpacing = () => {
    if (typeof spacing === 'number') return spacing;
    if (isMobile) return spacing.mobile ?? 1;
    if (isTablet) return spacing.tablet ?? 2;
    return spacing.desktop ?? 3;
  };

  const getColumns = () => {
    if (minItemWidth && width > 0) {
      const availableWidth = width - 64; // Account for padding
      const possibleColumns = Math.floor(availableWidth / minItemWidth);
      return Math.max(1, possibleColumns);
    }

    if (isMobile) return columns.mobile ?? 1;
    if (isTablet) return columns.tablet ?? 2;
    return columns.desktop ?? 3;
  };

  const columnCount = getColumns();
  const itemWidth = 12 / columnCount;

  return (
    <Grid container spacing={getSpacing()}>
      {React.Children.map(children, (child, index) => (
        <Grid item xs={12} sm={itemWidth} md={itemWidth} key={index}>
          {child}
        </Grid>
      ))}
    </Grid>
  );
}

// Component that shows/hides based on breakpoint
interface ShowOnProps {
  breakpoint: 'mobile' | 'tablet' | 'desktop' | 'large';
  children: React.ReactNode;
  only?: boolean; // If true, only show on this breakpoint
}

export function ShowOn({ breakpoint, children, only = false }: ShowOnProps) {
  const { isMobile, isTablet, isDesktop, isLarge } = useBreakpoint();

  const shouldShow = () => {
    if (only) {
      switch (breakpoint) {
        case 'mobile': return isMobile;
        case 'tablet': return isTablet;
        case 'desktop': return isDesktop && !isLarge;
        case 'large': return isLarge;
        default: return false;
      }
    } else {
      switch (breakpoint) {
        case 'mobile': return isMobile || isTablet || isDesktop;
        case 'tablet': return isTablet || isDesktop;
        case 'desktop': return isDesktop;
        case 'large': return isLarge;
        default: return false;
      }
    }
  };

  return shouldShow() ? <>{children}</> : null;
}

// Responsive text component
interface ResponsiveTextProps {
  children: React.ReactNode;
  variant?: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
  };
  align?: {
    mobile?: 'left' | 'center' | 'right';
    tablet?: 'left' | 'center' | 'right';
    desktop?: 'left' | 'center' | 'right';
  };
}

export function ResponsiveText({ children, variant, align }: ResponsiveTextProps) {
  const { isMobile, isTablet } = useBreakpoint();

  const getVariant = () => {
    if (!variant) return 'body1';
    if (isMobile) return variant.mobile ?? 'body2';
    if (isTablet) return variant.tablet ?? 'body1';
    return variant.desktop ?? 'h6';
  };

  const getAlign = () => {
    if (!align) return 'left';
    if (isMobile) return align.mobile ?? 'center';
    if (isTablet) return align.tablet ?? 'left';
    return align.desktop ?? 'left';
  };

  return (
    <Box
      component="div"
      sx={{
        typography: getVariant(),
        textAlign: getAlign()
      }}
    >
      {children}
    </Box>
  );
}

// Responsive spacing component
interface ResponsiveSpacingProps {
  size?: number | { mobile?: number; tablet?: number; desktop?: number };
  direction?: 'horizontal' | 'vertical' | 'both';
}

export function ResponsiveSpacing({ 
  size = 2, 
  direction = 'vertical' 
}: ResponsiveSpacingProps) {
  const { isMobile, isTablet } = useBreakpoint();

  const getSize = () => {
    if (typeof size === 'number') return size;
    if (isMobile) return size.mobile ?? 1;
    if (isTablet) return size.tablet ?? 2;
    return size.desktop ?? 3;
  };

  const spacing = getSize() * 8; // MUI spacing unit

  const getStyles = () => {
    switch (direction) {
      case 'horizontal':
        return { width: spacing, height: 1 };
      case 'vertical':
        return { width: 1, height: spacing };
      case 'both':
        return { width: spacing, height: spacing };
      default:
        return { width: 1, height: spacing };
    }
  };

  return <Box sx={getStyles()} />;
}

// Hook for responsive values
export function useResponsiveValue<T>(values: {
  mobile?: T;
  tablet?: T;
  desktop?: T;
  default: T;
}): T {
  const { isMobile, isTablet } = useBreakpoint();

  if (isMobile && values.mobile !== undefined) return values.mobile;
  if (isTablet && values.tablet !== undefined) return values.tablet;
  if (values.desktop !== undefined) return values.desktop;
  return values.default;
}

// Responsive layout component that switches between layouts
interface ResponsiveLayoutProps {
  mobileLayout?: React.ReactNode;
  tabletLayout?: React.ReactNode;
  desktopLayout?: React.ReactNode;
  children: React.ReactNode;
}

export function ResponsiveLayout({
  mobileLayout,
  tabletLayout,
  desktopLayout,
  children
}: ResponsiveLayoutProps) {
  const { isMobile, isTablet, isDesktop } = useBreakpoint();

  if (isMobile && mobileLayout) return <>{mobileLayout}</>;
  if (isTablet && tabletLayout) return <>{tabletLayout}</>;
  if (isDesktop && desktopLayout) return <>{desktopLayout}</>;
  
  return <>{children}</>;
}
