import { Alert, Card, CardContent, CircularProgress, Stack, Typography } from '@mui/material';
import { useBank } from '../api/hooks';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function BalanceCard() {
  const { data: bank, isLoading, isError } = useBank();

  return (
    <Card>
      <CardContent>
        <Typography variant="overline" color="text.secondary">
          Current Balance
        </Typography>

        {isLoading && (
          <Stack direction="row" alignItems="center" gap={1} sx={{ mt: 1 }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Loading balance…
            </Typography>
          </Stack>
        )}

        {isError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            Failed to load balance
          </Alert>
        )}

        {bank && (
          <Typography variant="h3" component="p" fontWeight={700}>
            {currencyFormatter.format(bank.balance)}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
