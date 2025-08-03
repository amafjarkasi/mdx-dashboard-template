'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Chip,
  Collapse,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  MoreVert,
  Refresh,
  Settings,
  Visibility,
  VisibilityOff,
  ExpandMore,
  ExpandLess,
  Error,
  CheckCircle
} from '@mui/icons-material';

export interface WidgetConfig {
  refreshInterval?: number;
  autoRefresh?: boolean;
  collapsible?: boolean;
  removable?: boolean;
  configurable?: boolean;
}

interface DashboardWidgetProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  loading?: boolean;
  error?: string | null;
  lastUpdated?: Date;
  config?: WidgetConfig;
  onRefresh?: () => void;
  onRemove?: () => void;
  onConfigure?: () => void;
  onToggleVisibility?: () => void;
  actions?: React.ReactNode;
  status?: 'success' | 'warning' | 'error' | 'info';
  className?: string;
}

export function DashboardWidget({
  title,
  subtitle,
  children,
  loading = false,
  error = null,
  lastUpdated,
  config = {},
  onRefresh,
  onRemove,
  onConfigure,
  onToggleVisibility,
  actions,
  status,
  className
}: DashboardWidgetProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [visible, setVisible] = useState(true);

  const {
    refreshInterval,
    autoRefresh = false,
    collapsible = true,
    removable = true,
    configurable = false
  } = config;

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRefresh = () => {
    onRefresh?.();
    handleMenuClose();
  };

  const handleRemove = () => {
    onRemove?.();
    handleMenuClose();
  };

  const handleConfigure = () => {
    onConfigure?.();
    handleMenuClose();
  };

  const handleToggleVisibility = () => {
    setVisible(!visible);
    onToggleVisibility?.();
    handleMenuClose();
  };

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success': return '#4caf50';
      case 'warning': return '#ff9800';
      case 'error': return '#f44336';
      case 'info': return '#2196f3';
      default: return 'transparent';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'success': return <CheckCircle sx={{ color: '#4caf50', fontSize: 16 }} />;
      case 'error': return <Error sx={{ color: '#f44336', fontSize: 16 }} />;
      default: return null;
    }
  };

  if (!visible) {
    return (
      <Card 
        className={className}
        sx={{ 
          opacity: 0.5, 
          border: '2px dashed',
          borderColor: 'divider',
          minHeight: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <VisibilityOff sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography variant="body2" color="text.disabled">
            Widget Hidden
          </Typography>
          <IconButton onClick={handleToggleVisibility} size="small">
            <Visibility />
          </IconButton>
        </Box>
      </Card>
    );
  }

  return (
    <Card 
      className={className}
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: status ? `4px solid ${getStatusColor()}` : 'none'
      }}
    >
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              {title}
            </Typography>
            {getStatusIcon()}
            {autoRefresh && (
              <Chip 
                label="Auto" 
                size="small" 
                color="primary" 
                variant="outlined"
                sx={{ fontSize: '0.7rem', height: 20 }}
              />
            )}
          </Box>
        }
        subheader={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
            {lastUpdated && (
              <Typography variant="caption" color="text.secondary">
                Updated: {lastUpdated.toLocaleTimeString()}
              </Typography>
            )}
          </Box>
        }
        action={
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {loading && (
              <CircularProgress size={20} sx={{ mr: 1 }} />
            )}
            
            {collapsible && (
              <Tooltip title={collapsed ? 'Expand' : 'Collapse'}>
                <IconButton onClick={handleToggleCollapse} size="small">
                  {collapsed ? <ExpandMore /> : <ExpandLess />}
                </IconButton>
              </Tooltip>
            )}
            
            <IconButton onClick={handleMenuOpen} size="small">
              <MoreVert />
            </IconButton>
            
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              {onRefresh && (
                <MenuItem onClick={handleRefresh}>
                  <Refresh sx={{ mr: 1 }} />
                  Refresh
                </MenuItem>
              )}
              
              {configurable && onConfigure && (
                <MenuItem onClick={handleConfigure}>
                  <Settings sx={{ mr: 1 }} />
                  Configure
                </MenuItem>
              )}
              
              <MenuItem onClick={handleToggleVisibility}>
                {visible ? <VisibilityOff sx={{ mr: 1 }} /> : <Visibility sx={{ mr: 1 }} />}
                {visible ? 'Hide' : 'Show'}
              </MenuItem>
              
              {removable && onRemove && (
                <MenuItem onClick={handleRemove} sx={{ color: 'error.main' }}>
                  Remove
                </MenuItem>
              )}
            </Menu>
          </Box>
        }
        sx={{ pb: 1 }}
      />
      
      <Collapse in={!collapsed}>
        <CardContent sx={{ flex: 1, pt: 0 }}>
          {error ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 100,
                color: 'error.main'
              }}
            >
              <Error sx={{ fontSize: 48, mb: 1 }} />
              <Typography variant="body2" align="center">
                {error}
              </Typography>
              {onRefresh && (
                <IconButton onClick={onRefresh} color="primary" sx={{ mt: 1 }}>
                  <Refresh />
                </IconButton>
              )}
            </Box>
          ) : (
            children
          )}
        </CardContent>
      </Collapse>
      
      {actions && (
        <CardActions sx={{ justifyContent: 'flex-end' }}>
          {actions}
        </CardActions>
      )}
    </Card>
  );
}
