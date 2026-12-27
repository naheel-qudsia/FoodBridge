<<<<<<< ours
import { useCallback, useEffect, useState, type FormEvent } from "react";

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

      {detailsLoading && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal admin-details-modal">
            <p>Loading account details...</p>
          </div>
        </div>
      )}

      {selectedAccount && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedAccount(null);
            }
          }}
        >
          <section
            className="admin-modal admin-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-account-details-title"
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-eyebrow">ACCOUNT DETAILS</span>
                <h2 id="admin-account-details-title">
                  {getAccountName(selectedAccount)}
                </h2>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedAccount(null)}
                aria-label="Close account details"
              >
                ×
              </button>
            </div>

            <div className="admin-details-status">
              <span
                className={`admin-status admin-status-${selectedAccount.accountStatus}`}
              >
                {selectedAccount.accountStatus.replace("_", " ")}
              </span>
              <span>{getRoleLabel(selectedAccount.role)}</span>
            </div>

            <div className="admin-details-grid">
              <div>
                <span>Account owner</span>
                <strong>{selectedAccount.fullName}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedAccount.email}</strong>
              </div>

              <div>
                <span>Account name</span>
                <strong>{selectedAccount.accountName || "—"}</strong>
              </div>

              <div>
                <span>Account type</span>
                <strong>{selectedAccount.accountType || "—"}</strong>
              </div>

              <div>
                <span>Contact phone</span>
                <strong>{selectedAccount.contactPhone || "—"}</strong>
              </div>

              <div>
                <span>Contact email</span>
                <strong>{selectedAccount.contactEmail || "—"}</strong>
              </div>

              <div>
                <span>Address</span>
                <strong>{selectedAccount.address || "—"}</strong>
              </div>

              <div>
                <span>City / Country</span>
                <strong>
                  {[selectedAccount.city, selectedAccount.country]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </strong>
              </div>

              <div>
                <span>Website</span>
                <strong>
                  {selectedAccount.websiteUrl ? (
                    <a
                      href={selectedAccount.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {selectedAccount.websiteUrl}
                    </a>
                  ) : (
                    "—"
                  )}
                </strong>
              </div>

              <div>
                <span>Registered</span>
                <strong>{formatDate(selectedAccount.createdAt)}</strong>
              </div>

              <div>
                <span>Last login</span>
                <strong>{formatDate(selectedAccount.lastLoginAt)}</strong>
              </div>

              <div>
                <span>Profile completed</span>
                <strong>
                  {selectedAccount.profileCompleted ? "Yes" : "No"}
                </strong>
              </div>

              <div className="admin-details-description">
                <span>Description</span>
                <strong>{selectedAccount.description || "No description provided."}</strong>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => setSelectedAccount(null)}
              >
                Close
              </button>

              <button
                type="button"
                className={
                  selectedAccount.accountStatus === "active"
                    ? "admin-danger-button admin-primary-button"
                    : "admin-primary-button"
                }
                disabled={updatingUserId === selectedAccount.userId}
                onClick={() =>
                  void handleStatusChange(selectedAccount)
                }
              >
                {updatingUserId === selectedAccount.userId
                  ? "Updating..."
                  : selectedAccount.accountStatus === "active"
                    ? "Deactivate account"
                    : "Activate account"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
=======
import { useEffect,useState } from 'react';
import { apiRequest } from '../../../lib/api/client';
import type { ApiSuccessPayload } from '../../../types/api.types';
type Account={user_id:number;full_name:string;email:string;role:string;account_status:string};type Result={accounts:Account[];hasMore:boolean};
export default function AdminAccountsPage(){const [data,setData]=useState<Result|null>(null),[status,setStatus]=useState(''),[page,setPage]=useState(1),[error,setError]=useState(''),[busy,setBusy]=useState(false),[version,setVersion]=useState(0);useEffect(()=>{let active=true;setData(null);setError('');apiRequest<ApiSuccessPayload<Result>>(`/admin/accounts?page=${page}${status?`&status=${status}`:''}`).then(r=>{if(active)setData(r.data);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[status,page,version]);async function change(a:Account){const next=a.account_status==='active'?'deactivated':'active';const reason=window.prompt(`Reason for changing ${a.full_name} to ${next}?`);if(!reason||reason.trim().length<5||reason.length>500)return;setBusy(true);setError('');try{await apiRequest(`/admin/accounts/${a.user_id}/status`,{method:'PATCH',body:JSON.stringify({status:next,reason})});setVersion(v=>v+1);}catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(false);}}return <div className="dash-card food-needs"><h2>Manage accounts</h2><label>Status <select value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">All accounts</option><option value="pending">Pending</option><option value="active">Active</option><option value="deactivated">Deactivated</option></select></label>{error&&<p role="alert">{error}</p>}{!data&&!error&&<p role="status">Loading…</p>}{data?.accounts.map(a=><article key={a.user_id} className="needs-item"><strong>{a.full_name}</strong><p>{a.email} · {a.role} · {a.account_status}</p>{a.role!=='admin'&&<button disabled={busy} onClick={()=>void change(a)}>{a.account_status==='active'?'Deactivate':'Activate'}</button>}</article>)}{data&&!data.accounts.length&&<p>No accounts found.</p>}<button disabled={page===1||busy} onClick={()=>setPage(p=>p-1)}>Previous</button> <span>Page {page}</span> <button disabled={!data?.hasMore||busy} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
>>>>>>> theirs
