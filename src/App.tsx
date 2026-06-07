import { Container, Stack, Typography } from '@mui/material';
import { BalanceCard } from './components/BalanceCard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionHistory } from './components/TransactionHistory';

function App() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1" fontWeight={700}>
          Bank Transactions Simulator
        </Typography>

        <BalanceCard />
        <TransactionForm />
        <TransactionHistory />
      </Stack>
    </Container>
  );
}

export default App;
