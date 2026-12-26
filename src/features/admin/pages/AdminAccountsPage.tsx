import { useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { isUsingMockApi } from "../../../lib/api/client";
import { actionCopy, assertAllowedAction, validateStatusReason, type AccountAction } from "../account-status-actions";
import { accountSummary } from "../account-management";
import { useAuth } from "../../../hooks/useAuth";
import type { ManagedAccount } from "../admin.types";
import { defaultAccountFilters, filterAccounts, hasAccountFilters, type AccountFilters } from "../account-filters";
import { listAccountsApi, reactivateAccountApi, deactivateAccountApi, updateAccountStatusApi } from "../api/admin.api";
import AccountDetailsModal from "../components/AccountDetailsModal";
import AccountTable from "../components/AccountTable";

export default function AdminAccountsPage() {
  const { storeVersion } = useAuth();
  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filters, setFilters] = useState(defaultAccountFilters);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const pageSize = 5;
  const summary = useMemo(() => accountSummary(accounts), [accounts]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");
    setAccounts([]);
    setPage(1);
    listAccountsApi(controller.signal)
      .then(data => { if (active) setAccounts([...data]); })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : "Failed to load accounts."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [storeVersion, refreshVersion]);

  const filtered = useMemo(() => filterAccounts(accounts, filters), [accounts, filters]);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeFilters = hasAccountFilters(filters);

  function changeFilter<K extends keyof AccountFilters>(key: K, value: AccountFilters[K]) {
    setFilters(previous => ({ ...previous, [key]: value }));
    setPage(1);
  }
  function resetFilters() { setFilters(defaultAccountFilters()); setPage(1); }
  function refresh() { setRefreshVersion(version => version + 1); }

  async function handleStatusChange(accountId: number, action: AccountAction, reason?: string) {
    assertAllowedAction(accounts.find(a => a.id === accountId), action);
    const cleanReason = validateStatusReason(reason ?? "");
    const nextStatus = actionCopy[action].nextStatus;
    setNotice("");
    const updated = action === "deactivate" ? await deactivateAccountApi(accountId, cleanReason) : action === "reactivate" ? await reactivateAccountApi(accountId, cleanReason) : await updateAccountStatusApi(accountId, { accountStatus: "active", reason: cleanReason });
    setAccounts(previous => previous.map(account => account.id === updated.id ? updated : account));
    setNotice(`${updated.profile.name} is now ${nextStatus}.`);
    refresh();
  }

  return (
    <section className="panel account-management" aria-busy={loading}>
      <div className="panel-header">
        <div><h2>Accounts management</h2><p>Find registered partners, review approvals, and manage account status.</p></div>
        <Button variant="outline" onClick={refresh} disabled={loading}>Refresh accounts</Button>
      </div>
      {isUsingMockApi() && <p className="account-mode-note" role="status">Demo data only — changes do not affect the server.</p>}
      <div className="account-summary" aria-label="Account status overview">
        {([ ["all", "Registered", summary.total], ["pending", "Awaiting approval", summary.pending], ["active", "Active", summary.active], ["deactivated", "Deactivated", summary.deactivated] ] as const).map(([key, label, count]) => <button key={key} type="button" className="account-summary-card" aria-pressed={filters.status === key} disabled={loading || !!error} onClick={() => changeFilter("status", key)}><span>{label}</span><strong>{loading || error ? "—" : count}</strong></button>)}
      </div>
      {notice && <div className="alert alert--success" style={{ marginBottom: 16 }} role="status">{notice}</div>}
      <div className="account-filter-panel">
        <div className="account-filter-heading"><h3>Find accounts</h3><Button variant="quiet" onClick={resetFilters} disabled={!activeFilters}>Reset filters</Button></div>
        <div className="account-filter-grid">
          <div className="field account-search-field">
            <label className="field-label" htmlFor="admin-account-search">Search accounts</label>
            <input id="admin-account-search" type="search" className="field-control" placeholder="Name, organization, email, or phone" value={filters.search} onChange={e => changeFilter("search", e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="admin-role-filter">Role</label>
            <select id="admin-role-filter" className="field-control" value={filters.role} onChange={e => changeFilter("role", e.target.value as AccountFilters["role"])}>
              <option value="all">All roles</option><option value="business">Food business</option><option value="receiving_organization">Receiving organization</option><option value="admin">Admin</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="admin-status-filter">Status</label>
            <select id="admin-status-filter" className="field-control" value={filters.status} onChange={e => changeFilter("status", e.target.value as AccountFilters["status"])}>
              <option value="all">All statuses</option><option value="pending">Pending approval</option><option value="active">Active</option><option value="deactivated">Deactivated</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="admin-location-filter">Location</label>
            <input id="admin-location-filter" className="field-control" type="search" placeholder="City, country, or address" value={filters.location} onChange={e => changeFilter("location", e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="admin-sort-filter">Sort by</label>
            <select id="admin-sort-filter" className="field-control" value={filters.sort} onChange={e => changeFilter("sort", e.target.value as AccountFilters["sort"])}>
              <option value="newest">Newest registered</option><option value="oldest">Oldest registered</option><option value="name">Organization A–Z</option>
            </select>
          </div>
        </div>
      </div>
      <p className="account-result-count" role="status">{loading ? "Loading accounts…" : error ? "Accounts unavailable" : `${filtered.length} of ${accounts.length} accounts match`}</p>
      {loading ? <LoadingSpinner label="Loading accounts…" /> : error ? (
        <div><ErrorMessage message={error} /><Button variant="outline" onClick={refresh}>Try again</Button></div>
      ) : filtered.length === 0 ? (
        <EmptyState title={accounts.length ? "No matching accounts" : "No registered accounts"} description={accounts.length ? "Change your search or filters to find other accounts." : "No accounts were returned by the selected endpoint."} actionLabel={activeFilters ? "Reset filters" : "Refresh accounts"} onAction={activeFilters ? resetFilters : refresh} />
      ) : <AccountTable accounts={paged} page={currentPage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onStatusChange={handleStatusChange} onViewDetails={setSelectedAccountId} />}
      {selectedAccountId !== null && <AccountDetailsModal key={selectedAccountId} accountId={selectedAccountId} onClose={() => setSelectedAccountId(null)} />}
    </section>
  );
}
