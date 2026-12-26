import type { ManagedAccount } from "./admin.types";

/** Counts refer to the complete authorized snapshot, not the current filter. */
export function accountSummary(accounts: readonly ManagedAccount[]) {
  const counts = { total: accounts.length, pending: 0, active: 0, deactivated: 0 };
  for (const account of accounts) counts[account.accountStatus]++;
  return counts;
}

/** Bound the pagination controls even for large result sets. */
export function visiblePages(page: number, totalPages: number): number[] {
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  return Array.from({ length: Math.min(5, totalPages) }, (_, index) => first + index);
}
