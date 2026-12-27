import { useCallback, useEffect, useState, type FormEvent } from "react";

import Button from "../../../components/common/Button";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import Modal from "../../../components/common/Modal";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatEnumLabel } from "../../../lib/utils";
import {
  getAdminAccountApi,
  listAdminAccountsApi,
  updateAdminAccountStatusApi,
} from "../api/admin.api";

import type {
  AdminAccount,
  AdminAccountStatus,
  AdminManagedRole,
} from "../admin.types";

import "../admin.css";

type RoleFilter = "" | AdminManagedRole;
type StatusFilter = "" | AdminAccountStatus;

function formatDate(value: string | null): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value: string | null): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getAccountName(account: AdminAccount): string {
  return account.accountName || account.fullName;
}

function getRoleLabel(role: AdminManagedRole): string {
  return role === "business"
    ? "Business"
    : "Receiving organization";
}

export default function AdminAccountsPage() {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const [selectedAccount, setSelectedAccount] =
    useState<AdminAccount | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await listAdminAccountsApi({
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        search: appliedSearch || undefined,
      });

      setAccounts(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load accounts."
      );
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, appliedSearch]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
  }

  function clearFilters() {
    setRoleFilter("");
    setStatusFilter("");
    setSearchInput("");
    setAppliedSearch("");
  }

  async function openAccountDetails(userId: number) {
    try {
      setDetailsLoading(true);
      setActionError("");
      setSelectedAccount(null);

      const account = await getAdminAccountApi(userId);
      setSelectedAccount(account);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not load account details."
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleStatusChange(account: AdminAccount) {
    const nextStatus =
      account.accountStatus === "active"
        ? "deactivated"
        : "active";

    const actionLabel =
      nextStatus === "deactivated" ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} ${getAccountName(account)}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(account.userId);
      setActionError("");

      const updatedAccount = await updateAdminAccountStatusApi(
        account.userId,
        { status: nextStatus }
      );

      setAccounts((current) =>
        current.map((item) =>
          item.userId === updatedAccount.userId
            ? updatedAccount
            : item
        )
      );

      setSelectedAccount((current) =>
        current?.userId === updatedAccount.userId
          ? updatedAccount
          : current
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not update the account status."
      );
    } finally {
      setUpdatingUserId(null);
    }
  }

  const activeCount = accounts.filter(
    (account) => account.accountStatus === "active"
  ).length;

  const deactivatedCount = accounts.filter(
    (account) => account.accountStatus === "deactivated"
  ).length;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Manage accounts</h1>
          <p>
            Review business and receiving-organization accounts,
            and manage their access to FoodBridge.
          </p>
        </div>
      </div>

      <section className="admin-account-summary">
        <div>
          <span>Total shown</span>
          <strong>{loading ? "—" : accounts.length}</strong>
        </div>

        <div>
          <span>Active</span>
          <strong>{loading ? "—" : activeCount}</strong>
        </div>

        <div>
          <span>Deactivated</span>
          <strong>{loading ? "—" : deactivatedCount}</strong>
        </div>
      </section>

      {error && (
        <div className="admin-alert admin-alert-error" role="alert">
          {error}
        </div>
      )}

      {actionError && (
        <div className="admin-alert admin-alert-error" role="alert">
          {actionError}
          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      <section className="admin-panel">
        <div className="admin-panel-header admin-account-panel-header">
          <div>
            <h2>Platform accounts</h2>
            <p>
              Search and filter registered businesses and organizations.
            </p>
          </div>
        </div>

        <form className="admin-filters" onSubmit={handleSearch}>
          <label className="admin-search-field">
            <span>Search accounts</span>
            <input
              type="search"
              placeholder="Search by name or email..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </label>

          <label>
            <span>Account type</span>
            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as RoleFilter)
              }
            >
              <option value="">All account types</option>
              <option value="business">Businesses</option>
              <option value="receiving_organization">
                Receiving organizations
              </option>
            </select>
          </label>

          <label>
            <span>Account status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="deactivated">Deactivated</option>
              <option value="pending">Pending</option>
            </select>
          </label>

          <div className="admin-filter-actions">
            <button type="submit" className="admin-primary-button">
              Search
            </button>
            <button
              type="button"
              className="admin-secondary-button"
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>
        </form>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Type</th>
                <th>Status</th>
                <th>Registered</th>
                <th className="admin-actions-heading">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="admin-table-message">
                    Loading accounts...
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-table-message">
                    No accounts match your search.
                  </td>
                </tr>
              ) : (
                accounts.map((account) => (
                  <tr key={account.userId}>
                    <td>
                      <div className="admin-table-account">
                        <div className="admin-account-avatar">
                          {getAccountName(account)
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>{getAccountName(account)}</strong>
                          <span>{account.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{getRoleLabel(account.role)}</td>

                    <td>
                      <span
                        className={`admin-status admin-status-${account.accountStatus}`}
                      >
                        {account.accountStatus.replace("_", " ")}
                      </span>
                    </td>

                    <td>{formatDate(account.createdAt)}</td>

                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-small-button"
                          onClick={() =>
                            void openAccountDetails(account.userId)
                          }
                        >
                          View
                        </button>

                        <button
                          type="button"
                          className={
                            account.accountStatus === "active"
                              ? "admin-small-button admin-danger-button"
                              : "admin-small-button admin-activate-button"
                          }
                          disabled={updatingUserId === account.userId}
                          onClick={() =>
                            void handleStatusChange(account)
                          }
                        >
                          {updatingUserId === account.userId
                            ? "Updating..."
                            : account.accountStatus === "active"
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-table-footer">
          Showing {loading ? "—" : accounts.length} account
          {accounts.length === 1 ? "" : "s"}
        </div>
      </section>

      <Modal
        open={detailsLoading || selectedAccount !== null}
        title={
          selectedAccount
            ? selectedAccount.accountName ?? selectedAccount.fullName
            : "Loading account details"
        }
        description={
          selectedAccount
            ? `${formatEnumLabel(selectedAccount.role)} · ${selectedAccount.email}`
            : undefined
        }
        size="lg"
        onClose={() => setSelectedAccount(null)}
      >
        {selectedAccount ? (
          <>
            <div className="adm-detail-status">
              <StatusBadge status={selectedAccount.accountStatus} />
              {detailsLoading && (
                <span className="adm-entity-sub">Refreshing details...</span>
              )}
            </div>

            <div className="adm-detail-grid">
              <div className="adm-detail-item">
                <span className="adm-detail-label">Account owner</span>
                <span className="adm-detail-value">{selectedAccount.fullName}</span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Account name</span>
                <span className="adm-detail-value">
                  {selectedAccount.accountName || "Not provided"}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Account type</span>
                <span className="adm-detail-value">
                  {selectedAccount.accountType
                    ? formatEnumLabel(selectedAccount.accountType)
                    : "Not specified"}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Contact email</span>
                <span className="adm-detail-value">
                  {selectedAccount.contactEmail ?? selectedAccount.email}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Phone</span>
                <span className="adm-detail-value">
                  {selectedAccount.contactPhone ?? "Not provided"}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Registered</span>
                <span className="adm-detail-value">
                  {formatDateTime(selectedAccount.createdAt)}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Last login</span>
                <span className="adm-detail-value">
                  {formatDateTime(selectedAccount.lastLoginAt)}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="adm-detail-label">Profile completed</span>
                <span className="adm-detail-value">
                  {selectedAccount.profileCompleted ? "Yes" : "No"}
                </span>
              </div>
              <div className="adm-detail-item adm-detail-item--wide">
                <span className="adm-detail-label">Address</span>
                <span className="adm-detail-value">
                  {[
                    selectedAccount.address,
                    selectedAccount.city,
                    selectedAccount.country,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Not provided"}
                </span>
              </div>
              <div className="adm-detail-item adm-detail-item--wide">
                <span className="adm-detail-label">Website</span>
                <span className="adm-detail-value">
                  {selectedAccount.websiteUrl ? (
                    <a
                      href={selectedAccount.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {selectedAccount.websiteUrl}
                    </a>
                  ) : (
                    "Not provided"
                  )}
                </span>
              </div>
              <div className="adm-detail-item adm-detail-item--wide">
                <span className="adm-detail-label">Description</span>
                <span className="adm-detail-value">
                  {selectedAccount.description || "No description provided."}
                </span>
              </div>
            </div>

            <div className="modal-footer">
              <Button
                variant="outline"
                onClick={() => setSelectedAccount(null)}
              >
                Close
              </Button>
              <Button
                variant={
                  selectedAccount.accountStatus === "active"
                    ? "danger"
                    : "basil"
                }
                disabled={updatingUserId === selectedAccount.userId}
                onClick={() => void handleStatusChange(selectedAccount)}
              >
                {updatingUserId === selectedAccount.userId
                  ? "Updating..."
                  : selectedAccount.accountStatus === "active"
                    ? "Deactivate account"
                    : "Activate account"}
              </Button>
            </div>
          </>
        ) : (
          <LoadingSpinner label="Loading account details..." />
        )}
      </Modal>
    </div>
  );
}