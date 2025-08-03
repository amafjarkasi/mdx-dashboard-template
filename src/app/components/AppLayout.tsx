'use client';

import Link from 'next/link';
import { Box, CssBaseline, AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, IconButton } from '@mui/material';
import { Dashboard as DashboardIcon, BarChart as BarChartIcon, Settings as SettingsIcon, TableChart as TableChartIcon, Brightness4 as Brightness4Icon, Brightness7 as Brightness7Icon, Assessment, Navigation, ViewModule, Assignment } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useColorMode } from './ThemeRegistry';

const drawerWidth = 240;

const navItems = [
  { text: 'Dashboard', href: '/', icon: <DashboardIcon /> },
  { text: 'Analytics', href: '/analytics', icon: <BarChartIcon /> },
  { text: 'Advanced Analytics', href: '/advanced-analytics', icon: <BarChartIcon /> },
  { text: 'Real-Time Monitor', href: '/real-time', icon: <DashboardIcon /> },
  { text: 'Interactive Reports', href: '/interactive-reports', icon: <TableChartIcon /> },
  { text: 'Metrics & KPIs', href: '/metrics', icon: <Assessment /> },
  { text: 'Forms', href: '/forms', icon: <Assignment /> },
  { text: 'Navigation', href: '/navigation', icon: <Navigation /> },
  { text: 'Layout Showcase', href: '/layout-showcase', icon: <ViewModule /> },
  { text: 'MDX Showcase', href: '/mdx-showcase', icon: <BarChartIcon /> },
  { text: 'Data Grid', href: '/datagrid', icon: <TableChartIcon /> },
  { text: 'Settings', href: '/settings', icon: <SettingsIcon /> },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const { toggleColorMode } = useColorMode();

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Dashboard
          </Typography>
          <IconButton sx={{ ml: 1 }} onClick={toggleColorMode} color="inherit">
            {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <Link href={item.href} passHref style={{ textDecoration: 'none', color: 'inherit' }}>
                  <ListItemButton>
                    <ListItemIcon>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.text} />
                  </ListItemButton>
                </Link>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
