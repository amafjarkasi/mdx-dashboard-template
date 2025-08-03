'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface PerformanceMetrics {
  renderTime: number;
  updateFrequency: number;
  memoryUsage: number;
  componentUpdates: number;
  lastUpdate: Date;
  averageRenderTime: number;
  peakMemoryUsage: number;
}

export interface PerformanceConfig {
  enableMonitoring: boolean;
  sampleRate: number; // 0-1, percentage of renders to monitor
  maxSamples: number;
  alertThresholds: {
    renderTime: number; // ms
    memoryUsage: number; // MB
    updateFrequency: number; // updates per second
  };
}

const defaultConfig: PerformanceConfig = {
  enableMonitoring: process.env.NODE_ENV === 'development',
  sampleRate: 0.1, // Monitor 10% of renders
  maxSamples: 100,
  alertThresholds: {
    renderTime: 16, // 60fps threshold
    memoryUsage: 100, // 100MB
    updateFrequency: 30 // 30 updates per second
  }
};

export function usePerformanceMonitor(
  componentName: string,
  config: Partial<PerformanceConfig> = {}
) {
  const finalConfig = { ...defaultConfig, ...config };
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    updateFrequency: 0,
    memoryUsage: 0,
    componentUpdates: 0,
    lastUpdate: new Date(),
    averageRenderTime: 0,
    peakMemoryUsage: 0
  });

  const renderStartTime = useRef<number>(0);
  const renderTimes = useRef<number[]>([]);
  const updateTimes = useRef<number[]>([]);
  const componentUpdateCount = useRef<number>(0);
  const lastAlertTime = useRef<{ [key: string]: number }>({});

  // Start render timing
  const startRender = useCallback(() => {
    if (!finalConfig.enableMonitoring || Math.random() > finalConfig.sampleRate) {
      return;
    }
    renderStartTime.current = performance.now();
  }, [finalConfig.enableMonitoring, finalConfig.sampleRate]);

  // End render timing and update metrics
  const endRender = useCallback(() => {
    if (!finalConfig.enableMonitoring || renderStartTime.current === 0) {
      return;
    }

    const renderTime = performance.now() - renderStartTime.current;
    renderStartTime.current = 0;

    // Update render times
    renderTimes.current.push(renderTime);
    if (renderTimes.current.length > finalConfig.maxSamples) {
      renderTimes.current.shift();
    }

    // Update component update count and frequency
    componentUpdateCount.current++;
    const now = Date.now();
    updateTimes.current.push(now);
    
    // Keep only updates from the last second for frequency calculation
    updateTimes.current = updateTimes.current.filter(time => now - time < 1000);

    // Get memory usage (if available)
    const memoryUsage = (performance as any).memory 
      ? (performance as any).memory.usedJSHeapSize / 1024 / 1024 
      : 0;

    // Calculate metrics
    const averageRenderTime = renderTimes.current.reduce((a, b) => a + b, 0) / renderTimes.current.length;
    const peakMemoryUsage = Math.max(metrics.peakMemoryUsage, memoryUsage);

    const newMetrics: PerformanceMetrics = {
      renderTime,
      updateFrequency: updateTimes.current.length,
      memoryUsage,
      componentUpdates: componentUpdateCount.current,
      lastUpdate: new Date(),
      averageRenderTime,
      peakMemoryUsage
    };

    setMetrics(newMetrics);

    // Check for performance issues
    checkPerformanceAlerts(newMetrics);
  }, [finalConfig.enableMonitoring, finalConfig.maxSamples, metrics.peakMemoryUsage]);

  const checkPerformanceAlerts = useCallback((currentMetrics: PerformanceMetrics) => {
    const now = Date.now();
    const alertCooldown = 5000; // 5 seconds between same type of alerts

    // Check render time
    if (currentMetrics.renderTime > finalConfig.alertThresholds.renderTime) {
      const lastAlert = lastAlertTime.current.renderTime || 0;
      if (now - lastAlert > alertCooldown) {
        console.warn(`[Performance] ${componentName}: Slow render detected (${currentMetrics.renderTime.toFixed(2)}ms)`);
        lastAlertTime.current.renderTime = now;
      }
    }

    // Check memory usage
    if (currentMetrics.memoryUsage > finalConfig.alertThresholds.memoryUsage) {
      const lastAlert = lastAlertTime.current.memoryUsage || 0;
      if (now - lastAlert > alertCooldown) {
        console.warn(`[Performance] ${componentName}: High memory usage detected (${currentMetrics.memoryUsage.toFixed(2)}MB)`);
        lastAlertTime.current.memoryUsage = now;
      }
    }

    // Check update frequency
    if (currentMetrics.updateFrequency > finalConfig.alertThresholds.updateFrequency) {
      const lastAlert = lastAlertTime.current.updateFrequency || 0;
      if (now - lastAlert > alertCooldown) {
        console.warn(`[Performance] ${componentName}: High update frequency detected (${currentMetrics.updateFrequency} updates/sec)`);
        lastAlertTime.current.updateFrequency = now;
      }
    }
  }, [componentName, finalConfig.alertThresholds]);

  // Reset metrics
  const resetMetrics = useCallback(() => {
    renderTimes.current = [];
    updateTimes.current = [];
    componentUpdateCount.current = 0;
    setMetrics({
      renderTime: 0,
      updateFrequency: 0,
      memoryUsage: 0,
      componentUpdates: 0,
      lastUpdate: new Date(),
      averageRenderTime: 0,
      peakMemoryUsage: 0
    });
  }, []);

  // Get performance summary
  const getPerformanceSummary = useCallback(() => {
    return {
      componentName,
      isHealthy: 
        metrics.averageRenderTime < finalConfig.alertThresholds.renderTime &&
        metrics.memoryUsage < finalConfig.alertThresholds.memoryUsage &&
        metrics.updateFrequency < finalConfig.alertThresholds.updateFrequency,
      metrics,
      recommendations: getPerformanceRecommendations()
    };
  }, [componentName, metrics, finalConfig.alertThresholds]);

  const getPerformanceRecommendations = useCallback(() => {
    const recommendations: string[] = [];

    if (metrics.averageRenderTime > finalConfig.alertThresholds.renderTime) {
      recommendations.push('Consider optimizing render logic or using React.memo()');
    }

    if (metrics.updateFrequency > finalConfig.alertThresholds.updateFrequency) {
      recommendations.push('Reduce update frequency or implement debouncing');
    }

    if (metrics.memoryUsage > finalConfig.alertThresholds.memoryUsage) {
      recommendations.push('Check for memory leaks or optimize data structures');
    }

    return recommendations;
  }, [metrics, finalConfig.alertThresholds]);

  // Auto-start render timing on component mount/update
  useEffect(() => {
    startRender();
    return () => {
      endRender();
    };
  });

  return {
    metrics,
    startRender,
    endRender,
    resetMetrics,
    getPerformanceSummary,
    isMonitoring: finalConfig.enableMonitoring
  };
}

