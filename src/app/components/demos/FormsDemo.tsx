'use client';

import React, { useState } from 'react';
import { Grid, Box, Typography, Card, CardContent, TextField, Button, Alert } from '@mui/material';
import { MultiStepForm, ValidatedField, FormValidationSummary } from '../forms';
import { Person, Email, Phone, LocationOn, Work, School } from '@mui/icons-material';

export function MultiStepFormDemo() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    company: '',
    jobTitle: '',
    education: ''
  });

  const updateField = (field: string) => (value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const steps = [
    {
      id: 'personal',
      title: 'Personal Information',
      description: 'Tell us about yourself',
      content: (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <ValidatedField
              label="First Name"
              value={formData.firstName}
              onChange={updateField('firstName')}
              rules={{ required: true, minLength: 2 }}
              startAdornment={<Person />}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <ValidatedField
              label="Last Name"
              value={formData.lastName}
              onChange={updateField('lastName')}
              rules={{ required: true, minLength: 2 }}
            />
          </Grid>
          <Grid item xs={12}>
            <ValidatedField
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={updateField('email')}
              rules={{ required: true, email: true }}
              startAdornment={<Email />}
            />
          </Grid>
          <Grid item xs={12}>
            <ValidatedField
              label="Phone Number"
              type="tel"
              value={formData.phone}
              onChange={updateField('phone')}
              rules={{ required: true, pattern: /^\+?[\d\s\-\(\)]+$/ }}
              startAdornment={<Phone />}
            />
          </Grid>
        </Grid>
      ),
      validate: async () => {
        return formData.firstName.length >= 2 && 
               formData.lastName.length >= 2 && 
               formData.email.includes('@') && 
               formData.phone.length > 0;
      }
    },
    {
      id: 'address',
      title: 'Address Information',
      description: 'Where are you located?',
      content: (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <ValidatedField
              label="Street Address"
              value={formData.address}
              onChange={updateField('address')}
              rules={{ required: true }}
              startAdornment={<LocationOn />}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <ValidatedField
              label="City"
              value={formData.city}
              onChange={updateField('city')}
              rules={{ required: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <ValidatedField
              label="Postal Code"
              value={formData.postalCode}
              onChange={updateField('postalCode')}
              rules={{ required: true, pattern: /^\d{5}(-\d{4})?$/ }}
            />
          </Grid>
        </Grid>
      )
    },
    {
      id: 'professional',
      title: 'Professional Details',
      description: 'Tell us about your work',
      optional: true,
      content: (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <ValidatedField
              label="Company"
              value={formData.company}
              onChange={updateField('company')}
              startAdornment={<Work />}
            />
          </Grid>
          <Grid item xs={12}>
            <ValidatedField
              label="Job Title"
              value={formData.jobTitle}
              onChange={updateField('jobTitle')}
            />
          </Grid>
          <Grid item xs={12}>
            <ValidatedField
              label="Education"
              value={formData.education}
              onChange={updateField('education')}
              multiline
              rows={3}
              startAdornment={<School />}
            />
          </Grid>
        </Grid>
      )
    },
    {
      id: 'review',
      title: 'Review & Submit',
      description: 'Please review your information',
      content: (
        <Box>
          <Alert severity="info" sx={{ mb: 2 }}>
            Please review all the information you've entered before submitting.
          </Alert>
          <Typography variant="body1">
            Your form data will be processed securely. You can go back to make changes if needed.
          </Typography>
        </Box>
      )
    }
  ];

  const handleComplete = (data: any) => {
    console.log('Form completed:', data);
    alert('Form submitted successfully!');
  };

  return (
    <MultiStepForm
      steps={steps}
      onComplete={handleComplete}
      showProgress
      allowSkip
      variant="stepper"
    />
  );
}

export function ValidationExamples() {
  const [fields, setFields] = useState({
    required: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    salary: '',
    bio: ''
  });

  const updateField = (field: string) => (value: any) => {
    setFields(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Field Validation Examples
      </Typography>
      
      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
        Basic Validation
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <ValidatedField
            label="Required Field"
            value={fields.required}
            onChange={updateField('required')}
            rules={{ required: true }}
            helperText="This field is required"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <ValidatedField
            label="Email Validation"
            type="email"
            value={fields.email}
            onChange={updateField('email')}
            rules={{ required: true, email: true }}
            helperText="Enter a valid email address"
          />
        </Grid>
      </Grid>

      <Typography variant="h6" gutterBottom>
        Advanced Validation
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <ValidatedField
            label="Password"
            type="password"
            value={fields.password}
            onChange={updateField('password')}
            rules={{
              required: true,
              minLength: 8,
              pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
            }}
            helperText="Must contain uppercase, lowercase, number, and special character"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <ValidatedField
            label="Confirm Password"
            type="password"
            value={fields.confirmPassword}
            onChange={updateField('confirmPassword')}
            rules={{
              required: true,
              custom: (value) => {
                return value === fields.password ? null : 'Passwords do not match';
              }
            }}
            helperText="Must match the password above"
          />
        </Grid>
      </Grid>

      <Typography variant="h6" gutterBottom>
        Number Validation
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <ValidatedField
            label="Age"
            type="number"
            value={fields.age}
            onChange={updateField('age')}
            rules={{
              required: true,
              number: true,
              min: 18,
              max: 120
            }}
            helperText="Must be between 18 and 120"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <ValidatedField
            label="Salary"
            type="number"
            value={fields.salary}
            onChange={updateField('salary')}
            rules={{
              number: true,
              min: 0
            }}
            helperText="Enter your annual salary"
            startAdornment="$"
          />
        </Grid>
      </Grid>

      <Typography variant="h6" gutterBottom>
        Text Length Validation
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <ValidatedField
            label="Bio"
            value={fields.bio}
            onChange={updateField('bio')}
            multiline
            rows={4}
            rules={{
              maxLength: 500,
              minLength: 10
            }}
            helperText="Tell us about yourself (10-500 characters)"
          />
        </Grid>
      </Grid>
    </Box>
  );
}
