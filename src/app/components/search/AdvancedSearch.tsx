'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Chip,
  Paper,
  Typography,
  IconButton,
  InputAdornment,
  Popper,
  ClickAwayListener,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Search,
  Clear,
  History,
  TrendingUp,
  FilterList,
  Close
} from '@mui/icons-material';

export interface SearchSuggestion {
  id: string;
  text: string;
  category: string;
  type: 'recent' | 'popular' | 'suggestion';
  metadata?: any;
}

export interface SearchFilter {
  field: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'gt' | 'lt' | 'between';
  value: any;
  label: string;
}

interface AdvancedSearchProps {
  placeholder?: string;
  suggestions?: SearchSuggestion[];
  recentSearches?: string[];
  popularSearches?: string[];
  onSearch?: (query: string, filters: SearchFilter[]) => void;
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
  onFilterChange?: (filters: SearchFilter[]) => void;
  showFilters?: boolean;
  maxSuggestions?: number;
  debounceMs?: number;
}

export function AdvancedSearch({
  placeholder = 'Search...',
  suggestions = [],
  recentSearches = [],
  popularSearches = [],
  onSearch,
  onSuggestionSelect,
  onFilterChange,
  showFilters = true,
  maxSuggestions = 10,
  debounceMs = 300
}: AdvancedSearchProps) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilter[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        onSearch?.(query, filters);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, filters, onSearch, debounceMs]);

  // Generate combined suggestions
  const combinedSuggestions = useMemo(() => {
    const allSuggestions: SearchSuggestion[] = [];

    // Add recent searches
    if (query.length === 0 && recentSearches.length > 0) {
      allSuggestions.push(
        ...recentSearches.slice(0, 3).map((search, index) => ({
          id: `recent-${index}`,
          text: search,
          category: 'Recent',
          type: 'recent' as const
        }))
      );
    }

    // Add popular searches
    if (query.length === 0 && popularSearches.length > 0) {
      allSuggestions.push(
        ...popularSearches.slice(0, 3).map((search, index) => ({
          id: `popular-${index}`,
          text: search,
          category: 'Popular',
          type: 'popular' as const
        }))
      );
    }

    // Add filtered suggestions
    if (query.length > 0) {
      const filtered = suggestions.filter(s =>
        s.text.toLowerCase().includes(query.toLowerCase())
      );
      allSuggestions.push(...filtered);
    }

    return allSuggestions.slice(0, maxSuggestions);
  }, [query, suggestions, recentSearches, popularSearches, maxSuggestions]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    setShowSuggestions(true);
    setAnchorEl(event.currentTarget);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    setShowSuggestions(false);
    onSuggestionSelect?.(suggestion);
    onSearch?.(suggestion.text, filters);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      setShowSuggestions(false);
      onSearch?.(query, filters);
    } else if (event.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setShowSuggestions(false);
    onSearch?.('', filters);
  };

  const handleFilterAdd = (filter: SearchFilter) => {
    const newFilters = [...filters, filter];
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const handleFilterRemove = (index: number) => {
    const newFilters = filters.filter((_, i) => i !== index);
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'recent': return <History sx={{ color: 'text.secondary' }} />;
      case 'popular': return <TrendingUp sx={{ color: 'success.main' }} />;
      default: return <Search sx={{ color: 'text.secondary' }} />;
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      {/* Search Input */}
      <TextField
        fullWidth
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyPress}
        onFocus={(e) => {
          setShowSuggestions(true);
          setAnchorEl(e.currentTarget);
        }}
        placeholder={placeholder}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search sx={{ color: 'text.secondary' }} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {query && (
                <IconButton onClick={handleClear} size="small">
                  <Clear />
                </IconButton>
              )}
              {showFilters && (
                <IconButton size="small">
                  <FilterList />
                </IconButton>
              )}
            </InputAdornment>
          )
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2
          }
        }}
      />

      {/* Active Filters */}
      {filters.length > 0 && (
        <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {filters.map((filter, index) => (
            <Chip
              key={index}
              label={filter.label}
              onDelete={() => handleFilterRemove(index)}
              deleteIcon={<Close />}
              size="small"
              color="primary"
              variant="outlined"
            />
          ))}
        </Box>
      )}

      {/* Suggestions Dropdown */}
      <Popper
        open={showSuggestions && combinedSuggestions.length > 0}
        anchorEl={anchorEl}
        placement="bottom-start"
        style={{ width: anchorEl?.clientWidth, zIndex: 1300 }}
      >
        <ClickAwayListener onClickAway={() => setShowSuggestions(false)}>
          <Paper elevation={8} sx={{ mt: 1, maxHeight: 300, overflow: 'auto' }}>
            <List dense>
              {combinedSuggestions.map((suggestion, index) => {
                const isNewCategory = index === 0 || 
                  combinedSuggestions[index - 1].category !== suggestion.category;
                
                return (
                  <React.Fragment key={suggestion.id}>
                    {isNewCategory && index > 0 && <Divider />}
                    {isNewCategory && (
                      <ListItem>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {suggestion.category}
                        </Typography>
                      </ListItem>
                    )}
                    <ListItem
                      button
                      onClick={() => handleSuggestionClick(suggestion)}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        {getSuggestionIcon(suggestion.type)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="body2">
                              {suggestion.text}
                            </Typography>
                            {suggestion.metadata?.count && (
                              <Chip
                                label={suggestion.metadata.count}
                                size="small"
                                sx={{ ml: 1, height: 16, fontSize: '0.7rem' }}
                              />
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  </React.Fragment>
                );
              })}
            </List>
          </Paper>
        </ClickAwayListener>
      </Popper>
    </Box>
  );
}
