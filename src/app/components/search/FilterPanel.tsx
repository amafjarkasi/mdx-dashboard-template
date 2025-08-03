'use client';

import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Slider,
  TextField,
  Button,
  Chip,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  Badge
} from '@mui/material';
import {
  ExpandMore,
  Clear,
  FilterList,
  DateRange,
  AttachMoney,
  Category,
  Star
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
  selected?: boolean;
}

export interface FilterGroup {
  id: string;
  label: string;
  type: 'checkbox' | 'range' | 'date' | 'rating';
  icon?: React.ReactNode;
  options?: FilterOption[];
  min?: number;
  max?: number;
  value?: any;
  expanded?: boolean;
}

interface FilterPanelProps {
  filterGroups: FilterGroup[];
  onFilterChange?: (groupId: string, value: any) => void;
  onClearAll?: () => void;
  showActiveCount?: boolean;
}

export function FilterPanel({
  filterGroups,
  onFilterChange,
  onClearAll,
  showActiveCount = true
}: FilterPanelProps) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    filterGroups.filter(g => g.expanded).map(g => g.id)
  );

  const handleAccordionChange = (groupId: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedGroups(prev =>
      isExpanded
        ? [...prev, groupId]
        : prev.filter(id => id !== groupId)
    );
  };

  const handleCheckboxChange = (groupId: string, optionId: string, checked: boolean) => {
    const group = filterGroups.find(g => g.id === groupId);
    if (!group?.options) return;

    const updatedOptions = group.options.map(option =>
      option.id === optionId ? { ...option, selected: checked } : option
    );

    onFilterChange?.(groupId, updatedOptions);
  };

  const handleRangeChange = (groupId: string, value: number | number[]) => {
    onFilterChange?.(groupId, value);
  };

  const handleDateChange = (groupId: string, field: 'start' | 'end', date: Date | null) => {
    const group = filterGroups.find(g => g.id === groupId);
    const currentValue = group?.value || { start: null, end: null };
    
    onFilterChange?.(groupId, {
      ...currentValue,
      [field]: date
    });
  };

  const handleRatingChange = (groupId: string, rating: number) => {
    onFilterChange?.(groupId, rating);
  };

  const getActiveFilterCount = () => {
    return filterGroups.reduce((count, group) => {
      switch (group.type) {
        case 'checkbox':
          return count + (group.options?.filter(o => o.selected).length || 0);
        case 'range':
          return count + (group.value ? 1 : 0);
        case 'date':
          return count + (group.value?.start || group.value?.end ? 1 : 0);
        case 'rating':
          return count + (group.value > 0 ? 1 : 0);
        default:
          return count;
      }
    }, 0);
  };

  const renderFilterContent = (group: FilterGroup) => {
    switch (group.type) {
      case 'checkbox':
        return (
          <FormGroup>
            {group.options?.map(option => (
              <FormControlLabel
                key={option.id}
                control={
                  <Checkbox
                    checked={option.selected || false}
                    onChange={(e) => handleCheckboxChange(group.id, option.id, e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <Typography variant="body2">{option.label}</Typography>
                    {option.count !== undefined && (
                      <Chip label={option.count} size="small" variant="outlined" />
                    )}
                  </Box>
                }
              />
            ))}
          </FormGroup>
        );

      case 'range':
        return (
          <Box sx={{ px: 1 }}>
            <Slider
              value={group.value || [group.min || 0, group.max || 100]}
              onChange={(_, value) => handleRangeChange(group.id, value)}
              valueLabelDisplay="auto"
              min={group.min || 0}
              max={group.max || 100}
              marks={[
                { value: group.min || 0, label: `$${group.min || 0}` },
                { value: group.max || 100, label: `$${group.max || 100}` }
              ]}
            />
          </Box>
        );

      case 'date':
        return (
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <DatePicker
                label="Start Date"
                value={group.value?.start || null}
                onChange={(date) => handleDateChange(group.id, 'start', date)}
                renderInput={(params) => <TextField {...params} size="small" />}
              />
              <DatePicker
                label="End Date"
                value={group.value?.end || null}
                onChange={(date) => handleDateChange(group.id, 'end', date)}
                renderInput={(params) => <TextField {...params} size="small" />}
              />
            </Box>
          </LocalizationProvider>
        );

      case 'rating':
        return (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {[1, 2, 3, 4, 5].map(rating => (
              <Button
                key={rating}
                variant={group.value >= rating ? 'contained' : 'outlined'}
                size="small"
                onClick={() => handleRatingChange(group.id, rating)}
                startIcon={<Star />}
              >
                {rating}+
              </Button>
            ))}
          </Box>
        );

      default:
        return null;
    }
  };

  const getGroupIcon = (group: FilterGroup) => {
    if (group.icon) return group.icon;
    
    switch (group.type) {
      case 'range': return <AttachMoney />;
      case 'date': return <DateRange />;
      case 'rating': return <Star />;
      default: return <Category />;
    }
  };

  return (
    <Paper sx={{ p: 2, height: 'fit-content' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterList />
          <Typography variant="h6">Filters</Typography>
          {showActiveCount && getActiveFilterCount() > 0 && (
            <Badge badgeContent={getActiveFilterCount()} color="primary">
              <Box />
            </Badge>
          )}
        </Box>
        
        {getActiveFilterCount() > 0 && (
          <Button
            size="small"
            onClick={onClearAll}
            startIcon={<Clear />}
            color="secondary"
          >
            Clear All
          </Button>
        )}
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Filter Groups */}
      {filterGroups.map((group, index) => (
        <Accordion
          key={group.id}
          expanded={expandedGroups.includes(group.id)}
          onChange={handleAccordionChange(group.id)}
          sx={{
            '&:before': { display: 'none' },
            boxShadow: 'none',
            border: '1px solid',
            borderColor: 'divider',
            '&:not(:last-child)': { mb: 1 }
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMore />}
            sx={{
              minHeight: 48,
              '& .MuiAccordionSummary-content': {
                alignItems: 'center'
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {getGroupIcon(group)}
              <Typography variant="subtitle2">{group.label}</Typography>
              
              {/* Active indicator */}
              {(() => {
                let activeCount = 0;
                switch (group.type) {
                  case 'checkbox':
                    activeCount = group.options?.filter(o => o.selected).length || 0;
                    break;
                  case 'range':
                    activeCount = group.value ? 1 : 0;
                    break;
                  case 'date':
                    activeCount = group.value?.start || group.value?.end ? 1 : 0;
                    break;
                  case 'rating':
                    activeCount = group.value > 0 ? 1 : 0;
                    break;
                }
                
                return activeCount > 0 ? (
                  <Chip
                    label={activeCount}
                    size="small"
                    color="primary"
                    sx={{ height: 20, fontSize: '0.7rem' }}
                  />
                ) : null;
              })()}
            </Box>
          </AccordionSummary>
          
          <AccordionDetails sx={{ pt: 0 }}>
            {renderFilterContent(group)}
          </AccordionDetails>
        </Accordion>
      ))}
    </Paper>
  );
}
