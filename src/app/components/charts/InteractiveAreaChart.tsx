'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip
} from '@mui/material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  Brush
} from 'recharts';
import { generateTimeSeriesData, formatNumber } from '../../utils/dataGenerator';

interface InteractiveAreaChartProps {
  title?: string;
  height?: number;
  showBrush?: boolean;
  showLegend?: boolean;
}

export function InteractiveAreaChart({
  title = 'Revenue & User Analytics',
  height = 400,
  showBrush = true,
  showLegend = true
}: InteractiveAreaChartProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [chartType, setChartType] = useState<'stacked' | 'separate'>('stacked');
  const [selectedSeries, setSelectedSeries] = useState<string[]>(['Revenue', 'Users', 'Orders']);

  // Generate data based on time range
  const rawData = useMemo(() => {
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    return generateTimeSeriesData(days, ['Revenue', 'Users', 'Orders'], 1000);
  }, [timeRange]);

  // Transform data for chart
  const chartData = useMemo(() => {
    const dataMap = new Map<string, any>();
    
    rawData.forEach(item => {
      const date = item.date;
      if (!dataMap.has(date)) {
        dataMap.set(date, { date });
      }
      const entry = dataMap.get(date);
      entry[item.category!] = item.value;
    });

    return Array.from(dataMap.values()).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [rawData]);

  const handleSeriesToggle = (series: string) => {
    setSelectedSeries(prev => 
      prev.includes(series) 
        ? prev.filter(s => s !== series)
        : [...prev, series]
    );
  };

  const colors = {
    Revenue: '#8884d8',
    Users: '#82ca9d',
    Orders: '#ffc658'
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
            {new Date(label).toLocaleDateString()}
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

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" component="h2">
            {title}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value as any)}
              >
                <MenuItem value="7d">7 Days</MenuItem>
                <MenuItem value="30d">30 Days</MenuItem>
                <MenuItem value="90d">90 Days</MenuItem>
              </Select>
            </FormControl>

            <ToggleButtonGroup
              value={chartType}
              exclusive
              onChange={(_, value) => value && setChartType(value)}
              size="small"
            >
              <ToggleButton value="stacked">Stacked</ToggleButton>
              <ToggleButton value="separate">Separate</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>

        {/* Series Selection */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Data Series:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {Object.keys(colors).map(series => (
              <Chip
                key={series}
                label={series}
                onClick={() => handleSeriesToggle(series)}
                color={selectedSeries.includes(series) ? 'primary' : 'default'}
                variant={selectedSeries.includes(series) ? 'filled' : 'outlined'}
                sx={{
                  '&.MuiChip-colorPrimary': {
                    backgroundColor: colors[series as keyof typeof colors],
                    color: 'white'
                  }
                }}
              />
            ))}
          </Box>
        </Box>

        <ResponsiveContainer width="100%" height={height}>
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
              })}
            />
            <YAxis tickFormatter={(value) => formatNumber(value)} />
            <RechartsTooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            
            {selectedSeries.map((series, index) => (
              <Area
                key={series}
                type="monotone"
                dataKey={series}
                stackId={chartType === 'stacked' ? '1' : series}
                stroke={colors[series as keyof typeof colors]}
                fill={colors[series as keyof typeof colors]}
                fillOpacity={0.6}
                strokeWidth={2}
              />
            ))}
            
            {showBrush && (
              <Brush 
                dataKey="date" 
                height={30}
                stroke={colors.Revenue}
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric' 
                })}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
