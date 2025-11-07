import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

function Home() {
  return (
    <Stack spacing={3} textAlign="center" alignItems="center">
      <Typography variant="h4">Welcome 👋</Typography>
      <Typography color="text.secondary">
        This demo showcases a simple user registration and login flow powered by a NestJS backend
        and a React frontend. Use the links above to explore the different screens.
      </Typography>
      <Button variant="contained" component={RouterLink} to="/signup">
        Go to Sign Up
      </Button>
    </Stack>
  );
}

export default Home;

