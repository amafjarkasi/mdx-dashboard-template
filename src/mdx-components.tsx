import type { MDXComponents } from 'mdx/types'
import {
  Typography,
  Box,
  Alert,
  AlertTitle,
  Card,
  CardContent,
  Divider,
  Link as MuiLink
} from '@mui/material'
import { ErrorBoundary } from './app/components/ui'

// Enhanced MDX components with Material-UI styling
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Typography components
    h1: (props) => (
      <Typography
        variant="h3"
        component="h1"
        gutterBottom
        sx={{
          fontWeight: 700,
          color: 'primary.main',
          borderBottom: 2,
          borderColor: 'primary.main',
          pb: 1,
          mb: 3
        }}
        {...props}
      />
    ),
    h2: (props) => (
      <Typography
        variant="h4"
        component="h2"
        gutterBottom
        sx={{
          fontWeight: 600,
          mt: 4,
          mb: 2,
          color: 'text.primary'
        }}
        {...props}
      />
    ),
    h3: (props) => (
      <Typography
        variant="h5"
        component="h3"
        gutterBottom
        sx={{
          fontWeight: 600,
          mt: 3,
          mb: 2
        }}
        {...props}
      />
    ),
    h4: (props) => (
      <Typography
        variant="h6"
        component="h4"
        gutterBottom
        sx={{
          fontWeight: 600,
          mt: 2,
          mb: 1
        }}
        {...props}
      />
    ),
    p: (props) => (
      <Typography
        variant="body1"
        paragraph
        sx={{
          lineHeight: 1.7,
          mb: 2
        }}
        {...props}
      />
    ),

    // Links
    a: (props) => (
      <MuiLink
        {...props}
        sx={{
          color: 'primary.main',
          textDecoration: 'none',
          '&:hover': {
            textDecoration: 'underline'
          }
        }}
      />
    ),

    // Lists
    ul: (props) => (
      <Box
        component="ul"
        sx={{
          pl: 3,
          mb: 2,
          '& li': {
            mb: 0.5
          }
        }}
        {...props}
      />
    ),
    ol: (props) => (
      <Box
        component="ol"
        sx={{
          pl: 3,
          mb: 2,
          '& li': {
            mb: 0.5
          }
        }}
        {...props}
      />
    ),

    // Code blocks
    pre: (props) => (
      <Card
        sx={{
          mb: 2,
          backgroundColor: 'grey.100',
          '& code': {
            backgroundColor: 'transparent'
          }
        }}
      >
        <CardContent>
          <Box
            component="pre"
            sx={{
              m: 0,
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              overflow: 'auto'
            }}
            {...props}
          />
        </CardContent>
      </Card>
    ),
    code: (props) => (
      <Box
        component="code"
        sx={{
          backgroundColor: 'grey.100',
          px: 0.5,
          py: 0.25,
          borderRadius: 0.5,
          fontFamily: 'monospace',
          fontSize: '0.875rem'
        }}
        {...props}
      />
    ),

    // Blockquotes
    blockquote: (props) => (
      <Alert
        severity="info"
        sx={{
          mb: 2,
          '& .MuiAlert-message': {
            fontStyle: 'italic'
          }
        }}
        {...props}
      />
    ),

    // Horizontal rule
    hr: () => <Divider sx={{ my: 3 }} />,

    // Tables
    table: (props) => (
      <Box sx={{ overflow: 'auto', mb: 2 }}>
        <Box
          component="table"
          sx={{
            width: '100%',
            borderCollapse: 'collapse',
            '& th, & td': {
              border: 1,
              borderColor: 'divider',
              p: 1,
              textAlign: 'left'
            },
            '& th': {
              backgroundColor: 'grey.100',
              fontWeight: 600
            }
          }}
          {...props}
        />
      </Box>
    ),

    // Wrapper for error boundaries
    wrapper: ({ children }) => (
      <ErrorBoundary level="component">
        <Box sx={{ maxWidth: '100%', overflow: 'hidden' }}>
          {children}
        </Box>
      </ErrorBoundary>
    ),

    ...components,
  }
}
