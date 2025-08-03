'use client';

import React from 'react';
import {
  Timeline as MuiTimeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
  timelineOppositeContentClasses
} from '@mui/lab';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  useTheme
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Warning,
  Info,
  Schedule,
  Event
} from '@mui/icons-material';

export interface TimelineEvent {
  id: string;
  title: string;
  description?: string;
  timestamp: Date | string;
  status?: 'completed' | 'error' | 'warning' | 'info' | 'pending' | 'active';
  icon?: React.ReactNode;
  content?: React.ReactNode;
  user?: {
    name: string;
    avatar?: string;
  };
  tags?: string[];
  color?: string;
}

export interface TimelineProps {
  events: TimelineEvent[];
  variant?: 'default' | 'outlined' | 'alternating';
  position?: 'left' | 'right' | 'alternate';
  showTime?: boolean;
  showConnectors?: boolean;
  dense?: boolean;
  reverse?: boolean;
}

export function Timeline({
  events,
  variant = 'default',
  position = 'right',
  showTime = true,
  showConnectors = true,
  dense = false,
  reverse = false
}: TimelineProps) {
  const theme = useTheme();

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle />;
      case 'error':
        return <Error />;
      case 'warning':
        return <Warning />;
      case 'info':
        return <Info />;
      case 'pending':
        return <Schedule />;
      case 'active':
        return <Event />;
      default:
        return <Event />;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      case 'pending':
        return 'grey';
      case 'active':
        return 'primary';
      default:
        return 'primary';
    }
  };

  const formatTimestamp = (timestamp: Date | string) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleString();
  };

  const sortedEvents = reverse ? [...events].reverse() : events;

  return (
    <MuiTimeline
      position={position}
      sx={{
        ...(position === 'right' && {
          [`& .${timelineOppositeContentClasses.root}`]: {
            flex: 0.2,
          },
        }),
        p: dense ? 1 : 2
      }}
    >
      {sortedEvents.map((event, index) => (
        <TimelineItem key={event.id}>
          {showTime && (
            <TimelineOppositeContent
              sx={{ 
                m: 'auto 0',
                ...(dense && { py: 0.5 })
              }}
              align="right"
              variant="body2"
              color="text.secondary"
            >
              {formatTimestamp(event.timestamp)}
            </TimelineOppositeContent>
          )}
          
          <TimelineSeparator>
            <TimelineDot
              color={getStatusColor(event.status)}
              variant={variant === 'outlined' ? 'outlined' : 'filled'}
              sx={{
                ...(event.color && {
                  bgcolor: event.color,
                  color: theme.palette.getContrastText(event.color)
                })
              }}
            >
              {event.icon || getStatusIcon(event.status)}
            </TimelineDot>
            
            {showConnectors && index < sortedEvents.length - 1 && (
              <TimelineConnector />
            )}
          </TimelineSeparator>
          
          <TimelineContent sx={{ py: dense ? 0.5 : '12px', px: 2 }}>
            {variant === 'default' ? (
              <Box>
                <Typography variant="h6" component="span" fontWeight={600}>
                  {event.title}
                </Typography>
                
                {event.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {event.description}
                  </Typography>
                )}
                
                {event.user && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <Avatar
                      src={event.user.avatar}
                      sx={{ width: 24, height: 24 }}
                    >
                      {event.user.name.charAt(0)}
                    </Avatar>
                    <Typography variant="caption" color="text.secondary">
                      {event.user.name}
                    </Typography>
                  </Box>
                )}
                
                {event.tags && event.tags.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 1, flexWrap: 'wrap' }}>
                    {event.tags.map((tag, tagIndex) => (
                      <Chip
                        key={tagIndex}
                        label={tag}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                )}
                
                {event.content && (
                  <Box sx={{ mt: 1 }}>
                    {event.content}
                  </Box>
                )}
              </Box>
            ) : (
              <Card variant={variant === 'outlined' ? 'outlined' : 'elevation'}>
                <CardContent sx={{ p: dense ? 2 : 3, '&:last-child': { pb: dense ? 2 : 3 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" fontWeight={600}>
                      {event.title}
                    </Typography>
                    
                    {!showTime && (
                      <Typography variant="caption" color="text.secondary">
                        {formatTimestamp(event.timestamp)}
                      </Typography>
                    )}
                  </Box>
                  
                  {event.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {event.description}
                    </Typography>
                  )}
                  
                  {event.user && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Avatar
                        src={event.user.avatar}
                        sx={{ width: 24, height: 24 }}
                      >
                        {event.user.name.charAt(0)}
                      </Avatar>
                      <Typography variant="caption" color="text.secondary">
                        {event.user.name}
                      </Typography>
                    </Box>
                  )}
                  
                  {event.tags && event.tags.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
                      {event.tags.map((tag, tagIndex) => (
                        <Chip
                          key={tagIndex}
                          label={tag}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  )}
                  
                  {event.content && event.content}
                </CardContent>
              </Card>
            )}
          </TimelineContent>
        </TimelineItem>
      ))}
    </MuiTimeline>
  );
}
