'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Breadcrumbs,
  Link,
  Chip
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { ArrowBack, Circle } from '@mui/icons-material';
import { generateCategoryData, formatNumber } from '../../utils/dataGenerator';

interface DrillDownData {
  [key: string]: {
    name: string;
    value: number;
    color: string;
    children?: DrillDownData;
  }[];
}

interface InteractivePieChartProps {
  title?: string;
  height?: number;
  showLegend?: boolean;
}

export function InteractivePieChart({
  title = 'Traffic Sources',
  height = 400,
  showLegend = true
}: InteractivePieChartProps) {
  const [currentLevel, setCurrentLevel] = useState<string[]>([]);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);

  // Generate hierarchical data
  const drillDownData: DrillDownData = useMemo(() => ({
    root: [
      {
        name: 'Organic Search',
        value: 45,
        color: '#8884d8',
        children: {
          'Organic Search': [
            { name: 'Google', value: 35, color: '#8884d8' },
            { name: 'Bing', value: 7, color: '#82ca9d' },
            { name: 'Yahoo', value: 3, color: '#ffc658' }
          ]
        }
      },
      {
        name: 'Direct',
        value: 25,
        color: '#82ca9d',
        children: {
          'Direct': [
            { name: 'Bookmarks', value: 15, color: '#82ca9d' },
            { name: 'Type-in', value: 10, color: '#ff7300' }
          ]
        }
      },
      {
        name: 'Social Media',
        value: 20,
        color: '#ffc658',
        children: {
          'Social Media': [
            { name: 'Facebook', value: 8, color: '#ffc658' },
            { name: 'Twitter', value: 5, color: '#ff7300' },
            { name: 'LinkedIn', value: 4, color: '#00ff00' },
            { name: 'Instagram', value: 3, color: '#ff00ff' }
          ]
        }
      },
      {
        name: 'Email',
        value: 6,
        color: '#ff7300',
        children: {
          'Email': [
            { name: 'Newsletter', value: 4, color: '#ff7300' },
            { name: 'Campaigns', value: 2, color: '#00ff00' }
          ]
        }
      },
      {
        name: 'Paid Ads',
        value: 4,
        color: '#00ff00',
        children: {
          'Paid Ads': [
            { name: 'Google Ads', value: 2.5, color: '#00ff00' },
            { name: 'Facebook Ads', value: 1.5, color: '#ff00ff' }
          ]
        }
      }
    ]
  }), []);

  // Get current data based on drill-down level
  const currentData = useMemo(() => {
    let data = drillDownData.root;
    
    for (const level of currentLevel) {
      const parent = data.find(item => item.name === level);
      if (parent?.children) {
        data = parent.children[level] || data;
      }
    }
    
    return data;
  }, [currentLevel, drillDownData]);

  const handlePieClick = (data: any, index: number) => {
    const clickedItem = currentData[index];
    if (clickedItem.children) {
      setCurrentLevel([...currentLevel, clickedItem.name]);
      setSelectedSegment(null);
    } else {
      setSelectedSegment(selectedSegment === clickedItem.name ? null : clickedItem.name);
    }
  };

  const handleBreadcrumbClick = (index: number) => {
    setCurrentLevel(currentLevel.slice(0, index));
    setSelectedSegment(null);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Box
          sx={{
            backgroundColor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            p: 2,
            boxShadow: 2
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
            {data.name}
          </Typography>
          <Typography variant="body2">
            Value: {formatNumber(data.value)}
          </Typography>
          <Typography variant="body2">
            Percentage: {((data.value / currentData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}%
          </Typography>
          {data.children && (
            <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
              Click to drill down
            </Typography>
          )}
        </Box>
      );
    }
    return null;
  };

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null; // Hide labels for small segments
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="h2">
            {title}
          </Typography>
          
          {currentLevel.length > 0 && (
            <IconButton onClick={() => handleBreadcrumbClick(currentLevel.length - 1)}>
              <ArrowBack />
            </IconButton>
          )}
        </Box>

        {/* Breadcrumb Navigation */}
        {currentLevel.length > 0 && (
          <Breadcrumbs sx={{ mb: 2 }}>
            <Link
              component="button"
              variant="body2"
              onClick={() => handleBreadcrumbClick(0)}
              sx={{ textDecoration: 'none' }}
            >
              All Sources
            </Link>
            {currentLevel.map((level, index) => (
              <Link
                key={level}
                component="button"
                variant="body2"
                onClick={() => handleBreadcrumbClick(index + 1)}
                sx={{ textDecoration: 'none' }}
              >
                {level}
              </Link>
            ))}
          </Breadcrumbs>
        )}

        <Box sx={{ display: 'flex', gap: 2 }}>
          {/* Pie Chart */}
          <Box sx={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height={height}>
              <PieChart>
                <Pie
                  data={currentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={CustomLabel}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  onClick={handlePieClick}
                  style={{ cursor: 'pointer' }}
                >
                  {currentData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke={selectedSegment === entry.name ? '#000' : 'none'}
                      strokeWidth={selectedSegment === entry.name ? 2 : 0}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                {showLegend && <Legend />}
              </PieChart>
            </ResponsiveContainer>
          </Box>

          {/* Data List */}
          <Box sx={{ width: 250 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Details
            </Typography>
            <List dense>
              {currentData.map((item, index) => (
                <ListItem
                  key={item.name}
                  sx={{
                    backgroundColor: selectedSegment === item.name ? 'action.selected' : 'transparent',
                    borderRadius: 1,
                    mb: 0.5,
                    cursor: 'pointer'
                  }}
                  onClick={() => handlePieClick(item, index)}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Circle sx={{ color: item.color, fontSize: 16 }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">{item.name}</Typography>
                        {item.children && (
                          <Chip label="Drill down" size="small" variant="outlined" />
                        )}
                      </Box>
                    }
                    secondary={`${formatNumber(item.value)} (${((item.value / currentData.reduce((sum, i) => sum + i.value, 0)) * 100).toFixed(1)}%)`}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
