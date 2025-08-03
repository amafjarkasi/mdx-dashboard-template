'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  Typography,
  Snackbar,
  Alert,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon
} from '@mui/material';
import {
  Add,
  Save,
  Restore,
  ViewModule,
  Settings,
  Dashboard
} from '@mui/icons-material';
import { Layout } from 'react-grid-layout';
import { ResponsiveGrid, GridItem } from './ResponsiveGrid';
import { DashboardWidget, WidgetConfig } from './DashboardWidget';

export interface WidgetDefinition {
  id: string;
  title: string;
  component: React.ComponentType<any>;
  defaultProps?: any;
  defaultLayout: {
    w: number;
    h: number;
    x: number;
    y: number;
    minW?: number;
    minH?: number;
  };
  config?: WidgetConfig;
  category?: string;
}

interface LayoutManagerProps {
  availableWidgets: WidgetDefinition[];
  initialWidgets?: string[];
  onLayoutSave?: (layout: Layout[], widgets: string[]) => void;
  onLayoutLoad?: () => { layout: Layout[]; widgets: string[] } | null;
  editable?: boolean;
}

export function LayoutManager({
  availableWidgets,
  initialWidgets = [],
  onLayoutSave,
  onLayoutLoad,
  editable = true
}: LayoutManagerProps) {
  const [activeWidgets, setActiveWidgets] = useState<string[]>(initialWidgets);
  const [currentLayout, setCurrentLayout] = useState<Layout[]>([]);
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Load saved layout on mount
  useEffect(() => {
    if (onLayoutLoad) {
      const saved = onLayoutLoad();
      if (saved) {
        setActiveWidgets(saved.widgets);
        setCurrentLayout(saved.layout);
      }
    }
  }, [onLayoutLoad]);

  // Generate grid items from active widgets
  const gridItems: GridItem[] = activeWidgets.map(widgetId => {
    const widget = availableWidgets.find(w => w.id === widgetId);
    if (!widget) return null;

    const WidgetComponent = widget.component;
    
    return {
      id: widget.id,
      title: widget.title,
      component: (
        <DashboardWidget
          title={widget.title}
          config={widget.config}
          onRemove={() => handleRemoveWidget(widget.id)}
          onRefresh={() => handleRefreshWidget(widget.id)}
        >
          <WidgetComponent {...(widget.defaultProps || {})} />
        </DashboardWidget>
      ),
      defaultLayout: widget.defaultLayout
    };
  }).filter(Boolean) as GridItem[];

  const handleLayoutChange = useCallback((layout: Layout[]) => {
    setCurrentLayout(layout);
  }, []);

  const handleAddWidget = (widgetId: string) => {
    if (!activeWidgets.includes(widgetId)) {
      setActiveWidgets(prev => [...prev, widgetId]);
      setSnackbar({
        open: true,
        message: 'Widget added successfully',
        severity: 'success'
      });
    }
    setAddWidgetOpen(false);
  };

  const handleRemoveWidget = (widgetId: string) => {
    setActiveWidgets(prev => prev.filter(id => id !== widgetId));
    setSnackbar({
      open: true,
      message: 'Widget removed',
      severity: 'success'
    });
  };

  const handleRefreshWidget = (widgetId: string) => {
    // Implement widget refresh logic here
    setSnackbar({
      open: true,
      message: 'Widget refreshed',
      severity: 'success'
    });
  };

  const handleSaveLayout = () => {
    if (onLayoutSave) {
      onLayoutSave(currentLayout, activeWidgets);
      setSnackbar({
        open: true,
        message: 'Layout saved successfully',
        severity: 'success'
      });
    }
  };

  const handleRestoreLayout = () => {
    if (onLayoutLoad) {
      const saved = onLayoutLoad();
      if (saved) {
        setActiveWidgets(saved.widgets);
        setCurrentLayout(saved.layout);
        setSnackbar({
          open: true,
          message: 'Layout restored',
          severity: 'success'
        });
      }
    }
  };

  const handleResetLayout = () => {
    setActiveWidgets([]);
    setCurrentLayout([]);
    setSnackbar({
      open: true,
      message: 'Layout reset',
      severity: 'success'
    });
  };

  // Group widgets by category
  const widgetsByCategory = availableWidgets.reduce((acc, widget) => {
    const category = widget.category || 'General';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(widget);
    return acc;
  }, {} as Record<string, WidgetDefinition[]>);

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      {/* Main Grid */}
      <ResponsiveGrid
        items={gridItems}
        onLayoutChange={handleLayoutChange}
        onItemRemove={handleRemoveWidget}
        editable={editable}
      />

      {/* Empty State */}
      {activeWidgets.length === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 400,
            textAlign: 'center',
            color: 'text.secondary'
          }}
        >
          <Dashboard sx={{ fontSize: 64, mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Your dashboard is empty
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Add widgets to get started with your personalized dashboard
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddWidgetOpen(true)}
          >
            Add Widget
          </Button>
        </Box>
      )}

      {/* Speed Dial for Actions */}
      {editable && (
        <SpeedDial
          ariaLabel="Dashboard actions"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          icon={<SpeedDialIcon />}
        >
          <SpeedDialAction
            icon={<Add />}
            tooltipTitle="Add Widget"
            onClick={() => setAddWidgetOpen(true)}
          />
          <SpeedDialAction
            icon={<Save />}
            tooltipTitle="Save Layout"
            onClick={handleSaveLayout}
          />
          <SpeedDialAction
            icon={<Restore />}
            tooltipTitle="Restore Layout"
            onClick={handleRestoreLayout}
          />
          <SpeedDialAction
            icon={<ViewModule />}
            tooltipTitle="Reset Layout"
            onClick={handleResetLayout}
          />
        </SpeedDial>
      )}

      {/* Add Widget Dialog */}
      <Dialog
        open={addWidgetOpen}
        onClose={() => setAddWidgetOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Widget</DialogTitle>
        <DialogContent>
          {Object.entries(widgetsByCategory).map(([category, widgets]) => (
            <Box key={category} sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                {category}
              </Typography>
              <List dense>
                {widgets.map(widget => (
                  <ListItem
                    key={widget.id}
                    button
                    onClick={() => handleAddWidget(widget.id)}
                    disabled={activeWidgets.includes(widget.id)}
                  >
                    <ListItemIcon>
                      <Checkbox
                        checked={activeWidgets.includes(widget.id)}
                        disabled={activeWidgets.includes(widget.id)}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={widget.title}
                      secondary={`${widget.defaultLayout.w}x${widget.defaultLayout.h} grid units`}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddWidgetOpen(false)}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