// Hook for monitoring data update performance
export function useDataUpdatePerformance() {
  const updateTimes = useRef<number[]>([]);
  const [stats, setStats] = useState({
    averageUpdateTime: 0,
    totalUpdates: 0,
    updatesPerSecond: 0,
    lastUpdate: null as Date | null
  });

  const recordUpdate = useCallback((startTime: number) => {
    const updateTime = performance.now() - startTime;
    const now = Date.now();
    
    updateTimes.current.push(updateTime);
    
    // Keep only last 100 updates
    if (updateTimes.current.length > 100) {
      updateTimes.current.shift();
    }

    // Calculate stats
    const averageUpdateTime = updateTimes.current.reduce((a, b) => a + b, 0) / updateTimes.current.length;
    const recentUpdates = updateTimes.current.filter((_, index) => 
      index >= updateTimes.current.length - 10
    );
    const updatesPerSecond = recentUpdates.length / (recentUpdates.length > 0 ? 1 : 1);

    setStats({
      averageUpdateTime,
      totalUpdates: updateTimes.current.length,
      updatesPerSecond,
      lastUpdate: new Date()
    });
  }, []);

  const startUpdate = useCallback(() => {
    return performance.now();
  }, []);

  const endUpdate = useCallback((startTime: number) => {
    recordUpdate(startTime);
  }, [recordUpdate]);

  return {
    stats,
    startUpdate,
    endUpdate
  };
}
