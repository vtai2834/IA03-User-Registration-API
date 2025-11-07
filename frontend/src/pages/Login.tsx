import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/auth';
import type { LoginResponse } from '../services/auth';

type FormValues = {
  email: string;
  password: string;
};

type ErrorResponse = {
  message: string;
};

function Login() {
  const {
    register,
    handleSubmit,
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
  const location = useLocation();
  const [signupMessage, setSignupMessage] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as { signupSuccess?: string } | null;
    if (state?.signupSuccess) {
      setSignupMessage(state.signupSuccess);
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, location.pathname, navigate]);

  const mutation = useMutation<LoginResponse, AxiosError<ErrorResponse>, FormValues>({
    mutationFn: loginUser,
    onSuccess: () => {
      navigate('/home', { replace: true });
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    setSignupMessage(null);
    mutation.mutate(values);
  };

  const errorMessage =
    mutation.error?.response?.data?.message ?? 'Unable to log in. Please try again.';

  return (
    <Stack spacing={4} component="section">
      <Typography variant="h4" textAlign="center">
        Login
      </Typography>

      {signupMessage && (
        <Alert severity="success" variant="outlined">
          <AlertTitle>{signupMessage}</AlertTitle>
          You can now sign in with your new account.
        </Alert>
      )}

      {mutation.isError && (
        <Alert severity="error" variant="outlined">
          <AlertTitle>Login failed</AlertTitle>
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
            autoComplete="current-password"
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
            {mutation.isPending ? 'Logging in...' : 'Log in'}
          </Button>
        </Stack>
      </Box>
    </Stack>
  );
}

export default Login;

