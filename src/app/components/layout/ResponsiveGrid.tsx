'use client';

import React, { useState, useCallback } from 'react';
import { Responsive, WidthProvider, Layout } from 'react-grid-layout';
import { Box, IconButton, Paper, Typography, Tooltip } from '@mui/material';
import { DragIndicator, Close, Fullscreen, FullscreenExit } from '@mui/icons-material';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

export interface GridItem {
  id: string;
  title: string;
  component: React.ReactNode;
  defaultLayout: {
    w: number;
    h: number;
    x: number;
    y: number;
    minW?: number;
    minH?: number;
    maxW?: number;
    maxH?: number;
  };
}

interface ResponsiveGridProps {
  items: GridItem[];
  onLayoutChange?: (layout: Layout[]) => void;
  onItemRemove?: (itemId: string) => void;
  editable?: boolean;
  cols?: { lg: number; md: number; sm: number; xs: number; xxs: number };
  rowHeight?: number;
}

export function ResponsiveGrid({
  items,
  onLayoutChange,
  onItemRemove,
  editable = true,
  cols = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
  rowHeight = 60
}: ResponsiveGridProps) {
  const [layouts, setLayouts] = useState<{ [key: string]: Layout[] }>({});
  const [maximizedItem, setMaximizedItem] = useState<string | null>(null);

  // Generate layouts for all breakpoints
  const generateLayouts = useCallback(() => {
    const layoutsObj: { [key: string]: Layout[] } = {};
    
    Object.keys(cols).forEach(breakpoint => {
      layoutsObj[breakpoint] = items.map(item => ({
        i: item.id,
        ...item.defaultLayout
      }));
    });
    
    return layoutsObj;
  }, [items, cols]);

  const handleLayoutChange = useCallback((layout: Layout[], allLayouts: { [key: string]: Layout[] }) => {
    setLayouts(allLayouts);
    onLayoutChange?.(layout);
  }, [onLayoutChange]);

  const handleItemRemove = useCallback((itemId: string) => {
    onItemRemove?.(itemId);
  }, [onItemRemove]);

  const handleMaximize = useCallback((itemId: string) => {
    setMaximizedItem(maximizedItem === itemId ? null : itemId);
  }, [maximizedItem]);

  const renderGridItem = (item: GridItem) => {
    const isMaximized = maximizedItem === item.id;
    
    return (
      <Paper
        key={item.id}
        elevation={2}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
          ...(isMaximized && {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1300,
            margin: 2,
            height: 'calc(100vh - 32px)',
            width: 'calc(100vw - 32px)'
          })
        }}
      >
        {/* Header with controls */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1,
            borderBottom: 1,
            borderColor: 'divider',
            backgroundColor: 'background.default',
            minHeight: 48
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {editable && (
              <Box
                className="drag-handle"
                sx={{
                  cursor: 'grab',
                  display: 'flex',
                  alignItems: 'center',
                  '&:active': { cursor: 'grabbing' }
                }}
              >
                <DragIndicator sx={{ color: 'text.secondary', fontSize: 20 }} />
              </Box>
            )}
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {item.title}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Tooltip title={isMaximized ? 'Exit fullscreen' : 'Fullscreen'}>
              <IconButton
                size="small"
                onClick={() => handleMaximize(item.id)}
              >
                {isMaximized ? <FullscreenExit /> : <Fullscreen />}
              </IconButton>
            </Tooltip>
            
            {editable && onItemRemove && (
              <Tooltip title="Remove widget">
                <IconButton
                  size="small"
                  onClick={() => handleItemRemove(item.id)}
                  sx={{ color: 'error.main' }}
                >
                  <Close />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* Content */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 1
          }}
        >
          {item.component}
        </Box>
      </Paper>
    );
  };

  if (maximizedItem) {
    const maximizedItemData = items.find(item => item.id === maximizedItem);
    if (maximizedItemData) {
      return renderGridItem(maximizedItemData);
    }
  }

  return (
    <Box sx={{ width: '100%' }}>
      <ResponsiveGridLayout
        className="layout"
        layouts={layouts}
        onLayoutChange={handleLayoutChange}
        cols={cols}
        rowHeight={rowHeight}
        isDraggable={editable}
        isResizable={editable}
        dragHandleClassName="drag-handle"
        margin={[16, 16]}
        containerPadding={[0, 0]}
        useCSSTransforms={true}
        preventCollision={false}
        compactType="vertical"
      >
        {items.map(renderGridItem)}
      </ResponsiveGridLayout>

      <style jsx global>{`
        .react-grid-layout {
          position: relative;
        }
        
        .react-grid-item {
          transition: all 200ms ease;
          transition-property: left, top;
        }
        
        .react-grid-item.cssTransforms {
          transition-property: transform;
        }
        
        .react-grid-item > .react-resizable-handle {
          position: absolute;
          width: 20px;
          height: 20px;
          bottom: 0;
          right: 0;
          background: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNiIgaGVpZ2h0PSI2IiB2aWV3Qm94PSIwIDAgNiA2IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxnIGZpbGw9IiM0NDQiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PHBhdGggZD0ibTUgNWgtNHYtNGg0eiIvPjwvZz48L3N2Zz4=');
          background-position: bottom right;
          padding: 0 3px 3px 0;
          background-repeat: no-repeat;
          background-origin: content-box;
          box-sizing: border-box;
          cursor: se-resize;
        }
        
        .react-grid-item.react-grid-placeholder {
          background: rgba(0, 0, 0, 0.1);
          opacity: 0.2;
          transition-duration: 100ms;
          z-index: 2;
          user-select: none;
          border-radius: 4px;
        }
        
        .react-grid-item.react-draggable-dragging {
          transition: none;
          z-index: 3;
        }
        
        .react-grid-item.react-grid-placeholder {
          background: #1976d2;
          opacity: 0.3;
        }
      `}</style>
    </Box>
  );
}
