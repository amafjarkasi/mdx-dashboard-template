'use client';

import React from 'react';
import {
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  StepConnector,
  stepConnectorClasses,
  StepIcon,
  styled,
  useTheme
} from '@mui/material';
import {
  Check,
  Warning,
  Error as ErrorIcon,
  RadioButtonUnchecked
} from '@mui/icons-material';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  content?: React.ReactNode;
  status?: 'pending' | 'active' | 'completed' | 'error' | 'warning';
  optional?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface StepsProps {
  steps: StepItem[];
  activeStep?: number;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'dots' | 'progress';
  showContent?: boolean;
  nonLinear?: boolean;
  onStepClick?: (stepIndex: number) => void;
  connector?: React.ReactNode;
}

const CustomConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 10,
    left: 'calc(-50% + 16px)',
    right: 'calc(50% + 16px)',
  },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: theme.palette.primary.main,
    },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: theme.palette.success.main,
    },
  },
  [`& .${stepConnectorClasses.line}`]: {
    borderColor: theme.palette.grey[300],
    borderTopWidth: 3,
    borderRadius: 1,
  },
}));

const DotsConnector = styled(StepConnector)(({ theme }) => ({
  [`& .${stepConnectorClasses.line}`]: {
    borderColor: 'transparent',
    borderTopWidth: 0,
    '&::before': {
      content: '""',
      position: 'absolute',
      top: '50%',
      left: 0,
      right: 0,
      height: 2,
      backgroundColor: theme.palette.grey[300],
      transform: 'translateY(-50%)',
    }
  },
}));

export function Steps({
  steps,
  activeStep = 0,
  orientation = 'horizontal',
  variant = 'default',
  showContent = false,
  nonLinear = false,
  onStepClick,
  connector
}: StepsProps) {
  const theme = useTheme();

  const getStepIcon = (step: StepItem, stepIndex: number) => {
    if (step.icon) {
      return step.icon;
    }

    switch (step.status) {
      case 'completed':
        return <Check />;
      case 'error':
        return <ErrorIcon />;
      case 'warning':
        return <Warning />;
      case 'pending':
        return <RadioButtonUnchecked />;
      default:
        return stepIndex + 1;
    }
  };

  const getStepIconColor = (step: StepItem, stepIndex: number) => {
    if (step.status === 'completed') return 'success';
    if (step.status === 'error') return 'error';
    if (step.status === 'warning') return 'warning';
    if (stepIndex === activeStep) return 'primary';
    return 'inherit';
  };

  const CustomStepIcon = (props: any) => {
    const { active, completed, error, icon, className } = props;
    const stepIndex = parseInt(icon) - 1;
    const step = steps[stepIndex];

    const iconColor = getStepIconColor(step, stepIndex);
    const iconElement = getStepIcon(step, stepIndex);

    return (
      <Box
        className={className}
        sx={{
          color: theme.palette[iconColor]?.main || theme.palette.text.secondary,
          display: 'flex',
          height: 22,
          alignItems: 'center',
          ...(variant === 'dots' && {
            width: 12,
            height: 12,
            borderRadius: '50%',
            backgroundColor: active || completed 
              ? theme.palette.primary.main 
              : theme.palette.grey[300]
          })
        }}
      >
        {variant === 'dots' ? null : iconElement}
      </Box>
    );
  };

  const handleStepClick = (stepIndex: number) => {
    if (nonLinear && onStepClick && !steps[stepIndex].disabled) {
      onStepClick(stepIndex);
    }
  };

  const getConnector = () => {
    if (connector) return connector;
    if (variant === 'dots') return <DotsConnector />;
    if (variant === 'progress') return <CustomConnector />;
    return undefined;
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Stepper
        activeStep={activeStep}
        orientation={orientation}
        connector={getConnector()}
        nonLinear={nonLinear}
        sx={{
          ...(variant === 'dots' && {
            '& .MuiStepLabel-root': {
              flexDirection: 'column',
              alignItems: 'center'
            },
            '& .MuiStepLabel-labelContainer': {
              mt: 1
            }
          })
        }}
      >
        {steps.map((step, index) => (
          <Step
            key={step.id}
            completed={step.status === 'completed'}
            disabled={step.disabled}
          >
            <StepLabel
              StepIconComponent={CustomStepIcon}
              optional={
                step.optional ? (
                  <Typography variant="caption">Optional</Typography>
                ) : null
              }
              error={step.status === 'error'}
              onClick={() => handleStepClick(index)}
              sx={{
                cursor: nonLinear && !step.disabled ? 'pointer' : 'default',
                '& .MuiStepLabel-label': {
                  fontWeight: index === activeStep ? 600 : 400,
                  color: step.status === 'error' ? 'error.main' : 
                         step.status === 'warning' ? 'warning.main' :
                         index === activeStep ? 'primary.main' : 'text.primary'
                }
              }}
            >
              <Box>
                <Typography variant="body1" fontWeight={index === activeStep ? 600 : 400}>
                  {step.label}
                </Typography>
                {step.description && (
                  <Typography variant="caption" color="text.secondary">
                    {step.description}
                  </Typography>
                )}
              </Box>
            </StepLabel>
            
            {showContent && orientation === 'vertical' && step.content && (
              <StepContent>
                <Box sx={{ pb: 2 }}>
                  {step.content}
                </Box>
              </StepContent>
            )}
          </Step>
        ))}
      </Stepper>

      {showContent && orientation === 'horizontal' && (
        <Box sx={{ mt: 3 }}>
          {steps[activeStep]?.content}
        </Box>
      )}
    </Box>
  );
}
