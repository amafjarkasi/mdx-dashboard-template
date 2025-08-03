'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { generateBusinessData, RealTimeDataSimulator } from '../utils/dataGenerator';

export interface DataState {
  metrics: any[];
  charts: {
    revenue: any[];
    users: any[];
    traffic: any[];
    performance: any[];
  };
  realTimeData: any[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  connectionStatus: 'connected' | 'disconnected' | 'connecting';
}

export type DataAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'UPDATE_METRICS'; payload: any[] }
  | { type: 'UPDATE_CHARTS'; payload: Partial<DataState['charts']> }
  | { type: 'UPDATE_REALTIME'; payload: any[] }
  | { type: 'SET_CONNECTION_STATUS'; payload: DataState['connectionStatus'] }
  | { type: 'REFRESH_ALL_DATA' };

const initialState: DataState = {
  metrics: [],
  charts: {
    revenue: [],
    users: [],
    traffic: [],
    performance: []
  },
  realTimeData: [],
  loading: false,
  error: null,
  lastUpdated: null,
  connectionStatus: 'disconnected'
};

function dataReducer(state: DataState, action: DataAction): DataState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'UPDATE_METRICS':
      return {
        ...state,
        metrics: action.payload,
        lastUpdated: new Date(),
        loading: false,
        error: null
      };
    
    case 'UPDATE_CHARTS':
      return {
        ...state,
        charts: { ...state.charts, ...action.payload },
        lastUpdated: new Date(),
        loading: false,
        error: null
      };
    
    case 'UPDATE_REALTIME':
      return {
        ...state,
        realTimeData: action.payload,
        lastUpdated: new Date()
      };
    
    case 'SET_CONNECTION_STATUS':
      return { ...state, connectionStatus: action.payload };
    
    case 'REFRESH_ALL_DATA':
      const newData = generateBusinessData();
      return {
        ...state,
        metrics: newData.metrics,
        charts: {
          revenue: newData.revenue,
          users: newData.users,
          traffic: newData.traffic,
          performance: newData.performance
        },
        lastUpdated: new Date(),
        loading: false,
        error: null
      };
    
    default:
      return state;
  }
}

interface DataContextType {
  state: DataState;
  dispatch: React.Dispatch<DataAction>;
  refreshData: () => void;
  startRealTimeUpdates: () => void;
  stopRealTimeUpdates: () => void;
  subscribeToMetric: (metricId: string, callback: (data: any) => void) => () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  const realTimeSimulatorRef = React.useRef<RealTimeDataSimulator | null>(null);
  const subscribersRef = React.useRef<Map<string, Set<(data: any) => void>>>(new Map());

  // Initialize data on mount
  useEffect(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'connecting' });
    
    // Simulate initial data load
    setTimeout(() => {
      dispatch({ type: 'REFRESH_ALL_DATA' });
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'connected' });
    }, 1000);

    // Initialize real-time simulator
    realTimeSimulatorRef.current = new RealTimeDataSimulator(50);
    
    return () => {
      if (realTimeSimulatorRef.current) {
        realTimeSimulatorRef.current.stop();
      }
    };
  }, []);

  const refreshData = useCallback(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    // Simulate API call delay
    setTimeout(() => {
      dispatch({ type: 'REFRESH_ALL_DATA' });
      
      // Notify subscribers
      const subscribers = subscribersRef.current.get('refresh');
      if (subscribers) {
        subscribers.forEach(callback => callback(state));
      }
    }, 500);
  }, [state]);

  const startRealTimeUpdates = useCallback(() => {
    if (realTimeSimulatorRef.current) {
      const unsubscribe = realTimeSimulatorRef.current.subscribe((data) => {
        dispatch({ type: 'UPDATE_REALTIME', payload: data });
        
        // Notify real-time subscribers
        const subscribers = subscribersRef.current.get('realtime');
        if (subscribers) {
          subscribers.forEach(callback => callback(data));
        }
      });

      realTimeSimulatorRef.current.start(2000); // Update every 2 seconds
      
      return unsubscribe;
    }
  }, []);

  const stopRealTimeUpdates = useCallback(() => {
    if (realTimeSimulatorRef.current) {
      realTimeSimulatorRef.current.stop();
    }
  }, []);

  const subscribeToMetric = useCallback((metricId: string, callback: (data: any) => void) => {
    if (!subscribersRef.current.has(metricId)) {
      subscribersRef.current.set(metricId, new Set());
    }
    
    const subscribers = subscribersRef.current.get(metricId)!;
    subscribers.add(callback);
    
    // Return unsubscribe function
    return () => {
      subscribers.delete(callback);
      if (subscribers.size === 0) {
        subscribersRef.current.delete(metricId);
      }
    };
  }, []);

  // Auto-refresh data every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (state.connectionStatus === 'connected') {
        refreshData();
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refreshData, state.connectionStatus]);

  // Simulate connection issues occasionally
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.05) { // 5% chance of connection issue
        dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'disconnected' });
        dispatch({ type: 'SET_ERROR', payload: 'Connection lost. Attempting to reconnect...' });
        
        // Simulate reconnection
        setTimeout(() => {
          dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'connected' });
          dispatch({ type: 'SET_ERROR', payload: null });
        }, 3000);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const value: DataContextType = {
    state,
    dispatch,
    refreshData,
    startRealTimeUpdates,
    stopRealTimeUpdates,
    subscribeToMetric
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

// Custom hooks for specific data types
export function useMetrics() {
  const { state } = useData();
  return {
    metrics: state.metrics,
    loading: state.loading,
    error: state.error,
    lastUpdated: state.lastUpdated
  };
}

export function useChartData(chartType: keyof DataState['charts']) {
  const { state } = useData();
  return {
    data: state.charts[chartType],
    loading: state.loading,
    error: state.error,
    lastUpdated: state.lastUpdated
  };
}

export function useRealTimeData() {
  const { state, startRealTimeUpdates, stopRealTimeUpdates } = useData();
  
  useEffect(() => {
    const unsubscribe = startRealTimeUpdates();
    return () => {
      stopRealTimeUpdates();
      if (unsubscribe) unsubscribe();
    };
  }, [startRealTimeUpdates, stopRealTimeUpdates]);

  return {
    data: state.realTimeData,
    connectionStatus: state.connectionStatus,
    lastUpdated: state.lastUpdated
  };
}

export function useConnectionStatus() {
  const { state } = useData();
  return {
    status: state.connectionStatus,
    isConnected: state.connectionStatus === 'connected',
    error: state.error
  };
}
