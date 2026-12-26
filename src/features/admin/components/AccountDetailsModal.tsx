import { useEffect, useState } from "react";
import Modal from "../../../components/common/Modal";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatEnumLabel } from "../../../lib/utils";
import type { ManagedAccount } from "../admin.types";
import { getAccountDetailsApi } from "../api/admin.api";

export default function AccountDetailsModal({ accountId, onClose }: { accountId: number; onClose: () => void }) {
  const [state, setState] = useState<{ status: "loading" } | { status: "error"; message: string } | { status: "ready"; account: ManagedAccount }>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    getAccountDetailsApi(accountId, controller.signal)
      .then(account => { if (active) setState({ status: "ready", account }); })
      .catch(error => { if (active) setState({ status: "error", message: error instanceof Error ? error.message : "Unable to load account details." }); });
    return () => { active = false; controller.abort(); };
  }, [accountId, attempt]);

  const account = state.status === "ready" ? state.account : null;
  return (
    <Modal open title="Account details" description="Review the current account and organization information." onClose={onClose} wide>
      {state.status === "loading" && <LoadingSpinner label="Loading account details…" />}
      {state.status === "error" && <div><ErrorMessage message={state.message} /><Button variant="outline" onClick={() => { setState({ status: "loading" }); setAttempt(value => value + 1); }}>Try again</Button></div>}
      {account && <div className="account-details-body">
        <h3>Account information</h3>
        <dl className="account-details-grid">
          <div><dt>Account ID</dt><dd>{account.id}</dd></div>
          <div><dt>Full name</dt><dd>{account.fullName}</dd></div>
          <div><dt>Email</dt><dd>{account.email}</dd></div>
          <div><dt>Role</dt><dd>{formatEnumLabel(account.role)}</dd></div>
          <div><dt>Status</dt><dd><StatusBadge status={account.accountStatus} /></dd></div>
          <div><dt>Registered</dt><dd>{new Date(account.createdAt).toLocaleString()}</dd></div>
          <div><dt>Status reason</dt><dd>{account.statusReason || "Not provided"}</dd></div>
        </dl>
        <h3>Organization information</h3>
        <dl className="account-details-grid">
          <div><dt>Organization</dt><dd>{account.profile.name || "Not provided"}</dd></div>
          <div><dt>Type</dt><dd>{formatEnumLabel(account.profile.type) || "Not provided"}</dd></div>
          <div><dt>Phone</dt><dd>{account.profile.phone || "Not provided"}</dd></div>
          <div><dt>Address</dt><dd>{account.profile.address || "Not provided"}</dd></div>
          <div><dt>City</dt><dd>{account.profile.city || "Not provided"}</dd></div>
          <div><dt>Country</dt><dd>{account.profile.country || "Not provided"}</dd></div>
        </dl>
      </div>}
    </Modal>
  );
}
