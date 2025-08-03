'use client';

import { Card, CardContent, Typography, TextField, Button, Box } from '@mui/material';

export function ProfileSettings() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Profile Settings
        </Typography>
        <Box component="form" noValidate autoComplete="off">
          <TextField
            fullWidth
            label="Full Name"
            defaultValue="John Doe"
            margin="normal"
          />
          <TextField
            fullWidth
            label="Email Address"
            defaultValue="john.doe@example.com"
            margin="normal"
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
          />
          <Button variant="contained" sx={{ mt: 2 }}>
            Save Changes
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
