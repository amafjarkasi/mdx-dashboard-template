'use client';

import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  useTheme
} from '@mui/material';

export interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  thickness?: number;
  showValue?: boolean;
  showMinMax?: boolean;
  segments?: Array<{ min: number; max: number; color: string; label?: string }>;
  card?: boolean;
  animated?: boolean;
}

export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  unit = '',
  size = 'medium',
  color = 'primary',
  thickness = 8,
  showValue = true,
  showMinMax = false,
  segments,
  card = false,
  animated = true
}: GaugeProps) {
  const theme = useTheme();
  
  const normalizedValue = Math.min(Math.max(value, min), max);
  const percentage = ((normalizedValue - min) / (max - min)) * 100;
  
  const getSize = () => {
    switch (size) {
      case 'small': return 120;
      case 'large': return 200;
      default: return 160;
    }
  };

  const gaugeSize = getSize();
  const radius = (gaugeSize - thickness) / 2;
  const circumference = Math.PI * radius; // Half circle
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getSegmentColor = (val: number) => {
    if (!segments) return theme.palette[color].main;
    
    const segment = segments.find(s => val >= s.min && val <= s.max);
    return segment ? segment.color : theme.palette[color].main;
  };

  const renderSegments = () => {
    if (!segments) return null;

    return segments.map((segment, index) => {
      const segmentStart = ((segment.min - min) / (max - min)) * 100;
      const segmentEnd = ((segment.max - min) / (max - min)) * 100;
      const segmentLength = (segmentEnd - segmentStart) / 100 * circumference;
      const segmentOffset = circumference - (segmentStart / 100 * circumference);

      return (
        <circle
          key={index}
          cx={gaugeSize / 2}
          cy={gaugeSize / 2}
          r={radius}
          fill="none"
          stroke={segment.color}
          strokeWidth={thickness}
          strokeDasharray={`${segmentLength} ${circumference}`}
          strokeDashoffset={segmentOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${gaugeSize / 2} ${gaugeSize / 2})`}
          style={{
            transition: animated ? 'stroke-dashoffset 0.5s ease-in-out' : 'none'
          }}
        />
      );
    });
  };

  const gaugeElement = (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {label && (
        <Typography
          variant={size === 'small' ? 'body2' : 'h6'}
          color="text.primary"
          fontWeight={500}
          sx={{ mb: 2 }}
        >
          {label}
        </Typography>
      )}
      
      <Box sx={{ position: 'relative' }}>
        <svg width={gaugeSize} height={gaugeSize / 2 + 20}>
          {/* Background arc */}
          <circle
            cx={gaugeSize / 2}
            cy={gaugeSize / 2}
            r={radius}
            fill="none"
            stroke={theme.palette.grey[200]}
            strokeWidth={thickness}
            strokeDasharray={circumference}
            strokeDashoffset={0}
            strokeLinecap="round"
            transform={`rotate(-90 ${gaugeSize / 2} ${gaugeSize / 2})`}
          />
          
          {/* Segments or single progress arc */}
          {segments ? renderSegments() : (
            <circle
              cx={gaugeSize / 2}
              cy={gaugeSize / 2}
              r={radius}
              fill="none"
              stroke={getSegmentColor(normalizedValue)}
              strokeWidth={thickness}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${gaugeSize / 2} ${gaugeSize / 2})`}
              style={{
                transition: animated ? 'stroke-dashoffset 0.5s ease-in-out' : 'none'
              }}
            />
          )}
          
          {/* Min/Max labels */}
          {showMinMax && (
            <>
              <text
                x={thickness}
                y={gaugeSize / 2 + 5}
                textAnchor="start"
                fontSize={size === 'small' ? 10 : 12}
                fill={theme.palette.text.secondary}
              >
                {min}
              </text>
              <text
                x={gaugeSize - thickness}
                y={gaugeSize / 2 + 5}
                textAnchor="end"
                fontSize={size === 'small' ? 10 : 12}
                fill={theme.palette.text.secondary}
              >
                {max}
              </text>
            </>
          )}
        </svg>
        
        {/* Center value */}
        {showValue && (
          <Box
            sx={{
              position: 'absolute',
              top: '60%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}
          >
            <Typography
              variant={size === 'small' ? 'h6' : size === 'large' ? 'h4' : 'h5'}
              color="text.primary"
              fontWeight="bold"
            >
              {normalizedValue.toLocaleString()}
            </Typography>
            {unit && (
              <Typography
                variant="caption"
                color="text.secondary"
              >
                {unit}
              </Typography>
            )}
          </Box>
        )}
      </Box>
      
      {/* Segment labels */}
      {segments && (
        <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          {segments.map((segment, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  bgcolor: segment.color,
                  borderRadius: '50%'
                }}
              />
              <Typography variant="caption" color="text.secondary">
                {segment.label || `${segment.min}-${segment.max}`}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  if (card) {
    return (
      <Card>
        <CardContent>
          {gaugeElement}
        </CardContent>
      </Card>
    );
  }

  return gaugeElement;
}
