import type { AccountAction } from "../account-status-actions";
import { visiblePages } from "../account-management";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime, formatEnumLabel } from "../../../lib/utils";
import type { ManagedAccount } from "../admin.types";
import AccountStatusActions from "./AccountStatusActions";

interface AccountTableProps {
  accounts: ManagedAccount[];
  page: number;
  pageSize: number;
  total: number;
  onViewDetails: (accountId: number) => void;
  onPageChange: (nextPage: number) => void;
  onStatusChange: (
    accountId: number,
    action: AccountAction,
    reason?: string
  ) => Promise<void>;
}

export default function AccountTable({
  accounts,
  page,
  pageSize,
  total,
  onViewDetails,
  onPageChange,
  onStatusChange,
}: AccountTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (accounts.length === 0) {
    return (
      <EmptyState
        title="No matching accounts"
        description="Adjust the role filter, status filter, or search query to inspect other partner accounts."
      />
    );
  }

  return (
    <>
      <div className="table-wrap" role="region" aria-label="Partner accounts table (scroll horizontally if needed)" tabIndex={0}>
        <table className="data-table account-management-table">
          <thead>
            <tr>
              <th scope="col">Organization / contact</th>
              <th scope="col">Role &amp; type</th>
              <th scope="col">City</th>
              <th scope="col">Status</th>
              <th scope="col">Registered</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((acc) => (
              <tr key={acc.id}>
                <td>
                  <strong>{acc.profile.name}</strong>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
                    {acc.fullName} · {acc.email}
                  </div>
                  {acc.statusReason && (
                    <div
                      style={{
                        marginTop: 4,
                        fontSize: "var(--text-xs)",
                        color: "var(--color-tomato-ink)",
                      }}
                    >
                      Note: {acc.statusReason}
                    </div>
                  )}
                </td>
                <td>
                  <div>{formatEnumLabel(acc.role)}</div>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
                    {formatEnumLabel(acc.profile.type)}
                  </div>
                </td>
                <td>
                  {acc.profile.city}, {acc.profile.country}
                </td>
                <td>
                  <StatusBadge status={acc.accountStatus} />
                </td>
                <td className="tabular-nums">{formatDateTime(acc.createdAt)}</td>
                <td>
                  <Button size="sm" variant="outline" onClick={() => onViewDetails(acc.id)} aria-label={`View details for ${acc.fullName}`}>View details</Button>
                  <AccountStatusActions account={acc} onStatusChange={onStatusChange} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span className="tabular-nums">
          Showing {(page - 1) * pageSize + 1}–{(page - 1) * pageSize + accounts.length} of {total} accounts (page {page} of {totalPages})
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          {visiblePages(page, totalPages).map((p) => (
            <button
              key={p}
              type="button"
              className={`page-btn tabular-nums ${p === page ? "is-current" : ""}`}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="page-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
