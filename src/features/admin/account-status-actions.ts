import type { ManagedAccount } from "./admin.types";

export type AccountAction = "approve" | "deactivate" | "reactivate";
export const MAX_STATUS_REASON = 500;

export const actionCopy = {
  approve: {
    label: "Approve", nextStatus: "active",
    description: "Approving a pending account grants active platform access according to its assigned role. Confirm that the organization has been verified before proceeding.",
    placeholder: "e.g. Organization credentials verified",
  },
  deactivate: {
    label: "Deactivate", nextStatus: "deactivated",
    description: "This blocks protected API access while the account is deactivated, including requests using existing access tokens. Existing listings, donation requests and pickup records are not automatically cancelled or deleted. Review outstanding obligations separately.",
    placeholder: "e.g. Temporary closure or verification issue",
  },
  reactivate: {
    label: "Reactivate", nextStatus: "active",
    description: "This restores active platform access according to the account’s assigned role. Existing records are retained. Previously issued, unexpired tokens may become usable again; permanent session revocation is not implemented.",
    placeholder: "e.g. Verification issue resolved",
  },
} as const;

export function allowedAccountActions(account: Pick<ManagedAccount, "role" | "accountStatus">): AccountAction[] {
  if (account.role === "admin") return [];
  switch (account.accountStatus) {
    case "pending": return ["approve", "deactivate"];
    case "active": return ["deactivate"];
    case "deactivated": return ["reactivate"];
    default: return [];
  }
}

export function validateStatusReason(reason: string): string | undefined {
  const value = reason.trim();
  if (value.length > MAX_STATUS_REASON) throw new Error("Reason must be at most 500 characters.");
  return value || undefined;
}

export function assertAllowedAction(account: Pick<ManagedAccount, "role" | "accountStatus"> | undefined, action: AccountAction) {
  if (!account || !allowedAccountActions(account).includes(action)) {
    throw new Error("This action is no longer available. Cancel and refresh the accounts list.");
  }
}
