import type { AccountFilterParams, ManagedAccount } from "./admin.types";

export type AccountSort = "newest" | "oldest" | "name";
export interface AccountFilters extends AccountFilterParams {
  search: string;
  role: NonNullable<AccountFilterParams["role"]>;
  status: NonNullable<AccountFilterParams["status"]>;
  location: string;
  sort: AccountSort;
}

export const defaultAccountFilters = (): AccountFilters => ({
  search: "", role: "all", status: "all", location: "", sort: "newest",
});

function normalize(value: string | undefined) {
  return (value ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function hasAccountFilters(filters: AccountFilters): boolean {
  return Boolean(filters.search.trim() || filters.location.trim() || filters.role !== "all" || filters.status !== "all" || filters.sort !== "newest");
}

export function filterAccounts(accounts: readonly ManagedAccount[], filters: AccountFilters): ManagedAccount[] {
  const words = normalize(filters.search).split(/\s+/).filter(Boolean);
  const location = normalize(filters.location);
  return accounts.filter(account => {
    if (filters.role !== "all" && account.role !== filters.role) return false;
    if (filters.status !== "all" && account.accountStatus !== filters.status) return false;
    const p = account.profile;
    const area = normalize([p.city, p.country, p.address].join(" "));
    if (location && !area.includes(location)) return false;
    const haystack = normalize([account.fullName, account.email, p.name, p.type, p.phone, area].join(" "));
    return words.every(word => haystack.includes(word));
  }).sort((a, b) => {
    if (filters.sort === "name") return a.profile.name.localeCompare(b.profile.name) || a.id - b.id;
    const aTime = Date.parse(a.createdAt), bTime = Date.parse(b.createdAt);
    if (!Number.isFinite(aTime) || !Number.isFinite(bTime)) {
      if (Number.isFinite(aTime)) return -1;
      if (Number.isFinite(bTime)) return 1;
      return b.id - a.id;
    }
    return (filters.sort === "oldest" ? aTime - bTime : bTime - aTime) || b.id - a.id;
  });
}
