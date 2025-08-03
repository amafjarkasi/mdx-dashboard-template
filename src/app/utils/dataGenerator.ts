// Utility functions for generating realistic dashboard data

export interface TimeSeriesData {
  date: string;
  value: number;
  category?: string;
}

export interface MetricData {
  name: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

export interface CategoryData {
  name: string;
  value: number;
  percentage: number;
  color?: string;
}

export interface ScatterData {
  x: number;
  y: number;
  size: number;
  category: string;
}

// Generate time series data for charts
export function generateTimeSeriesData(
  days: number = 30,
  categories: string[] = ['Revenue', 'Users', 'Orders'],
  baseValue: number = 1000
): TimeSeriesData[] {
  const data: TimeSeriesData[] = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    categories.forEach(category => {
      const trend = Math.sin(i * 0.1) * 0.3; // Seasonal trend
      const noise = (Math.random() - 0.5) * 0.4; // Random variation
      const growth = i * 0.02; // Growth over time
      
      const value = baseValue * (1 + trend + noise + growth);
      
      data.push({
        date: date.toISOString().split('T')[0],
        value: Math.round(value),
        category
      });
    });
  }

  return data;
}

// Generate metrics with trends
export function generateMetrics(): MetricData[] {
  const metrics = [
    { name: 'Total Revenue', base: 125000 },
    { name: 'Active Users', base: 8500 },
    { name: 'Conversion Rate', base: 3.2 },
    { name: 'Avg Order Value', base: 85 },
    { name: 'Customer Satisfaction', base: 4.6 },
    { name: 'Monthly Growth', base: 12.5 }
  ];

  return metrics.map(metric => {
    const change = (Math.random() - 0.4) * 20; // Bias towards positive
    const trend = change > 1 ? 'up' : change < -1 ? 'down' : 'stable';
    
    return {
      name: metric.name,
      value: metric.base + (metric.base * change / 100),
      change: Math.round(change * 10) / 10,
      trend
    };
  });
}

// Generate category data for pie charts
export function generateCategoryData(categories: string[]): CategoryData[] {
  const colors = [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7300', 
    '#00ff00', '#ff00ff', '#00ffff', '#ff0000'
  ];
  
  const values = categories.map(() => Math.random() * 100 + 20);
  const total = values.reduce((sum, val) => sum + val, 0);
  
  return categories.map((name, index) => ({
    name,
    value: Math.round(values[index]),
    percentage: Math.round((values[index] / total) * 100),
    color: colors[index % colors.length]
  }));
}

// Generate scatter plot data
export function generateScatterData(count: number = 50): ScatterData[] {
  const categories = ['Product A', 'Product B', 'Product C', 'Product D'];
  
  return Array.from({ length: count }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 50 + 10,
    category: categories[Math.floor(Math.random() * categories.length)]
  }));
}

// Real-time data simulation
export class RealTimeDataSimulator {
  private data: TimeSeriesData[] = [];
  private callbacks: ((data: TimeSeriesData[]) => void)[] = [];
  private interval: NodeJS.Timeout | null = null;

  constructor(private maxPoints: number = 20) {
    this.initializeData();
  }

  private initializeData() {
    const now = new Date();
    for (let i = this.maxPoints - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 5000); // 5 second intervals
      this.data.push({
        date: date.toISOString(),
        value: Math.random() * 100 + 50
      });
    }
  }

  start(intervalMs: number = 5000) {
    if (this.interval) return;
    
    this.interval = setInterval(() => {
      const newPoint: TimeSeriesData = {
        date: new Date().toISOString(),
        value: Math.random() * 100 + 50
      };
      
      this.data.push(newPoint);
      if (this.data.length > this.maxPoints) {
        this.data.shift();
      }
      
      this.callbacks.forEach(callback => callback([...this.data]));
    }, intervalMs);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  subscribe(callback: (data: TimeSeriesData[]) => void) {
    this.callbacks.push(callback);
    callback([...this.data]); // Send initial data
    
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  getData() {
    return [...this.data];
  }
}

// Format numbers for display
export function formatNumber(num: number, type: 'currency' | 'percentage' | 'number' = 'number'): string {
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(num);
    case 'percentage':
      return `${num.toFixed(1)}%`;
    default:
      return new Intl.NumberFormat('en-US').format(Math.round(num));
  }
}

// Generate realistic business data
export function generateBusinessData() {
  return {
    revenue: generateTimeSeriesData(30, ['Revenue'], 50000),
    users: generateTimeSeriesData(30, ['New Users', 'Returning Users'], 1000),
    traffic: generateCategoryData(['Organic Search', 'Direct', 'Social Media', 'Email', 'Paid Ads']),
    performance: generateScatterData(30),
    metrics: generateMetrics()
  };
}
