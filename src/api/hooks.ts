import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from './client';
import type {
  Bank,
  Person,
  ProcessTransactionsResponse,
  Transaction,
  TransactionItemInput,
} from './types';

const BANK_POLL_INTERVAL_MS = 1_000;
// Transactions don't need second-by-second polling: the list is refetched
// immediately on mutation success (see useSendTransactions), so this slow
// background poll only needs to catch up on activity from other clients.
const TRANSACTIONS_POLL_INTERVAL_MS = 5_000;

export const queryKeys = {
  persons: ['persons'] as const,
  bank: ['bank'] as const,
  transactions: ['transactions'] as const,
};

export function usePersons() {
  return useQuery({
    queryKey: queryKeys.persons,
    queryFn: () => apiGet<Person[]>('/persons'),
  });
}

export function useBank() {
  return useQuery({
    queryKey: queryKeys.bank,
    queryFn: () => apiGet<Bank>('/bank'),
    refetchInterval: BANK_POLL_INTERVAL_MS,
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: queryKeys.transactions,
    queryFn: () => apiGet<Transaction[]>('/transactions'),
    refetchInterval: TRANSACTIONS_POLL_INTERVAL_MS,
  });
}

export function useSendTransactions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: TransactionItemInput[]) =>
      apiPost<ProcessTransactionsResponse>('/transactions', items),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bank });
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
    },
  });
}
