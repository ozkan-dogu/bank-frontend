export interface Person {
  id: number;
  name: string;
}

export interface Bank {
  id: number;
  balance: number;
}

export type TransactionStatus = 'SUCCESS' | 'FAILED';

export interface Transaction {
  id: number;
  personId: number;
  amount: number;
  status: TransactionStatus;
  createdAt: string;
}

export interface TransactionItemInput {
  personId: number;
  amount: number;
}

export interface TransactionResult {
  personId: number;
  amount: number;
  status: TransactionStatus;
  reason?: string;
}

export interface ProcessTransactionsResponse {
  results: TransactionResult[];
  durationMs: number;
}
