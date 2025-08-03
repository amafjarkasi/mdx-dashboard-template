'use client';

import { Card, CardContent, Typography, List, ListItem, ListItemText, Checkbox, IconButton } from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { useState } from 'react';

const initialTasks = [
  { id: 1, text: 'Finish report for Q2', completed: false },
  { id: 2, text: 'Schedule meeting with team', completed: true },
  { id: 3, text: 'Deploy new feature to production', completed: false },
  { id: 4, text: 'Review pull requests', completed: false },
];

export function Tasks() {
  const [tasks, setTasks] = useState(initialTasks);

  const handleToggle = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDelete = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Tasks
        </Typography>
        <List>
          {tasks.map((task) => (
            <ListItem
              key={task.id}
              secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(task.id)}>
                  <DeleteIcon />
                </IconButton>
              }
              disablePadding
            >
              <Checkbox
                edge="start"
                checked={task.completed}
                tabIndex={-1}
                disableRipple
                onChange={() => handleToggle(task.id)}
              />
              <ListItemText primary={task.text} style={{ textDecoration: task.completed ? 'line-through' : 'none' }} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}
