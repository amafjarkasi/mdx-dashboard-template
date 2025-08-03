'use client';

import { Card, CardContent, Typography, FormGroup, FormControlLabel, Switch } from '@mui/material';

export function NotificationSettings() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Notification Settings
        </Typography>
        <FormGroup>
          <FormControlLabel control={<Switch defaultChecked />} label="Email Notifications" />
          <FormControlLabel control={<Switch />} label="Push Notifications" />
          <FormControlLabel control={<Switch defaultChecked />} label="Weekly Reports" />
        </FormGroup>
      </CardContent>
    </Card>
  );
}
