'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Chip,
  IconButton,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';
import { TrendingUp, TrendingDown, TrendingFlat, Refresh } from '@mui/icons-material';
import { generateBusinessData, formatNumber } from '../../utils/dataGenerator';

interface MultiMetricDashboardProps {
  title?: string;
  height?: number;
}

export function MultiMetricDashboard({
  title = 'Business Performance Overview',
  height = 400
}: MultiMetricDashboardProps) {
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'users' | 'performance'>('revenue');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Generate business data
  const businessData = useMemo(() => generateBusinessData(), []);

  // Transform data based on selected metric and timeframe
  const chartData = useMemo(() => {
    switch (selectedMetric) {
      case 'revenue':
        return businessData.revenue.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          value: item.value,
          target: item.value * 1.1, // 10% target increase
          category: item.category
        }));
      
      case 'users':
        const userMap = new Map();
        businessData.users.forEach(item => {
          const date = new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (!userMap.has(date)) {
            userMap.set(date, { date, newUsers: 0, returningUsers: 0 });
          }
          const entry = userMap.get(date);
          if (item.category === 'New Users') {
            entry.newUsers = item.value;
          } else {
            entry.returningUsers = item.value;
          }
        });
        return Array.from(userMap.values());
      
      case 'performance':
        return businessData.performance.map((item, index) => ({
          name: `Product ${index + 1}`,
          efficiency: item.x,
          satisfaction: item.y,
          volume: item.size,
          category: item.category
        }));
      
      default:
        return [];
    }
  }, [selectedMetric, businessData, timeframe]);

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    const metrics = businessData.metrics;
    return [
      {
        name: 'Revenue Growth',
        value: metrics.find(m => m.name === 'Monthly Growth')?.change || 0,
        trend: metrics.find(m => m.name === 'Monthly Growth')?.trend || 'stable'
      },
      {
        name: 'User Acquisition',
        value: metrics.find(m => m.name === 'Active Users')?.change || 0,
        trend: metrics.find(m => m.name === 'Active Users')?.trend || 'stable'
      },
      {
        name: 'Conversion Rate',
        value: metrics.find(m => m.name === 'Conversion Rate')?.change || 0,
        trend: metrics.find(m => m.name === 'Conversion Rate')?.trend || 'stable'
      }
    ];
  }, [businessData.metrics]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp sx={{ color: '#4caf50' }} />;
      case 'down': return <TrendingDown sx={{ color: '#f44336' }} />;
      default: return <TrendingFlat sx={{ color: '#ff9800' }} />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#4caf50';
      case 'down': return '#f44336';
      default: return '#ff9800';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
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
          <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  borderRadius: '50%'
                }}
              />
              <Typography variant="body2">
                {entry.dataKey}: {formatNumber(entry.value)}
              </Typography>
            </Box>
          ))}
        </Box>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (selectedMetric) {
      case 'revenue':
        return (
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="value" fill="#8884d8" name="Actual Revenue" />
            <Line type="monotone" dataKey="target" stroke="#ff7300" name="Target" strokeDasharray="5 5" />
          </ComposedChart>
        );
      
      case 'users':
        return (
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="newUsers" stackId="a" fill="#8884d8" name="New Users" />
            <Bar dataKey="returningUsers" stackId="a" fill="#82ca9d" name="Returning Users" />
          </ComposedChart>
        );
      
      case 'performance':
        return (
          <ScatterChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="efficiency" name="Efficiency" unit="%" />
            <YAxis dataKey="satisfaction" name="Satisfaction" unit="%" />
            <ZAxis dataKey="volume" range={[50, 400]} name="Volume" />
            <RechartsTooltip 
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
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
                        Efficiency: {data.efficiency.toFixed(1)}%
                      </Typography>
                      <Typography variant="body2">
                        Satisfaction: {data.satisfaction.toFixed(1)}%
                      </Typography>
                      <Typography variant="body2">
                        Volume: {formatNumber(data.volume)}
                      </Typography>
                    </Box>
                  );
                }
                return null;
              }}
            />
            <Scatter dataKey="satisfaction" fill="#8884d8" />
          </ScatterChart>
        );
      
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" component="h2">
            {title}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Metric</InputLabel>
              <Select
                value={selectedMetric}
                label="Metric"
                onChange={(e) => setSelectedMetric(e.target.value as any)}
              >
                <MenuItem value="revenue">Revenue</MenuItem>
                <MenuItem value="users">Users</MenuItem>
                <MenuItem value="performance">Performance</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Period</InputLabel>
              <Select
                value={timeframe}
                label="Period"
                onChange={(e) => setTimeframe(e.target.value as any)}
              >
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        {/* Summary Metrics */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {summaryMetrics.map((metric, index) => (
            <Grid item xs={12} sm={4} key={index}>
              <Box
                sx={{
                  p: 2,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {metric.name}
                  </Typography>
                  <Typography variant="h6" sx={{ color: getTrendColor(metric.trend) }}>
                    {metric.value > 0 ? '+' : ''}{metric.value.toFixed(1)}%
                  </Typography>
                </Box>
                {getTrendIcon(metric.trend)}
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Main Chart */}
        <ResponsiveContainer width="100%" height={height}>
          {renderChart()}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
