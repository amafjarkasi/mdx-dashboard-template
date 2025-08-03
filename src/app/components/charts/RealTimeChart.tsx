'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Chip,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { PlayArrow, Pause, Refresh } from '@mui/icons-material';
import { RealTimeDataSimulator, formatNumber } from '../../utils/dataGenerator';

interface RealTimeChartProps {
  title?: string;
  height?: number;
  updateInterval?: number;
  maxDataPoints?: number;
}

export function RealTimeChart({
  title = 'Real-Time Metrics',
  height = 300,
  updateInterval = 2000,
  maxDataPoints = 20
}: RealTimeChartProps) {
  const [data, setData] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showAnimation, setShowAnimation] = useState(true);
  const [currentValue, setCurrentValue] = useState(0);
  const [trend, setTrend] = useState<'up' | 'down' | 'stable'>('stable');
  
  const simulatorRef = useRef<RealTimeDataSimulator | null>(null);
  const previousValueRef = useRef(0);

  useEffect(() => {
    simulatorRef.current = new RealTimeDataSimulator(maxDataPoints);
    
    const unsubscribe = simulatorRef.current.subscribe((newData) => {
      const formattedData = newData.map((point, index) => ({
        time: new Date(point.date).toLocaleTimeString('en-US', { 
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        value: point.value,
        index
      }));
      
      setData(formattedData);
      
      if (formattedData.length > 0) {
        const latest = formattedData[formattedData.length - 1].value;
        setCurrentValue(latest);
        
        // Determine trend
        const previous = previousValueRef.current;
        if (latest > previous + 2) {
          setTrend('up');
        } else if (latest < previous - 2) {
          setTrend('down');
        } else {
          setTrend('stable');
        }
        previousValueRef.current = latest;
      }
    });

    return () => {
      unsubscribe();
      if (simulatorRef.current) {
        simulatorRef.current.stop();
      }
    };
  }, [maxDataPoints]);

  const handleToggleSimulation = () => {
    if (!simulatorRef.current) return;
    
    if (isRunning) {
      simulatorRef.current.stop();
    } else {
      simulatorRef.current.start(updateInterval);
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    if (simulatorRef.current) {
      simulatorRef.current.stop();
      setIsRunning(false);
      
      // Create new simulator to reset data
      simulatorRef.current = new RealTimeDataSimulator(maxDataPoints);
      const unsubscribe = simulatorRef.current.subscribe((newData) => {
        const formattedData = newData.map((point, index) => ({
          time: new Date(point.date).toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }),
          value: point.value,
          index
        }));
        setData(formattedData);
      });
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up': return '#4caf50';
      case 'down': return '#f44336';
      default: return '#ff9800';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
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
          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
            Time: {label}
          </Typography>
          <Typography variant="body2">
            Value: {formatNumber(payload[0].value)}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!showAnimation) return null;
    
    // Only show dot for the latest point
    const isLatest = payload.index === data.length - 1;
    if (!isLatest) return null;

    return (
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill={getTrendColor()}
        stroke="#fff"
        strokeWidth={2}
        style={{
          animation: 'pulse 1s infinite'
        }}
      />
    );
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="h2">
            {title}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={showAnimation}
                  onChange={(e) => setShowAnimation(e.target.checked)}
                  size="small"
                />
              }
              label="Animation"
              sx={{ mr: 1 }}
            />
            
            <IconButton onClick={handleReset} size="small">
              <Refresh />
            </IconButton>
            
            <IconButton 
              onClick={handleToggleSimulation}
              color={isRunning ? 'secondary' : 'primary'}
            >
              {isRunning ? <Pause /> : <PlayArrow />}
            </IconButton>
          </Box>
        </Box>

        {/* Current Value Display */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <Typography variant="h4" component="div">
            {formatNumber(currentValue)}
          </Typography>
          <Chip
            label={`${getTrendIcon()} ${trend.toUpperCase()}`}
            size="small"
            sx={{
              backgroundColor: getTrendColor(),
              color: 'white',
              fontWeight: 'bold'
            }}
          />
          <Chip
            label={isRunning ? 'LIVE' : 'PAUSED'}
            size="small"
            color={isRunning ? 'success' : 'default'}
            variant={isRunning ? 'filled' : 'outlined'}
          />
        </Box>

        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis 
              domain={['dataMin - 10', 'dataMax + 10']}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="value"
              stroke={getTrendColor()}
              strokeWidth={2}
              dot={<CustomDot />}
              activeDot={{ r: 4, stroke: getTrendColor(), strokeWidth: 2 }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>

        <style jsx>{`
          @keyframes pulse {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.2);
              opacity: 0.7;
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
        `}</style>
      </CardContent>
    </Card>
  );
}
