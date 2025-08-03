'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Typography,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Divider
} from '@mui/material';
import {
  NavigateNext,
  NavigateBefore,
  Check
} from '@mui/icons-material';

export interface FormStep {
  id: string;
  title: string;
  description?: string;
  content: React.ReactNode;
  optional?: boolean;
  validate?: () => Promise<boolean> | boolean;
  onNext?: () => void;
  onPrevious?: () => void;
}

export interface MultiStepFormProps {
  steps: FormStep[];
  onComplete?: (data: any) => void;
  onCancel?: () => void;
  showProgress?: boolean;
  showStepNumbers?: boolean;
  allowSkip?: boolean;
  persistData?: boolean;
  variant?: 'stepper' | 'progress' | 'simple';
  size?: 'small' | 'medium' | 'large';
}

export function MultiStepForm({
  steps,
  onComplete,
  onCancel,
  showProgress = true,
  showStepNumbers = true,
  allowSkip = false,
  persistData = true,
  variant = 'stepper',
  size = 'medium'
}: MultiStepFormProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);

  const currentStep = steps[activeStep];
  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  const handleNext = async () => {
    if (currentStep.validate) {
      setIsValidating(true);
      setErrors([]);
      
      try {
        const isValid = await currentStep.validate();
        if (!isValid) {
          setErrors(['Please fix the errors before proceeding']);
          setIsValidating(false);
          return;
        }
      } catch (error) {
        setErrors([error instanceof Error ? error.message : 'Validation failed']);
        setIsValidating(false);
        return;
      }
      
      setIsValidating(false);
    }

    setCompletedSteps(prev => new Set([...prev, activeStep]));
    currentStep.onNext?.();

    if (isLastStep) {
      onComplete?.(formData);
    } else {
      setActiveStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    currentStep.onPrevious?.();
    setActiveStep(prev => prev - 1);
    setErrors([]);
  };

  const handleStepClick = (stepIndex: number) => {
    if (allowSkip || completedSteps.has(stepIndex) || stepIndex < activeStep) {
      setActiveStep(stepIndex);
      setErrors([]);
    }
  };

  const handleSkip = () => {
    if (allowSkip && currentStep.optional) {
      setActiveStep(prev => prev + 1);
      setErrors([]);
    }
  };

  const getProgressValue = () => {
    return ((activeStep + 1) / steps.length) * 100;
  };

  const getCardSize = () => {
    switch (size) {
      case 'small':
        return { maxWidth: 400, p: 2 };
      case 'large':
        return { maxWidth: 800, p: 4 };
      default:
        return { maxWidth: 600, p: 3 };
    }
  };

  const renderStepper = () => (
    <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
      {steps.map((step, index) => (
        <Step
          key={step.id}
          completed={completedSteps.has(index)}
          onClick={() => handleStepClick(index)}
          sx={{
            cursor: allowSkip || completedSteps.has(index) || index < activeStep 
              ? 'pointer' 
              : 'default'
          }}
        >
          <StepLabel
            optional={step.optional ? (
              <Typography variant="caption">Optional</Typography>
            ) : null}
          >
            {showStepNumbers ? `${index + 1}. ${step.title}` : step.title}
          </StepLabel>
        </Step>
      ))}
    </Stepper>
  );

  const renderProgress = () => (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Step {activeStep + 1} of {steps.length}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {Math.round(getProgressValue())}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={getProgressValue()}
        sx={{ height: 8, borderRadius: 4 }}
      />
    </Box>
  );

  const renderHeader = () => (
    <Box sx={{ mb: 3 }}>
      {variant === 'stepper' && renderStepper()}
      {variant === 'progress' && showProgress && renderProgress()}
      
      <Typography variant="h5" gutterBottom>
        {currentStep.title}
      </Typography>
      
      {currentStep.description && (
        <Typography variant="body2" color="text.secondary">
          {currentStep.description}
        </Typography>
      )}
      
      {variant === 'simple' && showProgress && (
        <Typography variant="caption" color="text.secondary">
          Step {activeStep + 1} of {steps.length}
        </Typography>
      )}
    </Box>
  );

  return (
    <Card sx={{ ...getCardSize(), mx: 'auto' }}>
      <CardContent>
        {renderHeader()}
        
        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </Alert>
        )}

        <Box sx={{ minHeight: 200 }}>
          {currentStep.content}
        </Box>
      </CardContent>

      <Divider />

      <CardActions sx={{ justifyContent: 'space-between', p: 2 }}>
        <Box>
          {!isFirstStep && (
            <Button
              onClick={handlePrevious}
              startIcon={<NavigateBefore />}
              disabled={isValidating}
            >
              Previous
            </Button>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {onCancel && (
            <Button
              onClick={onCancel}
              color="inherit"
              disabled={isValidating}
            >
              Cancel
            </Button>
          )}
          
          {allowSkip && currentStep.optional && !isLastStep && (
            <Button
              onClick={handleSkip}
              color="inherit"
              disabled={isValidating}
            >
              Skip
            </Button>
          )}

          <Button
            onClick={handleNext}
            variant="contained"
            endIcon={isLastStep ? <Check /> : <NavigateNext />}
            disabled={isValidating}
          >
            {isValidating ? 'Validating...' : isLastStep ? 'Complete' : 'Next'}
          </Button>
        </Box>
      </CardActions>
    </Card>
  );
}
