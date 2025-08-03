'use client';

import React, { useState } from 'react';
import {
  Accordion as MuiAccordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Chip,
  IconButton,
  Badge,
  useTheme
} from '@mui/material';
import {
  ExpandMore,
  MoreVert,
  Info,
  Warning,
  Error,
  CheckCircle
} from '@mui/icons-material';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: number | string;
  status?: 'default' | 'success' | 'warning' | 'error' | 'info';
  disabled?: boolean;
  defaultExpanded?: boolean;
  actions?: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
  variant?: 'elevation' | 'outlined';
  size?: 'small' | 'medium' | 'large';
  showIcons?: boolean;
  showBadges?: boolean;
  expandIcon?: React.ReactNode;
  onChange?: (expandedItems: string[]) => void;
}

export function Accordion({
  items,
  multiple = false,
  variant = 'elevation',
  size = 'medium',
  showIcons = true,
  showBadges = true,
  expandIcon = <ExpandMore />,
  onChange
}: AccordionProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState<string[]>(
    items.filter(item => item.defaultExpanded).map(item => item.id)
  );

  const handleChange = (itemId: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    let newExpanded: string[];
    
    if (multiple) {
      newExpanded = isExpanded
        ? [...expanded, itemId]
        : expanded.filter(id => id !== itemId);
    } else {
      newExpanded = isExpanded ? [itemId] : [];
    }
    
    setExpanded(newExpanded);
    onChange?.(newExpanded);
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle color="success" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'error':
        return <Error color="error" />;
      case 'info':
        return <Info color="info" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'success':
        return theme.palette.success.light;
      case 'warning':
        return theme.palette.warning.light;
      case 'error':
        return theme.palette.error.light;
      case 'info':
        return theme.palette.info.light;
      default:
        return 'transparent';
    }
  };

  const getSummaryPadding = () => {
    switch (size) {
      case 'small':
        return { py: 1, px: 2 };
      case 'large':
        return { py: 3, px: 3 };
      default:
        return { py: 2, px: 2 };
    }
  };

  const getDetailsPadding = () => {
    switch (size) {
      case 'small':
        return { p: 2 };
      case 'large':
        return { p: 4 };
      default:
        return { p: 3 };
    }
  };

  return (
    <Box>
      {items.map((item) => (
        <MuiAccordion
          key={item.id}
          expanded={expanded.includes(item.id)}
          onChange={handleChange(item.id)}
          disabled={item.disabled}
          variant={variant}
          sx={{
            '&:before': {
              display: 'none',
            },
            '&.Mui-expanded': {
              margin: 'auto',
            },
            mb: 1,
            borderLeft: item.status ? `4px solid ${getStatusColor(item.status)}` : 'none',
          }}
        >
          <AccordionSummary
            expandIcon={expandIcon}
            sx={{
              ...getSummaryPadding(),
              '& .MuiAccordionSummary-content': {
                alignItems: 'center',
                gap: 2
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
              {showIcons && (item.icon || getStatusIcon(item.status)) && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {item.icon || getStatusIcon(item.status)}
                </Box>
              )}
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography
                  variant={size === 'small' ? 'body2' : size === 'large' ? 'h6' : 'subtitle1'}
                  fontWeight={500}
                >
                  {item.title}
                </Typography>
                {item.subtitle && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                  >
                    {item.subtitle}
                  </Typography>
                )}
              </Box>

              {showBadges && item.badge && (
                <Badge
                  badgeContent={item.badge}
                  color={item.status === 'error' ? 'error' : 'primary'}
                  sx={{ mr: 1 }}
                >
                  <Box />
                </Badge>
              )}

              {item.actions && (
                <Box
                  onClick={(e) => e.stopPropagation()}
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  {item.actions}
                </Box>
              )}
            </Box>
          </AccordionSummary>
          
          <AccordionDetails sx={getDetailsPadding()}>
            {item.content}
          </AccordionDetails>
        </MuiAccordion>
      ))}
    </Box>
  );
}

// Specialized accordion for FAQ
export interface FAQItem {
  question: string;
  answer: React.ReactNode;
  category?: string;
}

export interface FAQAccordionProps {
  items: FAQItem[];
  searchable?: boolean;
  categorized?: boolean;
}

export function FAQAccordion({
  items,
  searchable = false,
  categorized = false
}: FAQAccordionProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(item =>
    item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (typeof item.answer === 'string' && 
     item.answer.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const accordionItems: AccordionItem[] = filteredItems.map((item, index) => ({
    id: `faq-${index}`,
    title: item.question,
    content: item.answer,
    subtitle: item.category
  }));

  return (
    <Box>
      {searchable && (
        <Box sx={{ mb: 2 }}>
          {/* Search input would go here */}
        </Box>
      )}
      <Accordion items={accordionItems} />
    </Box>
  );
}
