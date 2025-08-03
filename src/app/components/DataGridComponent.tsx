'use client';

import { DataGrid, GridRowsProp, GridColDef } from '@mui/x-data-grid';
import { Card, CardContent, Typography } from '@mui/material';

const rows: GridRowsProp = [
  { id: 1, col1: 'Hello', col2: 'World' },
  { id: 2, col1: 'DataGridPro', col2: 'is Awesome' },
  { id: 3, col1: 'MUI', col2: 'is Amazing' },
  { id: 4, col1: 'Hello', col2: 'World' },
  { id: 5, col1: 'DataGridPro', col2: 'is Awesome' },
  { id: 6, col1: 'MUI', col2: 'is Amazing' },
  { id: 7, col1: 'Hello', col2: 'World' },
  { id: 8, col1: 'DataGridPro', col2: 'is Awesome' },
  { id: 9, col1: 'MUI', col2: 'is Amazing' },
];

const columns: GridColDef[] = [
  { field: 'col1', headerName: 'Column 1', width: 150 },
  { field: 'col2', headerName: 'Column 2', width: 150 },
];

export function DataGridComponent() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Data Grid
        </Typography>
        <div style={{ height: 400, width: '100%' }}>
          <DataGrid rows={rows} columns={columns} />
        </div>
      </CardContent>
    </Card>
  );
}
