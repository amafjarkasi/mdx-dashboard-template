'use client';

import { Card, CardContent, Typography, Grid } from '@mui/material';

const metrics = [
  { title: 'Users', value: '1,234' },
  { title: 'Sales', value: '$56,789' },
  { title: 'Conversion Rate', value: '12.3%' },
  { title: 'New Signups', value: '45' },
];

export function KeyMetrics() {
  return (
    <div>
      <Typography variant="h5" gutterBottom>
        Key Metrics
      </Typography>
      <Grid container spacing={3}>
        {metrics.map((metric) => (
          <Grid item xs={12} sm={6} md={3} key={metric.title}>
            <Card>
              <CardContent>
                <Typography variant="h6" component="div">
                  {metric.title}
                </Typography>
                <Typography variant="h4" color="text.secondary">
                  {metric.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </div>
  );
}
