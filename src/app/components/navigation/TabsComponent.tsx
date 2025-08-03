'use client';

import React, { useState } from 'react';
import {
  Tabs,
  Tab,
  Box,
  Badge,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  MoreHoriz,
  Close
} from '@mui/icons-material';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badge?: number | string;
  closable?: boolean;
  content?: React.ReactNode;
}

export interface TabsComponentProps {
  tabs: TabItem[];
  value?: string;
  onChange?: (value: string) => void;
  onClose?: (tabId: string) => void;
  variant?: 'standard' | 'scrollable' | 'fullWidth';
  orientation?: 'horizontal' | 'vertical';
  indicatorColor?: 'primary' | 'secondary';
  textColor?: 'primary' | 'secondary' | 'inherit';
  centered?: boolean;
  allowTabClose?: boolean;
  maxVisibleTabs?: number;
  showContent?: boolean;
  tabProps?: any;
}

export function TabsComponent({
  tabs,
  value,
  onChange,
  onClose,
  variant = 'standard',
  orientation = 'horizontal',
  indicatorColor = 'primary',
  textColor = 'primary',
  centered = false,
  allowTabClose = false,
  maxVisibleTabs,
  showContent = true,
  tabProps = {}
}: TabsComponentProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [activeTab, setActiveTab] = useState(value || tabs[0]?.id || '');
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
    onChange?.(newValue);
  };

  const handleTabClose = (event: React.MouseEvent, tabId: string) => {
    event.stopPropagation();
    onClose?.(tabId);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleMenuItemClick = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
    handleMenuClose();
  };

  const visibleTabs = maxVisibleTabs && tabs.length > maxVisibleTabs
    ? tabs.slice(0, maxVisibleTabs - 1)
    : tabs;

  const hiddenTabs = maxVisibleTabs && tabs.length > maxVisibleTabs
    ? tabs.slice(maxVisibleTabs - 1)
    : [];

  const renderTabLabel = (tab: TabItem) => {
    const label = (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {tab.icon && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {tab.icon}
          </Box>
        )}
        <span>{tab.label}</span>
        {tab.badge && (
          <Badge
            badgeContent={tab.badge}
            color="error"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.75rem',
                height: 16,
                minWidth: 16
              }
            }}
          />
        )}
        {allowTabClose && tab.closable && (
          <IconButton
            size="small"
            onClick={(e) => handleTabClose(e, tab.id)}
            sx={{
              ml: 0.5,
              p: 0.25,
              '&:hover': {
                bgcolor: 'action.hover'
              }
            }}
          >
            <Close sx={{ fontSize: 14 }} />
          </IconButton>
        )}
      </Box>
    );

    return label;
  };

  const getTabsVariant = () => {
    if (isMobile && variant === 'standard') {
      return 'scrollable';
    }
    return variant;
  };

  const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ 
        borderBottom: 1, 
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center'
      }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant={getTabsVariant()}
          orientation={orientation}
          indicatorColor={indicatorColor}
          textColor={textColor}
          centered={centered && !isMobile}
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            flexGrow: 1,
            '& .MuiTab-root': {
              minHeight: 48,
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '0.875rem',
              ...tabProps
            }
          }}
        >
          {visibleTabs.map((tab) => (
            <Tab
              key={tab.id}
              value={tab.id}
              label={renderTabLabel(tab)}
              disabled={tab.disabled}
              sx={{
                '&.Mui-selected': {
                  fontWeight: 600
                }
              }}
            />
          ))}
        </Tabs>

        {hiddenTabs.length > 0 && (
          <>
            <IconButton
              onClick={handleMenuOpen}
              sx={{ ml: 1 }}
            >
              <MoreHoriz />
            </IconButton>
            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: { minWidth: 200 }
              }}
            >
              {hiddenTabs.map((tab) => (
                <MenuItem
                  key={tab.id}
                  onClick={() => handleMenuItemClick(tab.id)}
                  disabled={tab.disabled}
                  selected={tab.id === activeTab}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <Chip
                        label={tab.badge}
                        size="small"
                        color="error"
                        sx={{ ml: 'auto' }}
                      />
                    )}
                  </Box>
                </MenuItem>
              ))}
            </Menu>
          </>
        )}
      </Box>

      {showContent && activeTabContent && (
        <Box sx={{ py: 3 }}>
          {activeTabContent}
        </Box>
      )}
    </Box>
  );
}
