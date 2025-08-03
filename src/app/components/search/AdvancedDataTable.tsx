'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  TextField,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  Checkbox,
  Typography,
  Toolbar,
  Tooltip,
  Button
} from '@mui/material';
import {
  FilterList,
  Search,
  Clear,
  MoreVert,
  GetApp,
  Visibility,
  Edit
} from '@mui/icons-material';
import { AdvancedSearch, SearchFilter } from './AdvancedSearch';

export interface TableColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'currency' | 'percentage' | 'date' | 'boolean' | 'chip' | 'action';
  sortable?: boolean;
  filterable?: boolean;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: (value: any) => string;
  render?: (value: any, row: any) => React.ReactNode;
}

export interface TableRow {
  id: string;
  [key: string]: any;
}

interface AdvancedDataTableProps {
  columns: TableColumn[];
  data: TableRow[];
  title?: string;
  searchable?: boolean;
  filterable?: boolean;
  selectable?: boolean;
  exportable?: boolean;
  onRowClick?: (row: TableRow) => void;
  onRowSelect?: (selectedRows: string[]) => void;
  onExport?: (data: TableRow[]) => void;
  pageSize?: number;
  maxHeight?: number;
}

type SortDirection = 'asc' | 'desc';

export function AdvancedDataTable({
  columns,
  data,
  title = 'Data Table',
  searchable = true,
  filterable = true,
  selectable = false,
  exportable = false,
  onRowClick,
  onRowSelect,
  onExport,
  pageSize = 10,
  maxHeight = 600
}: AdvancedDataTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(pageSize);
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilter[]>([]);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [columnFilters, setColumnFilters] = useState<{ [key: string]: string }>({});
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Filter and sort data
  const processedData = useMemo(() => {
    let filtered = [...data];

    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply column filters
    Object.entries(columnFilters).forEach(([columnId, filterValue]) => {
      if (filterValue) {
        filtered = filtered.filter(row =>
          String(row[columnId]).toLowerCase().includes(filterValue.toLowerCase())
        );
      }
    });

    // Apply advanced filters
    filters.forEach(filter => {
      filtered = filtered.filter(row => {
        const value = row[filter.field];
        switch (filter.operator) {
          case 'equals':
            return value === filter.value;
          case 'contains':
            return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
          case 'startsWith':
            return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
          case 'endsWith':
            return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
          case 'gt':
            return Number(value) > Number(filter.value);
          case 'lt':
            return Number(value) < Number(filter.value);
          default:
            return true;
        }
      });
    });

    // Apply sorting
    if (sortColumn) {
      filtered.sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];
        
        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, searchQuery, columnFilters, filters, sortColumn, sortDirection]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return processedData.slice(startIndex, startIndex + rowsPerPage);
  }, [processedData, page, rowsPerPage]);

  const handleSort = (columnId: string) => {
    const isAsc = sortColumn === columnId && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortColumn(columnId);
  };

  const handleSearch = (query: string, searchFilters: SearchFilter[]) => {
    setSearchQuery(query);
    setFilters(searchFilters);
    setPage(0);
  };

  const handleColumnFilter = (columnId: string, value: string) => {
    setColumnFilters(prev => ({
      ...prev,
      [columnId]: value
    }));
    setPage(0);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(paginatedData.map(row => row.id));
    } else {
      setSelectedRows([]);
    }
    onRowSelect?.(checked ? paginatedData.map(row => row.id) : []);
  };

  const handleRowSelect = (rowId: string, checked: boolean) => {
    const newSelected = checked
      ? [...selectedRows, rowId]
      : selectedRows.filter(id => id !== rowId);
    
    setSelectedRows(newSelected);
    onRowSelect?.(newSelected);
  };

  const handleExport = () => {
    onExport?.(processedData);
    setAnchorEl(null);
  };

  const renderCellContent = (column: TableColumn, value: any, row: TableRow) => {
    if (column.render) {
      return column.render(value, row);
    }

    switch (column.type) {
      case 'boolean':
        return <Checkbox checked={Boolean(value)} disabled />;
      case 'chip':
        return <Chip label={value} size="small" />;
      case 'date':
        return new Date(value).toLocaleDateString();
      case 'number':
        return column.format ? column.format(value) : value.toLocaleString();
      case 'currency':
        return column.format ? column.format(value) : `$${value.toLocaleString()}`;
      case 'percentage':
        return column.format ? column.format(value) : `${value}%`;
      case 'action':
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" onClick={() => onRowClick?.(row)}>
              <Visibility />
            </IconButton>
            <IconButton size="small">
              <Edit />
            </IconButton>
          </Box>
        );
      default:
        return column.format ? column.format(value) : value;
    }
  };

  return (
    <Paper sx={{ width: '100%' }}>
      {/* Toolbar */}
      <Toolbar sx={{ pl: 2, pr: 1 }}>
        <Typography variant="h6" component="div" sx={{ flex: '1 1 100%' }}>
          {title}
        </Typography>
        
        {selectedRows.length > 0 && (
          <Typography variant="subtitle1" component="div">
            {selectedRows.length} selected
          </Typography>
        )}
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {exportable && (
            <Tooltip title="Export">
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                <GetApp />
              </IconButton>
            </Tooltip>
          )}
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem onClick={handleExport}>Export CSV</MenuItem>
            <MenuItem onClick={handleExport}>Export JSON</MenuItem>
          </Menu>
        </Box>
      </Toolbar>

      {/* Search */}
      {searchable && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <AdvancedSearch
            placeholder="Search table data..."
            onSearch={handleSearch}
            showFilters={filterable}
          />
        </Box>
      )}

      {/* Table */}
      <TableContainer sx={{ maxHeight }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selectedRows.length > 0 && selectedRows.length < paginatedData.length}
                    checked={paginatedData.length > 0 && selectedRows.length === paginatedData.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </TableCell>
              )}
              
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align || 'left'}
                  style={{ width: column.width }}
                >
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {column.sortable ? (
                      <TableSortLabel
                        active={sortColumn === column.id}
                        direction={sortColumn === column.id ? sortDirection : 'asc'}
                        onClick={() => handleSort(column.id)}
                      >
                        {column.label}
                      </TableSortLabel>
                    ) : (
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {column.label}
                      </Typography>
                    )}
                    
                    {column.filterable && (
                      <TextField
                        size="small"
                        placeholder="Filter..."
                        value={columnFilters[column.id] || ''}
                        onChange={(e) => handleColumnFilter(column.id, e.target.value)}
                        InputProps={{
                          endAdornment: columnFilters[column.id] && (
                            <IconButton
                              size="small"
                              onClick={() => handleColumnFilter(column.id, '')}
                            >
                              <Clear />
                            </IconButton>
                          )
                        }}
                        sx={{ minWidth: 120 }}
                      />
                    )}
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          
          <TableBody>
            {paginatedData.map((row) => (
              <TableRow
                key={row.id}
                hover
                selected={selectedRows.includes(row.id)}
                onClick={() => onRowClick?.(row)}
                sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {selectable && (
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedRows.includes(row.id)}
                      onChange={(e) => handleRowSelect(row.id, e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </TableCell>
                )}
                
                {columns.map((column) => (
                  <TableCell key={column.id} align={column.align || 'left'}>
                    {renderCellContent(column, row[column.id], row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={processedData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />
    </Paper>
  );
}
