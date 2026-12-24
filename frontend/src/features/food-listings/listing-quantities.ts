import type { FoodListing } from "./listings.types";

export interface ListingQuantities {
  total: number;
  available: number;
  reserved: number;
  collected: number;
  unit: string;
  availablePercent: number;
  reservedPercent: number;
  collectedPercent: number;
}

function roundQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Number(value.toFixed(2)));
}

export function formatQuantity(value: number): string {
  const safe = roundQuantity(value);
  return Number.isInteger(safe) ? String(safe) : safe.toString();
}

export function getListingQuantities(
  listing: Pick<
    FoodListing,
    | "totalQuantity"
    | "availableQuantity"
    | "reservedQuantity"
    | "collectedQuantity"
    | "unit"
  >
): ListingQuantities {
  const total = roundQuantity(listing.totalQuantity);
  const reserved = roundQuantity(listing.reservedQuantity);
  const collected = roundQuantity(listing.collectedQuantity);

  const computedAvailable = roundQuantity(total - reserved - collected);
  const available =
    typeof listing.availableQuantity === "number" &&
    Number.isFinite(listing.availableQuantity)
      ? roundQuantity(Math.min(total, listing.availableQuantity))
      : computedAvailable;

  const toPercent = (qty: number) =>
    total > 0 ? Math.min(100, Math.max(0, (qty / total) * 100)) : 0;

  return {
    total,
    available,
    reserved,
    collected,
    unit: listing.unit,
    availablePercent: toPercent(available),
    reservedPercent: toPercent(reserved),
    collectedPercent: toPercent(collected),
  };
}
