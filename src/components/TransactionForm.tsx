import {
  Alert,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { usePersons, useSendTransactions } from '../api/hooks';
import type { ProcessTransactionsResponse, TransactionItemInput } from '../api/types';

export function TransactionForm() {
  const { data: persons, isLoading, isError } = usePersons();
  const sendTransactions = useSendTransactions();

  const [amounts, setAmounts] = useState<Record<number, string>>({});
  const [lastResult, setLastResult] = useState<ProcessTransactionsResponse | null>(null);

  const items = useMemo<TransactionItemInput[]>(() => {
    return Object.entries(amounts)
      .map(([personId, amount]) => ({ personId: Number(personId), amount: Number(amount) }))
      .filter((item) => Number.isFinite(item.amount) && item.amount > 0);
  }, [amounts]);

  const togglePerson = (personId: number, checked: boolean) => {
    setAmounts((current) => {
      const next = { ...current };
      if (checked) {
        next[personId] = next[personId] ?? '';
      } else {
        delete next[personId];
      }
      return next;
    });
  };

  const setAmount = (personId: number, value: string) => {
    setAmounts((current) => ({ ...current, [personId]: value }));
  };

  const handleSend = () => {
    setLastResult(null);
    sendTransactions.mutate(items, {
      onSuccess: (response) => {
        setLastResult(response);
        setAmounts({});
      },
    });
  };

  const isProcessing = sendTransactions.isPending;
  const canSend = items.length > 0 && !isProcessing;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Send Transactions
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Select one or more persons and enter the amount each one will deposit.
        </Typography>

        {isLoading && (
          <Stack direction="row" alignItems="center" gap={1} sx={{ my: 2 }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Loading persons…
            </Typography>
          </Stack>
        )}

        {isError && (
          <Alert severity="error" sx={{ my: 2 }}>
            Failed to load persons
          </Alert>
        )}

        {persons && persons.length === 0 && (
          <Alert severity="info" sx={{ my: 2 }}>
            No persons available
          </Alert>
        )}

        {persons && persons.length > 0 && (
          <Stack spacing={1.5} sx={{ my: 2 }}>
            {persons.map((person) => {
              const isSelected = person.id in amounts;
              return (
                <Stack key={person.id} direction="row" alignItems="center" gap={2}>
                  <FormControlLabel
                    sx={{ minWidth: 140 }}
                    control={
                      <Checkbox
                        checked={isSelected}
                        onChange={(event) => togglePerson(person.id, event.target.checked)}
                        disabled={isProcessing}
                      />
                    }
                    label={person.name}
                  />
                  <TextField
                    size="small"
                    type="number"
                    label="Amount"
                    placeholder="0"
                    value={amounts[person.id] ?? ''}
                    onChange={(event) => setAmount(person.id, event.target.value)}
                    disabled={!isSelected || isProcessing}
                    slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                    sx={{ width: 160 }}
                  />
                </Stack>
              );
            })}
          </Stack>
        )}

        <Button
          variant="contained"
          size="large"
          onClick={handleSend}
          disabled={!canSend}
          startIcon={isProcessing ? <CircularProgress size={18} color="inherit" /> : undefined}
        >
          {isProcessing ? 'Processing transactions…' : 'Send Transactions'}
        </Button>

        {sendTransactions.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Transaction failed
          </Alert>
        )}

        {lastResult && (
          <Alert
            severity={lastResult.results.every((result) => result.status === 'SUCCESS') ? 'success' : 'warning'}
            sx={{ mt: 2 }}
            onClose={() => setLastResult(null)}
          >
            {summarizeResult(lastResult)}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

function summarizeResult(result: ProcessTransactionsResponse): string {
  const succeeded = result.results.filter((item) => item.status === 'SUCCESS').length;
  const failed = result.results.length - succeeded;

  const parts = [`${succeeded} succeeded`];
  if (failed > 0) {
    parts.push(`${failed} failed`);
  }

  return `Processed ${result.results.length} transaction(s) in ${result.durationMs}ms — ${parts.join(', ')}.`;
}
