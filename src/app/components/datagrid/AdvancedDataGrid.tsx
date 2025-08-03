'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  DataGrid,
  GridRowsProp,
  GridColDef,
  GridToolbar,
  GridActionsCellItem,
  GridRowId,
  GridValueGetterParams,
  GridRenderCellParams
} from '@mui/x-data-grid';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Rating,
  LinearProgress
} from '@mui/material';
import {
  Edit,
  Delete,
  Visibility,
  Star,
  TrendingUp,
  TrendingDown,
  Remove
} from '@mui/icons-material';

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  hireDate: string;
  performance: number;
  status: 'active' | 'inactive' | 'on-leave';
  avatar?: string;
  projects: number;
  completionRate: number;
}

const generateEmployeeData = (): Employee[] => {
  const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design'];
  const positions = ['Manager', 'Senior', 'Junior', 'Lead', 'Director', 'Specialist'];
  const statuses: ('active' | 'inactive' | 'on-leave')[] = ['active', 'inactive', 'on-leave'];
  
  return Array.from({ length: 100 }, (_, index) => ({
    id: index + 1,
    firstName: `First${index + 1}`,
    lastName: `Last${index + 1}`,
    email: `user${index + 1}@company.com`,
    department: departments[Math.floor(Math.random() * departments.length)],
    position: positions[Math.floor(Math.random() * positions.length)],
    salary: Math.floor(Math.random() * 100000) + 40000,
    hireDate: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)).toISOString().split('T')[0],
    performance: Math.floor(Math.random() * 5) + 1,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    projects: Math.floor(Math.random() * 10) + 1,
    completionRate: Math.floor(Math.random() * 40) + 60
  }));
};

