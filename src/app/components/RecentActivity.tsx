'use client';

import { Card, CardContent, Typography, List, ListItem, ListItemText, Divider } from '@mui/material';

const activities = [
  { id: 1, primary: 'New user registered', secondary: 'John Doe' },
  { id: 2, primary: 'Subscription renewed', secondary: 'Jane Smith' },
  { id: 3, primary: 'New order placed', secondary: 'Order #1234' },
  { id: 4, primary: 'Server rebooted', secondary: 'Server A' },
];

export function RecentActivity() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Recent Activity
        </Typography>
        <List>
          {activities.map((activity, index) => (
            <div key={activity.id}>
              <ListItem>
                <ListItemText primary={activity.primary} secondary={activity.secondary} />
              </ListItem>
              {index < activities.length - 1 && <Divider />}
            </div>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}
