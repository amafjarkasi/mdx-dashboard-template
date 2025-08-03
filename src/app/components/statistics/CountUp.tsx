'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Typography, Box } from '@mui/material';

export interface CountUpProps {
  end: number;
  start?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  preserveValue?: boolean;
  useEasing?: boolean;
  useGrouping?: boolean;
  onComplete?: () => void;
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2';
  color?: string;
  fontWeight?: number | string;
}

export function CountUp({
  end,
  start = 0,
  duration = 2000,
  decimals = 0,
  prefix = '',
  suffix = '',
  separator = ',',
  preserveValue = false,
  useEasing = true,
  useGrouping = true,
  onComplete,
  variant = 'h4',
  color,
  fontWeight = 'bold'
}: CountUpProps) {
  const [currentValue, setCurrentValue] = useState(preserveValue ? end : start);
  const [isAnimating, setIsAnimating] = useState(false);
  const frameRef = useRef<number>();
  const startTimeRef = useRef<number>();

  const easeOutExpo = (t: number): number => {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  };

  const formatNumber = (value: number): string => {
    const fixedValue = value.toFixed(decimals);
    
    if (useGrouping) {
      const parts = fixedValue.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
      return parts.join('.');
    }
    
    return fixedValue;
  };

  const animate = (timestamp: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp;
    }

    const elapsed = timestamp - startTimeRef.current;
    const progress = Math.min(elapsed / duration, 1);

    let easedProgress = progress;
    if (useEasing) {
      easedProgress = easeOutExpo(progress);
    }

    const currentVal = start + (end - start) * easedProgress;
    setCurrentValue(currentVal);

    if (progress < 1) {
      frameRef.current = requestAnimationFrame(animate);
    } else {
      setIsAnimating(false);
      setCurrentValue(end);
      onComplete?.();
    }
  };

  const startAnimation = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    startTimeRef.current = undefined;
    
    if (!preserveValue) {
      setCurrentValue(start);
    }
    
    frameRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    startAnimation();
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [end, start, duration]);

  useEffect(() => {
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return (
    <Typography
      variant={variant}
      component="span"
      sx={{
        color: color,
        fontWeight: fontWeight,
        fontVariantNumeric: 'tabular-nums'
      }}
    >
      {prefix}{formatNumber(currentValue)}{suffix}
    </Typography>
  );
}

// Utility hook for multiple count-up animations
export function useCountUp(
  targets: number[],
  options: Omit<CountUpProps, 'end'> = {}
) {
  const [values, setValues] = useState(targets.map(() => options.start || 0));
  const [isAnimating, setIsAnimating] = useState(false);

  const startAnimation = () => {
    setIsAnimating(true);
    // Implementation would handle multiple simultaneous animations
    // This is a simplified version
    targets.forEach((target, index) => {
      // Each target would have its own animation logic
    });
  };

  return {
    values,
    isAnimating,
    startAnimation
  };
}
