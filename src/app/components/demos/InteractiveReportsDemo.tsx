'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Typography,
  Alert,
  AlertTitle,
  Card,
  CardContent,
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
  Snackbar,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Chip,
  Grid,
  Paper
} from '@mui/material';
import {
  Add,
  Save,
  Restore,
  ViewModule,
  Settings,
  Dashboard,
  Close,
  DragIndicator,
  Fullscreen,
  FullscreenExit
} from '@mui/icons-material';
import { Responsive, WidthProvider, Layout } from 'react-grid-layout';
import { InteractiveAreaChart, InteractivePieChart, RealTimeChart, MultiMetricDashboard } from '../charts';
import { AdvancedDataTable } from '../search';
import { KeyMetrics } from '../KeyMetrics';
import { ErrorBoundary } from '../ui';

// Import CSS for react-grid-layout
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

// Widget wrapper component with error boundary and controls
function WidgetWrapper({
  id,
  title,
  children,
  onRemove,
  onMaximize,
  isMaximized = false,
  editable = true
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  onRemove?: (id: string) => void;
  onMaximize?: (id: string) => void;
  isMaximized?: boolean;
  editable?: boolean;
}) {
  return (
    <Paper
      elevation={2}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Widget Header */}
      <Box
        sx={{
          p: 1,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 48,
          backgroundColor: 'background.paper'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {editable && <DragIndicator sx={{ color: 'text.secondary', cursor: 'grab' }} />}
          <Typography variant="subtitle2" fontWeight={600}>
            {title}
          </Typography>
        </Box>

        {editable && (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Button
              size="small"
              onClick={() => onMaximize?.(id)}
              sx={{ minWidth: 32, p: 0.5 }}
            >
              {isMaximized ? <FullscreenExit fontSize="small" /> : <Fullscreen fontSize="small" />}
            </Button>
            <Button
              size="small"
              onClick={() => onRemove?.(id)}
              sx={{ minWidth: 32, p: 0.5 }}
              color="error"
            >
              <Close fontSize="small" />
            </Button>
          </Box>
        )}
      </Box>

      {/* Widget Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
        <ErrorBoundary level="widget">
          {children}
        </ErrorBoundary>
      </Box>
    </Paper>
  );
}

// Individual widget components
function DataTableWidget() {
  return (
    <AdvancedDataTable
      title="Performance Metrics"
      columns={[
        { id: 'metric', label: 'Metric', type: 'text', sortable: true, filterable: true },
        { id: 'value', label: 'Value', type: 'number', sortable: true },
        { id: 'change', label: 'Change', type: 'percentage', sortable: true },
        { id: 'status', label: 'Status', type: 'chip', filterable: true }
      ]}
      data={[
        { id: '1', metric: 'Revenue', value: 125000, change: 12.5, status: 'Up' },
        { id: '2', metric: 'Users', value: 8500, change: -2.1, status: 'Down' },
        { id: '3', metric: 'Conversion', value: 3.2, change: 8.7, status: 'Up' },
        { id: '4', metric: 'Retention', value: 87, change: 15.2, status: 'Up' },
        { id: '5', metric: 'Engagement', value: 4.2, change: 5.3, status: 'Up' }
      ]}
      searchable={true}
      filterable={true}
      pageSize={5}
      maxHeight={300}
      dense
    />
  );
}

// Widget definitions with proper component references
const WIDGET_DEFINITIONS = {
  'key-metrics': {
    id: 'key-metrics',
    title: 'Key Metrics Overview',
    component: KeyMetrics,
    defaultLayout: { w: 12, h: 4, x: 0, y: 0, minW: 6, minH: 3 },
    category: 'Metrics'
  },
  'revenue-chart': {
    id: 'revenue-chart',
    title: 'Revenue Analytics',
    component: InteractiveAreaChart,
    defaultProps: { title: 'Revenue Trends', height: 280 },
    defaultLayout: { w: 8, h: 6, x: 0, y: 4, minW: 4, minH: 4 },
    category: 'Charts'
  },
  'traffic-pie': {
    id: 'traffic-pie',
    title: 'Traffic Sources',
    component: InteractivePieChart,
    defaultProps: { title: 'Traffic Distribution', height: 280 },
    defaultLayout: { w: 4, h: 6, x: 8, y: 4, minW: 3, minH: 4 },
    category: 'Charts'
  },
  'realtime-monitor': {
    id: 'realtime-monitor',
    title: 'Real-Time Monitor',
    component: RealTimeChart,
    defaultProps: { title: 'Live Metrics', height: 250, updateInterval: 2000 },
    defaultLayout: { w: 6, h: 5, x: 0, y: 10, minW: 4, minH: 3 },
    category: 'Real-Time'
  },
  'performance-dashboard': {
    id: 'performance-dashboard',
    title: 'Performance Overview',
    component: MultiMetricDashboard,
    defaultProps: { title: 'Business Performance', height: 250 },
    defaultLayout: { w: 6, h: 5, x: 6, y: 10, minW: 4, minH: 3 },
    category: 'Analytics'
  },
  'data-table': {
    id: 'data-table',
    title: 'Performance Data',
    component: DataTableWidget,
    defaultLayout: { w: 12, h: 6, x: 0, y: 15, minW: 6, minH: 4 },
    category: 'Data'
  }
};

export function InteractiveReportsDemo() {
  // State management
  const [activeWidgets, setActiveWidgets] = useState<string[]>(['key-metrics', 'revenue-chart', 'traffic-pie']);
  const [layouts, setLayouts] = useState<{ [key: string]: Layout[] }>({});
  const [maximizedWidget, setMaximizedWidget] = useState<string | null>(null);
  const [addWidgetDialogOpen, setAddWidgetDialogOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Load saved layout on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('interactive-dashboard-layout');
      if (saved) {
        const { layouts: savedLayouts, widgets: savedWidgets } = JSON.parse(saved);
        if (savedLayouts) setLayouts(savedLayouts);
        if (savedWidgets && Array.isArray(savedWidgets)) setActiveWidgets(savedWidgets);
      }
    } catch (error) {
      console.warn('Failed to load saved layout:', error);
    }
  }, []);

  // Layout change handler
  const handleLayoutChange = useCallback((layout: Layout[], allLayouts: { [key: string]: Layout[] }) => {
    setLayouts(allLayouts);
  }, []);

  // Save layout to localStorage
  const handleSaveLayout = useCallback(() => {
    try {
      const dataToSave = {
        layouts,
        widgets: activeWidgets,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('interactive-dashboard-layout', JSON.stringify(dataToSave));
      setSnackbar({ open: true, message: 'Layout saved successfully!', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save layout', severity: 'error' });
    }
  }, [layouts, activeWidgets]);

  // Reset layout to default
  const handleResetLayout = useCallback(() => {
    setLayouts({});
    setActiveWidgets(['key-metrics', 'revenue-chart', 'traffic-pie']);
    localStorage.removeItem('interactive-dashboard-layout');
    setSnackbar({ open: true, message: 'Layout reset to default', severity: 'info' });
  }, []);

  // Widget management
  const handleAddWidget = useCallback((widgetId: string) => {
    if (!activeWidgets.includes(widgetId)) {
      setActiveWidgets(prev => [...prev, widgetId]);
      setSnackbar({ open: true, message: `Added ${WIDGET_DEFINITIONS[widgetId as keyof typeof WIDGET_DEFINITIONS]?.title}`, severity: 'success' });
    }
    setAddWidgetDialogOpen(false);
  }, [activeWidgets]);

  const handleRemoveWidget = useCallback((widgetId: string) => {
    setActiveWidgets(prev => prev.filter(id => id !== widgetId));
    setSnackbar({ open: true, message: 'Widget removed', severity: 'info' });
  }, []);

  const handleMaximizeWidget = useCallback((widgetId: string) => {
    setMaximizedWidget(prev => prev === widgetId ? null : widgetId);
  }, []);



  // Generate grid items from active widgets
  const gridItems = activeWidgets.map(widgetId => {
    const definition = WIDGET_DEFINITIONS[widgetId as keyof typeof WIDGET_DEFINITIONS];
    if (!definition) return null;

    const Component = definition.component;
    const props = definition.defaultProps || {};

    return {
      i: widgetId,
      ...definition.defaultLayout,
      children: (
        <WidgetWrapper
          id={widgetId}
          title={definition.title}
          onRemove={handleRemoveWidget}
          onMaximize={handleMaximizeWidget}
          isMaximized={maximizedWidget === widgetId}
          editable={true}
        >
          <Component {...props} />
        </WidgetWrapper>
      )
    };
  }).filter(Boolean);

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      <Alert severity="info" sx={{ mb: 3 }}>
        <AlertTitle>Interactive Dashboard Builder</AlertTitle>
        Drag widgets to rearrange, resize by dragging corners, and use the speed dial (bottom right) to add widgets or save your layout.
      </Alert>

      <ErrorBoundary level="page">
        {maximizedWidget ? (
          // Maximized widget view
          <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1300, bgcolor: 'background.default' }}>
            {(() => {
              const definition = WIDGET_DEFINITIONS[maximizedWidget as keyof typeof WIDGET_DEFINITIONS];
              if (!definition) return null;
              const Component = definition.component;
              const props = definition.defaultProps || {};
              return (
                <WidgetWrapper
                  id={maximizedWidget}
                  title={definition.title}
                  onRemove={handleRemoveWidget}
                  onMaximize={handleMaximizeWidget}
                  isMaximized={true}
                  editable={true}
                >
                  <Component {...props} />
                </WidgetWrapper>
              );
            })()}
          </Box>
        ) : (
          // Normal grid view
          <Box sx={{ width: '100%', minHeight: 600 }}>
            <ResponsiveGridLayout
              className="layout"
              layouts={layouts}
              onLayoutChange={handleLayoutChange}
              breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
              cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
              rowHeight={60}
              isDraggable={true}
              isResizable={true}
              margin={[16, 16]}
              containerPadding={[0, 0]}
              useCSSTransforms={true}
            >
              {gridItems.map(item => (
                <div key={item.i}>
                  {item.children}
                </div>
              ))}
            </ResponsiveGridLayout>
          </Box>
        )}
      </ErrorBoundary>

      {/* Speed Dial for actions */}
      <SpeedDial
        ariaLabel="Dashboard actions"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onOpen={() => setSpeedDialOpen(true)}
        onClose={() => setSpeedDialOpen(false)}
      >
        <SpeedDialAction
          icon={<Add />}
          tooltipTitle="Add Widget"
          onClick={() => {
            setAddWidgetDialogOpen(true);
            setSpeedDialOpen(false);
          }}
        />
        <SpeedDialAction
          icon={<Save />}
          tooltipTitle="Save Layout"
          onClick={() => {
            handleSaveLayout();
            setSpeedDialOpen(false);
          }}
        />
        <SpeedDialAction
          icon={<Restore />}
          tooltipTitle="Reset Layout"
          onClick={() => {
            handleResetLayout();
            setSpeedDialOpen(false);
          }}
        />
      </SpeedDial>

      {/* Add Widget Dialog */}
      <Dialog open={addWidgetDialogOpen} onClose={() => setAddWidgetDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Widget</DialogTitle>
        <DialogContent>
          <List>
            {Object.values(WIDGET_DEFINITIONS).map(widget => (
              <ListItem
                key={widget.id}
                button
                onClick={() => handleAddWidget(widget.id)}
                disabled={activeWidgets.includes(widget.id)}
              >
                <ListItemIcon>
                  <Checkbox checked={activeWidgets.includes(widget.id)} />
                </ListItemIcon>
                <ListItemText
                  primary={widget.title}
                  secondary={widget.category}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddWidgetDialogOpen(false)}>Close</Button>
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

      {/* Feature Information */}
      <Box sx={{ mt: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  🎛️ Layout Management
                </Typography>
                <Box component="ul" sx={{ pl: 2, m: 0 }}>
                  <li>Drag and drop widgets to rearrange</li>
                  <li>Resize widgets by dragging corners</li>
                  <li>Add/remove widgets dynamically</li>
                  <li>Save and restore custom layouts</li>
                  <li>Responsive grid system</li>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  ⚡ Interactive Features
                </Typography>
                <Box component="ul" sx={{ pl: 2, m: 0 }}>
                  <li>Fullscreen mode for detailed analysis</li>
                  <li>Real-time data updates</li>
                  <li>Error handling and recovery</li>
                  <li>Persistent layout storage</li>
                  <li>Mobile-responsive design</li>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
