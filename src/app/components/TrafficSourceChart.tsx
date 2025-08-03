'use client';

import { Card, CardContent, Typography } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Organic', uv: 4000, pv: 2400, amt: 2400 },
  { name: 'Referral', uv: 3000, pv: 1398, amt: 2210 },
  { name: 'Direct', uv: 2000, pv: 9800, amt: 2290 },
  { name: 'Social', uv: 2780, pv: 3908, amt: 2000 },
];

export function TrafficSourceChart() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Traffic Sources
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="pv" fill="#8884d8" />
            <Bar dataKey="uv" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