export function AdvancedDataGrid() {
  const [rows, setRows] = useState<Employee[]>(generateEmployeeData());
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const handleEdit = (id: GridRowId) => {
    const employee = rows.find(row => row.id === id);
    if (employee) {
      setSelectedEmployee(employee);
      setEditDialogOpen(true);
    }
  };

  const handleDelete = (id: GridRowId) => {
    setRows(rows.filter(row => row.id !== id));
  };

  const handleView = (id: GridRowId) => {
    const employee = rows.find(row => row.id === id);
    if (employee) {
      alert(`Viewing details for ${employee.firstName} ${employee.lastName}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'on-leave': return 'warning';
      default: return 'default';
    }
  };

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'employee',
      headerName: 'Employee',
      flex: 1,
      minWidth: 200,
      maxWidth: 300,
      renderCell: (params: GridRenderCellParams) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem' }}>
            {params.row.firstName.charAt(0)}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" fontWeight={500} noWrap>
              {params.row.firstName} {params.row.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {params.row.email}
            </Typography>
          </Box>
        </Box>
      ),
      sortable: true,
      filterable: true,
      sortComparator: (v1, v2, param1, param2) => {
        const name1 = `${param1.row.firstName} ${param1.row.lastName}`;
        const name2 = `${param2.row.firstName} ${param2.row.lastName}`;
        return name1.localeCompare(name2);
      }
    },
    {
      field: 'department',
      headerName: 'Department',
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          variant="outlined"
          color="primary"
          sx={{ maxWidth: '100%' }}
        />
      )
    },
    {
      field: 'position',
      headerName: 'Position',
      width: 120,
      renderCell: (params) => (
        <Typography variant="body2" noWrap title={params.value}>
          {params.value}
        </Typography>
      )
    },
    {
      field: 'salary',
      headerName: 'Salary',
      width: 120,
      type: 'number',
      valueFormatter: (value) => `$${value?.toLocaleString() || '0'}`,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={500} color="success.main">
          ${params.value?.toLocaleString() || '0'}
        </Typography>
      ),
      align: 'right',
      headerAlign: 'right'
    },
    {
      field: 'hireDate',
      headerName: 'Hire Date',
      width: 110,
      type: 'date',
      valueGetter: (value) => value ? new Date(value) : null,
      valueFormatter: (value) => {
        if (!value) return '';
        return new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }).format(value);
      }
    },
    {
      field: 'performance',
      headerName: 'Rating',
      width: 140,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Rating value={params.value || 0} readOnly size="small" />
          <Typography variant="caption" color="text.secondary">
            {params.value || 0}/5
          </Typography>
        </Box>
      ),
      sortable: true,
      align: 'center',
      headerAlign: 'center'
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color={getStatusColor(params.value) as any}
          variant="filled"
          sx={{ minWidth: 70 }}
        />
      ),
      align: 'center',
      headerAlign: 'center'
    },
    {
      field: 'projects',
      headerName: 'Projects',
      width: 80,
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={500}>
          {params.value || 0}
        </Typography>
      )
    },
    {
      field: 'completionRate',
      headerName: 'Completion',
      width: 140,
      renderCell: (params) => (
        <Box sx={{ width: '100%', px: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography variant="caption" sx={{ minWidth: 35 }}>
              {params.value || 0}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={params.value || 0}
            sx={{
              height: 6,
              borderRadius: 3,
              backgroundColor: 'grey.200'
            }}
            color={
              (params.value || 0) >= 80 ? 'success' :
              (params.value || 0) >= 60 ? 'warning' : 'error'
            }
          />
        </Box>
      ),
      sortable: true,
      align: 'center',
      headerAlign: 'center'
    },
    {
      field: 'trend',
      headerName: 'Trend',
      width: 70,
      renderCell: (params) => {
        const rate = params.row.completionRate || 0;
        const trend = rate >= 75 ? 'up' : rate >= 50 ? 'flat' : 'down';
        const color = trend === 'up' ? 'success' : trend === 'down' ? 'error' : 'warning';
        const Icon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Remove;

        return (
          <Tooltip title={`Performance trend: ${trend}`}>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Icon color={color} fontSize="small" />
            </Box>
          </Tooltip>
        );
      },
      sortable: false,
      filterable: false,
      align: 'center',
      headerAlign: 'center'
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          key="view"
          icon={<Visibility />}
          label="View Details"
          onClick={() => handleView(params.id)}
          showInMenu
        />,
        <GridActionsCellItem
          key="edit"
          icon={<Edit />}
          label="Edit Employee"
          onClick={() => handleEdit(params.id)}
        />,
        <GridActionsCellItem
          key="delete"
          icon={<Delete />}
          label="Delete Employee"
          onClick={() => handleDelete(params.id)}
          showInMenu
        />
      ]
    }
  ], []);

  const handleSaveEmployee = useCallback(() => {
    if (selectedEmployee) {
      setRows(prevRows =>
        prevRows.map(row =>
          row.id === selectedEmployee.id ? selectedEmployee : row
        )
      );
      setEditDialogOpen(false);
      setSelectedEmployee(null);
    }
  }, [selectedEmployee]);

  const handleFieldChange = useCallback((field: keyof Employee, value: any) => {
    if (selectedEmployee) {
      setSelectedEmployee(prev => prev ? { ...prev, [field]: value } : null);
    }
  }, [selectedEmployee]);

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Advanced Data Grid
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Interactive data grid with 100 employee records featuring sorting, filtering, pagination, and inline editing.
      </Typography>

      <Card elevation={2}>
        <CardContent sx={{ p: 0 }}>
          <Box
            sx={{
              height: { xs: 400, sm: 500, md: 600 },
              width: '100%',
              '& .MuiDataGrid-root': {
                border: 'none',
              },
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid',
                borderBottomColor: 'divider',
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: 'grey.50',
                borderBottom: '2px solid',
                borderBottomColor: 'divider',
              },
              '& .MuiDataGrid-columnHeaderTitle': {
                fontWeight: 600,
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: 'action.hover',
              },
              '& .MuiDataGrid-selectedRowCount': {
                visibility: 'visible',
              }
            }}
          >
            <DataGrid
              rows={rows}
              columns={columns}
              slots={{
                toolbar: GridToolbar
              }}
              slotProps={{
                toolbar: {
                  showQuickFilter: true,
                  quickFilterProps: {
                    debounceMs: 500,
                    placeholder: 'Search employees...'
                  },
                  printOptions: { disableToolbarButton: true },
                  csvOptions: {
                    fileName: 'employee-data',
                    delimiter: ','
                  }
                }
              }}
              pageSizeOptions={[10, 25, 50, 100]}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 25, page: 0 }
                },
                sorting: {
                  sortModel: [{ field: 'salary', sort: 'desc' }]
                },
                filter: {
                  filterModel: {
                    items: [],
                    quickFilterValues: []
                  }
                }
              }}
              checkboxSelection
              disableRowSelectionOnClick
              density="comfortable"
              autoHeight={false}
              loading={false}
              getRowHeight={() => 'auto'}
              sx={{
                '& .MuiDataGrid-cell': {
                  py: 1,
                },
                '& .MuiDataGrid-row': {
                  minHeight: '60px !important',
                }
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {
          setEditDialogOpen(false);
          setSelectedEmployee(null);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6" component="div">
            Edit Employee
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Update employee information
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedEmployee && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="First Name"
                  value={selectedEmployee.firstName}
                  onChange={(e) => handleFieldChange('firstName', e.target.value)}
                  fullWidth
                  variant="outlined"
                />
                <TextField
                  label="Last Name"
                  value={selectedEmployee.lastName}
                  onChange={(e) => handleFieldChange('lastName', e.target.value)}
                  fullWidth
                  variant="outlined"
                />
              </Box>

              <TextField
                label="Email"
                value={selectedEmployee.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                fullWidth
                variant="outlined"
                type="email"
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Department"
                  value={selectedEmployee.department}
                  onChange={(e) => handleFieldChange('department', e.target.value)}
                  select
                  fullWidth
                  variant="outlined"
                >
                  {['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design'].map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Position"
                  value={selectedEmployee.position}
                  onChange={(e) => handleFieldChange('position', e.target.value)}
                  select
                  fullWidth
                  variant="outlined"
                >
                  {['Manager', 'Senior', 'Junior', 'Lead', 'Director', 'Specialist'].map((pos) => (
                    <MenuItem key={pos} value={pos}>
                      {pos}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              <TextField
                label="Salary"
                value={selectedEmployee.salary}
                onChange={(e) => handleFieldChange('salary', parseInt(e.target.value) || 0)}
                type="number"
                fullWidth
                variant="outlined"
                InputProps={{
                  startAdornment: '$',
                }}
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Status"
                  value={selectedEmployee.status}
                  onChange={(e) => handleFieldChange('status', e.target.value)}
                  select
                  fullWidth
                  variant="outlined"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="on-leave">On Leave</MenuItem>
                </TextField>

                <TextField
                  label="Performance Rating"
                  value={selectedEmployee.performance}
                  onChange={(e) => handleFieldChange('performance', parseInt(e.target.value) || 1)}
                  select
                  fullWidth
                  variant="outlined"
                >
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <MenuItem key={rating} value={rating}>
                      {rating} Star{rating !== 1 ? 's' : ''}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setEditDialogOpen(false);
              setSelectedEmployee(null);
            }}
            color="inherit"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEmployee}
            disabled={!selectedEmployee}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
