'use client';

import React, { useState, useEffect } from 'react';
import {
  TextField,
  FormControl,
  FormLabel,
  FormHelperText,
  InputAdornment,
  IconButton,
  Box,
  Typography,
  Chip,
  Alert
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Check,
  Error,
  Warning
} from '@mui/icons-material';

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
  email?: boolean;
  url?: boolean;
  number?: boolean;
  min?: number;
  max?: number;
}

export interface ValidatedFieldProps {
  label: string;
  value: any;
  onChange: (value: any) => void;
  rules?: ValidationRule;
  type?: 'text' | 'email' | 'password' | 'number' | 'url' | 'tel';
  placeholder?: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  showValidation?: boolean;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  helperText?: string;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
}

export function ValidatedField({
  label,
  value,
  onChange,
  rules = {},
  type = 'text',
  placeholder,
  disabled = false,
  multiline = false,
  rows = 4,
  showValidation = true,
  validateOnChange = true,
  validateOnBlur = true,
  helperText,
  startAdornment,
  endAdornment
}: ValidatedFieldProps) {
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = (val: any): string | null => {
    if (rules.required && (!val || val.toString().trim() === '')) {
      return `${label} is required`;
    }

    if (val && typeof val === 'string') {
      if (rules.minLength && val.length < rules.minLength) {
        return `${label} must be at least ${rules.minLength} characters`;
      }

      if (rules.maxLength && val.length > rules.maxLength) {
        return `${label} must be no more than ${rules.maxLength} characters`;
      }

      if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        return `${label} must be a valid email address`;
      }

      if (rules.url && !/^https?:\/\/.+/.test(val)) {
        return `${label} must be a valid URL`;
      }

      if (rules.pattern && !rules.pattern.test(val)) {
        return `${label} format is invalid`;
      }
    }

    if (val && rules.number) {
      const num = Number(val);
      if (isNaN(num)) {
        return `${label} must be a number`;
      }

      if (rules.min !== undefined && num < rules.min) {
        return `${label} must be at least ${rules.min}`;
      }

      if (rules.max !== undefined && num > rules.max) {
        return `${label} must be no more than ${rules.max}`;
      }
    }

    if (rules.custom) {
      return rules.custom(val);
    }

    return null;
  };

  useEffect(() => {
    if (validateOnChange && touched) {
      setError(validate(value));
    }
  }, [value, validateOnChange, touched]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = type === 'number' ? Number(event.target.value) : event.target.value;
    onChange(newValue);
    
    if (validateOnChange) {
      setTouched(true);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    if (validateOnBlur) {
      setError(validate(value));
    }
  };

  const getValidationStatus = () => {
    if (!showValidation || !touched) return null;
    if (error) return 'error';
    if (value && !error) return 'success';
    return null;
  };

  const getValidationIcon = () => {
    const status = getValidationStatus();
    if (status === 'error') return <Error color="error" />;
    if (status === 'success') return <Check color="success" />;
    return null;
  };

  const getEndAdornment = () => {
    const validationIcon = getValidationIcon();
    
    if (type === 'password') {
      return (
        <InputAdornment position="end">
          <IconButton
            onClick={() => setShowPassword(!showPassword)}
            edge="end"
          >
            {showPassword ? <VisibilityOff /> : <Visibility />}
          </IconButton>
          {validationIcon}
        </InputAdornment>
      );
    }

    if (endAdornment || validationIcon) {
      return (
        <InputAdornment position="end">
          {endAdornment}
          {validationIcon}
        </InputAdornment>
      );
    }

    return undefined;
  };

  return (
    <TextField
      label={label}
      value={value || ''}
      onChange={handleChange}
      onBlur={handleBlur}
      type={type === 'password' ? (showPassword ? 'text' : 'password') : type}
      placeholder={placeholder}
      disabled={disabled}
      multiline={multiline}
      rows={multiline ? rows : undefined}
      error={!!error && touched}
      helperText={error && touched ? error : helperText}
      fullWidth
      InputProps={{
        startAdornment: startAdornment ? (
          <InputAdornment position="start">
            {startAdornment}
          </InputAdornment>
        ) : undefined,
        endAdornment: getEndAdornment()
      }}
    />
  );
}

export interface FormValidationSummaryProps {
  errors: Record<string, string>;
  warnings?: Record<string, string>;
  showSummary?: boolean;
}

export function FormValidationSummary({
  errors,
  warnings = {},
  showSummary = true
}: FormValidationSummaryProps) {
  const errorCount = Object.keys(errors).length;
  const warningCount = Object.keys(warnings).length;

  if (!showSummary || (errorCount === 0 && warningCount === 0)) {
    return null;
  }

  return (
    <Box sx={{ mb: 2 }}>
      {errorCount > 0 && (
        <Alert severity="error" sx={{ mb: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Please fix the following errors:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {Object.entries(errors).map(([field, error]) => (
              <Chip
                key={field}
                label={error}
                size="small"
                color="error"
                variant="outlined"
              />
            ))}
          </Box>
        </Alert>
      )}

      {warningCount > 0 && (
        <Alert severity="warning">
          <Typography variant="subtitle2" gutterBottom>
            Warnings:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {Object.entries(warnings).map(([field, warning]) => (
              <Chip
                key={field}
                label={warning}
                size="small"
                color="warning"
                variant="outlined"
              />
            ))}
          </Box>
        </Alert>
      )}
    </Box>
  );
}
