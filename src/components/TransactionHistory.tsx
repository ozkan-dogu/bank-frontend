import {
  Alert,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { usePersons, useTransactions } from '../api/hooks';
import type { Transaction } from '../api/types';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

export function TransactionHistory() {
  const { data: transactions, isLoading, isError } = useTransactions();
  const { data: persons } = usePersons();

  const personNameById = new Map((persons ?? []).map((person) => [person.id, person.name]));

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Transaction History
        </Typography>

        {isLoading && (
          <Stack direction="row" alignItems="center" gap={1} sx={{ my: 2 }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Loading transactions…
            </Typography>
          </Stack>
        )}

        {isError && (
          <Alert severity="error" sx={{ my: 2 }}>
            Failed to load transactions
          </Alert>
        )}

        {transactions && transactions.length === 0 && (
          <Alert severity="info" sx={{ my: 2 }}>
            No transactions yet
          </Alert>
        )}

        {transactions && transactions.length > 0 && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Person</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    personName={personNameById.get(transaction.personId)}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
}

function TransactionRow({ transaction, personName }: { transaction: Transaction; personName?: string }) {
  return (
    <TableRow>
      <TableCell>{personName ?? `#${transaction.personId}`}</TableCell>
      <TableCell align="right">{transaction.amount}</TableCell>
      <TableCell>
        <Chip
          label={transaction.status}
          color={transaction.status === 'SUCCESS' ? 'success' : 'error'}
          size="small"
          variant="outlined"
        />
      </TableCell>
      <TableCell>{dateFormatter.format(new Date(transaction.createdAt))}</TableCell>
    </TableRow>
  );
}
