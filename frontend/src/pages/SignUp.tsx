import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/auth';
import type { RegisterResponse } from '../services/auth';

type FormValues = {
  email: string;
  password: string;
};

type ErrorResponse = {
  message: string;
};

function SignUp() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const navigate = useNavigate();

  const mutation = useMutation<RegisterResponse, AxiosError<ErrorResponse>, FormValues>({
    mutationFn: registerUser,
    onSuccess: (data) => {
      reset();
      navigate('/login', {
        replace: true,
        state: { signupSuccess: data.message },
      });
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    mutation.mutate(values);
  };

  const errorMessage =
    mutation.error?.response?.data?.message ?? 'Unable to register. Please try again.';

  return (
    <Stack spacing={4} component="section">
      <Typography variant="h4" textAlign="center">
        Sign Up
      </Typography>
      <Typography textAlign="center" color="text.secondary">
        Create an account to access the application. Already have one?{' '}
        <Button component={RouterLink} to="/login" variant="text" size="small">
          Log in
        </Button>
      </Typography>

      {mutation.isError && (
        <Alert severity="error" variant="outlined">
          <AlertTitle>Registration failed</AlertTitle>
          {errorMessage}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={3}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
                message: 'Enter a valid email address',
              },
            })}
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            autoComplete="new-password"
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />

          <Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? 'Creating account...' : 'Create account'}
          </Button>
        </Stack>
      </Box>
    </Stack>
  );
}

export default SignUp;

