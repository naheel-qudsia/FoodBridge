import { useEffect, useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { listCategoriesApi } from "../../food-categories/api/categories.api";
import type { FoodCategory } from "../../food-categories/categories.types";
import { listUnitsApi } from "../../measurement-units/api/units.api";
import type { MeasurementUnit } from "../../measurement-units/units.types";
import type { FoodListing, ListingFormPayload } from "../listings.types";
import ListingQuantityBreakdown from "./ListingQuantityBreakdown";

interface ListingFormProps {
  initialListing?: FoodListing | null;
  defaultAddress: string;
  onSubmit: (payload: ListingFormPayload) => Promise<void>;
  onCancel: () => void;
}

// Fallback lists mirror backend/database/seed.sql order so IDs remain valid
// even if /categories or /units is temporarily unavailable.
const FALLBACK_CATEGORIES: FoodCategory[] = [
  { id: 1, name: "Bakery", description: "Bread, pastries and baked goods" },
  { id: 2, name: "Fruits & Vegetables", description: "Fresh produce" },
  { id: 3, name: "Dairy", description: "Milk, cheese, yogurt and eggs" },
  { id: 4, name: "Meat & Poultry", description: "Fresh or cooked meat and poultry" },
  { id: 5, name: "Prepared Meals", description: "Cooked meals and ready-to-eat food" },
  { id: 6, name: "Canned & Packaged", description: "Shelf-stable packaged food" },
  { id: 7, name: "Grains & Pasta", description: "Rice, pasta, flour and cereals" },
  { id: 8, name: "Beverages", description: "Drinks and juices" },
  { id: 9, name: "Other", description: "Anything that does not fit another category" },
];

const FALLBACK_UNITS: MeasurementUnit[] = [
  { id: 1, name: "Kilogram", symbol: "kg" },
  { id: 2, name: "Gram", symbol: "g" },
  { id: 3, name: "Liter", symbol: "L" },
  { id: 4, name: "Milliliter", symbol: "mL" },
  { id: 5, name: "Package", symbol: "pkg" },
  { id: 6, name: "Piece", symbol: "pcs" },
  { id: 7, name: "Box", symbol: "box" },
  { id: 8, name: "Tray", symbol: "tray" },
  { id: 9, name: "Crate", symbol: "crate" },
];

function toLocalInputDateTime(iso?: string): string {
  const target = iso ? new Date(iso) : new Date(Date.now() + 2 * 60 * 60 * 1000);
  if (Number.isNaN(target.getTime())) return "";
  return new Date(target.getTime() - target.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function toDateInputValue(iso?: string): string {
  if (iso) {
    return iso.slice(0, 10);
  }
  const target = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  return new Date(target.getTime() - target.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function getTodayLocalDate(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export default function ListingForm({
  initialListing,
  defaultAddress,
  onSubmit,
  onCancel,
}: ListingFormProps) {
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [units, setUnits] = useState<MeasurementUnit[]>([]);

  const [foodName, setFoodName] = useState(initialListing?.foodName ?? "");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [description, setDescription] = useState(initialListing?.description ?? "");
  const [totalQuantity, setTotalQuantity] = useState(
    String(initialListing?.totalQuantity ?? 10)
  );
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [condition, setCondition] = useState(
    initialListing?.condition ?? "Fresh and packaged"
  );
  const [collectionDeadline, setCollectionDeadline] = useState(() =>
    toLocalInputDateTime(initialListing?.collectionDeadline)
  );
  const [pickupAddress, setPickupAddress] = useState(
    initialListing?.pickupAddress ?? defaultAddress
  );
  const [pickupInstructions, setPickupInstructions] = useState(
    initialListing?.pickupInstructions ?? ""
  );
  const [storageInfo, setStorageInfo] = useState(
    initialListing?.storageInfo ?? "Store in a dry place"
  );
  const [allergenInfo, setAllergenInfo] = useState(
    initialListing?.allergenInfo ?? ""
  );
  const [expiryDate, setExpiryDate] = useState(() =>
    toDateInputValue(initialListing?.expiryDate)
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    listCategoriesApi()
      .then((items) => {
        if (active && items.length > 0) setCategories(items);
      })
      .catch(() => {
        // Fallback categories remain active if reference API is unavailable.
      });

    listUnitsApi()
      .then((items) => {
        if (active && items.length > 0) setUnits(items);
      })
      .catch(() => {
        // Fallback units remain active if reference API is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  const availableCategories =
    categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  const availableUnits = units.length > 0 ? units : FALLBACK_UNITS;

  const effectiveCategoryId =
    selectedCategoryId ??
    (initialListing
      ? availableCategories.find(
          (item) =>
            item.name.toLowerCase() === initialListing.category.toLowerCase()
        )?.id
      : undefined) ??
    availableCategories[0]?.id ??
    1;

  const effectiveUnitId =
    selectedUnitId ??
    (initialListing
      ? availableUnits.find(
          (item) =>
            item.symbol.toLowerCase() === initialListing.unit.toLowerCase() ||
            item.name.toLowerCase() === initialListing.unit.toLowerCase()
        )?.id
      : undefined) ??
    availableUnits.find((item) => item.symbol === "pkg")?.id ??
    availableUnits[0]?.id ??
    1;

  const lockedQuantity =
    (initialListing?.reservedQuantity ?? 0) +
    (initialListing?.collectedQuantity ?? 0);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedName = foodName.trim();
    const trimmedCondition = condition.trim();
    const trimmedAddress = pickupAddress.trim();
    const qty = Number(totalQuantity);

    if (trimmedName.length < 2) {
      setError("Food name must be at least 2 characters.");
      return;
    }

    if (trimmedCondition.length < 2) {
      setError("Food condition must be at least 2 characters.");
      return;
    }

    if (trimmedAddress.length < 3) {
      setError("Pickup address must be at least 3 characters.");
      return;
    }

    if (!collectionDeadline) {
      setError("Please select a collection deadline.");
      return;
    }

    const deadlineDate = new Date(collectionDeadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      setError("Please enter a valid collection deadline.");
      return;
    }

    if (!initialListing && deadlineDate.getTime() <= Date.now()) {
      setError("Collection deadline must be in the future.");
      return;
    }

    if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty < 1) {
      setError("Total quantity must be a whole number of at least 1.");
      return;
    }

    if (qty < lockedQuantity) {
      setError(
        `Total quantity cannot be lower than already reserved/collected stock (${lockedQuantity}).`
      );
      return;
    }

    if (!effectiveCategoryId || effectiveCategoryId < 1) {
      setError("Please select a valid food category.");
      return;
    }

    if (!effectiveUnitId || effectiveUnitId < 1) {
      setError("Please select a valid measurement unit.");
      return;
    }

    if (expiryDate && !initialListing && expiryDate < getTodayLocalDate()) {
      setError("Use-by / expiry date cannot be in the past.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        foodName: trimmedName,
        categoryId: effectiveCategoryId,
        description:
          description.trim() ||
          `${trimmedCondition} surplus prepared for pickup.`,
        totalQuantity: qty,
        unitId: effectiveUnitId,
        condition: trimmedCondition,
        collectionDeadline: deadlineDate.toISOString(),
        pickupAddress: trimmedAddress,
        pickupInstructions:
          pickupInstructions.trim() || "Ring side delivery bell on arrival.",
        storageInfo: storageInfo.trim() || "Store safely until collection.",
        allergenInfo: allergenInfo.trim() || "Check packaging on arrival",
        expiryDate,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save food listing."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit} noValidate>
      {error && <ErrorMessage message={error} />}

      <div className="form-grid-2">
        <Input
          label="Food name"
          name="foodName"
          required
          placeholder="e.g. Bread packages"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
        />

        <div className="field">
          <label className="field-label" htmlFor="listing-category">
            Category
            <span className="field-required" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id="listing-category"
            className="field-control"
            value={effectiveCategoryId}
            onChange={(e) => setSelectedCategoryId(Number(e.target.value))}
            required
          >
            {availableCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Input
        label="Description"
        name="description"
        multiline
        placeholder="Describe pack contents, freshness, or dietary notes."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {initialListing && (
        <ListingQuantityBreakdown
          variant="compact"
          listing={{
            totalQuantity:
              Number.isFinite(Number(totalQuantity)) && Number(totalQuantity) >= 0
                ? Number(totalQuantity)
                : initialListing.totalQuantity,
            reservedQuantity: initialListing.reservedQuantity,
            collectedQuantity: initialListing.collectedQuantity,
            unit:
              availableUnits.find((item) => item.id === effectiveUnitId)?.symbol ??
              initialListing.unit,
          }}
        />
      )}

      <div className="form-grid-2">
        <Input
          label="Total quantity"
          name="totalQuantity"
          type="number"
          min={Math.max(1, lockedQuantity)}
          step={1}
          required
          hint={
            lockedQuantity > 0
              ? `Minimum ${lockedQuantity} (${initialListing?.reservedQuantity ?? 0} reserved, ${initialListing?.collectedQuantity ?? 0} collected).`
              : undefined
          }
          value={totalQuantity}
          onChange={(e) => setTotalQuantity(e.target.value)}
        />

        <div className="field">
          <label className="field-label" htmlFor="listing-unit">
            Measurement unit
            <span className="field-required" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id="listing-unit"
            className="field-control"
            value={effectiveUnitId}
            onChange={(e) => setSelectedUnitId(Number(e.target.value))}
            required
          >
            {availableUnits.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid-2">
        <Input
          label="Food condition"
          name="condition"
          required
          placeholder="Fresh and packaged"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        />
        <Input
          label="Collection deadline"
          name="collectionDeadline"
          type="datetime-local"
          required
          value={collectionDeadline}
          onChange={(e) => setCollectionDeadline(e.target.value)}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Pickup address"
          name="pickupAddress"
          required
          placeholder="Street and building"
          value={pickupAddress}
          onChange={(e) => setPickupAddress(e.target.value)}
        />
        <Input
          label="Use-by / expiry date"
          name="expiryDate"
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
        />
      </div>

      <Input
        label="Pickup instructions"
        name="pickupInstructions"
        placeholder="e.g. Side door entrance near Main Street"
        value={pickupInstructions}
        onChange={(e) => setPickupInstructions(e.target.value)}
      />

      <div className="form-grid-2">
        <Input
          label="Storage info"
          name="storageInfo"
          placeholder="Store in a dry place"
          value={storageInfo}
          onChange={(e) => setStorageInfo(e.target.value)}
        />
        <Input
          label="Allergen info"
          name="allergenInfo"
          placeholder="e.g. Contains wheat"
          value={allergenInfo}
          onChange={(e) => setAllergenInfo(e.target.value)}
        />
      </div>

      <div className="modal-footer">
        <Button variant="outline" disabled={submitting} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="basil" loading={submitting}>
          {initialListing ? "Save listing changes" : "Publish surplus listing"}
        </Button>
      </div>
    </form>
  );
}
