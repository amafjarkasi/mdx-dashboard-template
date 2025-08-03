'use client';

import { useState } from 'react';
import { Button, Typography } from '@mui/material';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <Typography variant="h4">A Simple Counter</Typography>
      <Typography paragraph>This is an interactive React component embedded in an MDX file.</Typography>
      <p>Current count: {count}</p>
      <Button variant="contained" onClick={() => setCount(count + 1)}>
        Increment
      </Button>
    </div>
  );
}
