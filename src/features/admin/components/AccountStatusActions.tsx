import { useRef, useState } from "react";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import Input from "../../../components/common/Input";
import StatusBadge from "../../../components/common/StatusBadge";
import type { ManagedAccount } from "../admin.types";
import { actionCopy, allowedAccountActions, assertAllowedAction, validateStatusReason, MAX_STATUS_REASON, type AccountAction } from "../account-status-actions";

interface AccountStatusActionsProps {
  account: ManagedAccount;
  onStatusChange: (accountId: number, action: AccountAction, reason?: string) => Promise<void>;
}

export default function AccountStatusActions({ account, onStatusChange }: AccountStatusActionsProps) {
  const inFlight = useRef(false);
  const [action, setAction] = useState<AccountAction | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const actions = allowedAccountActions(account);
  const copy = action ? actionCopy[action] : null;
  const stale = action !== null && !actions.includes(action);
  const reasonInvalid = reason.trim().length > MAX_STATUS_REASON;

  function openAction(next: AccountAction) {
    if (inFlight.current) return;
    setReason(""); setActionError(""); setAction(next);
  }
  function closeAction() {
    if (inFlight.current) return;
    setAction(null); setReason(""); setActionError("");
  }
  async function handleConfirm() {
    if (!action || inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true); setActionError("");
    try {
      assertAllowedAction(account, action);
      await onStatusChange(account.id, action, validateStatusReason(reason));
      setAction(null); setReason("");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update account status.");
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  if (account.role === "admin") return <span className="account-protected">Protected administrator</span>;
  return (
    <div className="table-actions">
      {actions.map(next => <Button key={next} variant={next === "deactivate" ? "danger" : "basil"} size="sm" disabled={submitting} aria-label={`${actionCopy[next].label} ${account.profile.name || account.fullName}`} onClick={() => openAction(next)}>{actionCopy[next].label}</Button>)}
      <ConfirmDialog open={action !== null} title={`${copy?.label ?? "Confirm"} account?`} description={copy?.description} confirmLabel={`${copy?.label ?? "Confirm"} account`} destructive={action === "deactivate"} busy={submitting} confirmDisabled={stale || reasonInvalid} onConfirm={handleConfirm} onCancel={closeAction}>
        <div className="account-action-context">
          <strong>{account.profile.name || account.fullName}</strong>
          <span>{account.email} · Account #{account.id}</span>
          <div className="account-action-transition"><StatusBadge status={account.accountStatus} /><span aria-label="changes to">→</span>{copy && <StatusBadge status={copy.nextStatus} />}</div>
        </div>
        {stale && <p className="alert" role="alert">This action is no longer available. Cancel and refresh the accounts list.</p>}
        {actionError && <p className="alert" role="alert">{actionError} If the result is uncertain, cancel and refresh before retrying.</p>}
        <Input multiline rows={3} label="Optional status reason" name="accountStatusReason" placeholder={copy?.placeholder} maxLength={MAX_STATUS_REASON} disabled={submitting} value={reason} hint={`${reason.length}/${MAX_STATUS_REASON} characters. Replaces the current status reason; not a permanent audit log.`} error={reasonInvalid ? "Reason must be at most 500 characters." : undefined} onChange={e => setReason(e.target.value)} />
      </ConfirmDialog>
    </div>
  );
}
