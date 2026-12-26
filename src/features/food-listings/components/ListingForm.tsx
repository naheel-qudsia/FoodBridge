import { useEffect, useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { listCategoriesApi } from "../../food-categories/api/categories.api";
import type { FoodCategory, FoodCategoryName } from "../../food-categories/categories.types";
import { listUnitsApi } from "../../measurement-units/api/units.api";
import type { MeasurementUnit } from "../../measurement-units/units.types";
import type { FoodListing, ListingFormPayload } from "../listings.types";

interface ListingFormProps {
  initialListing?: FoodListing | null;
  defaultAddress: string;
  onSubmit: (payload: ListingFormPayload) => Promise<void>;
  onCancel: () => void;
}

function toLocalInputDateTime(iso?: string): string {
  if (!iso) {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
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
  const [category, setCategory] = useState<FoodCategoryName>(
    initialListing?.category ?? "Bakery"
  );
  const [description, setDescription] = useState(initialListing?.description ?? "");
  const [totalQuantity, setTotalQuantity] = useState(
    String(initialListing?.totalQuantity ?? 30)
  );
  const [unit, setUnit] = useState(initialListing?.unit ?? "packages");
  const [condition, setCondition] = useState(
    initialListing?.condition ?? "Fresh and packaged"
  );
  const [collectionDeadline, setCollectionDeadline] = useState(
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
    initialListing?.allergenInfo ?? "Contains wheat"
  );
  const [expiryDate, setExpiryDate] = useState(
    initialListing?.expiryDate ?? new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    listCategoriesApi().then(setCategories).catch(() => {});
    listUnitsApi().then(setUnits).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const qty = Number(totalQuantity);
    if (!foodName.trim() || !condition.trim() || !pickupAddress.trim() || !collectionDeadline) {
      setError("Complete food name, condition, collection deadline, and pickup address.");
      return;
    }
    if (!Number.isFinite(qty) || qty < 1) {
      setError("Quantity must be at least 1.");
      return;
    }
    const minReserved =
      (initialListing?.reservedQuantity ?? 0) + (initialListing?.collectedQuantity ?? 0);
    if (qty < minReserved) {
      setError(`Quantity cannot be lower than already reserved/collected stock (${minReserved}).`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        foodName: foodName.trim(),
        category,
        description: description.trim() || `${condition.trim()} surplus prepared for evening pickup.`,
        totalQuantity: Math.floor(qty),
        unit,
        condition: condition.trim(),
        collectionDeadline: new Date(collectionDeadline).toISOString(),
        pickupAddress: pickupAddress.trim(),
        pickupInstructions: pickupInstructions.trim() || "Ring side delivery bell on arrival.",
        storageInfo: storageInfo.trim() || "Store safely until collection.",
        allergenInfo: allergenInfo.trim() || "Check packaging on arrival",
        expiryDate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save food listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }} noValidate>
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
          </label>
          <select
            id="listing-category"
            className="field-control"
            value={category}
            onChange={(e) => setCategory(e.target.value as FoodCategoryName)}
          >
            {(categories.length > 0
              ? categories.map((c) => c.name)
              : ["Bakery", "Prepared meals", "Produce", "Dairy", "Packaged goods"]
            ).map((name) => (
              <option key={name} value={name}>
                {name}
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

      <div className="form-grid-2">
        <Input
          label="Total quantity"
          name="totalQuantity"
          type="number"
          min={1}
          required
          value={totalQuantity}
          onChange={(e) => setTotalQuantity(e.target.value)}
        />

        <div className="field">
          <label className="field-label" htmlFor="listing-unit">
            Measurement unit
          </label>
          <select
            id="listing-unit"
            className="field-control"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            {(units.length > 0
              ? units.map((u) => u.symbol)
              : ["packages", "portions", "crates", "cartons", "kg"]
            ).map((sym) => (
              <option key={sym} value={sym}>
                {sym}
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
          placeholder="Contains wheat"
          value={allergenInfo}
          onChange={(e) => setAllergenInfo(e.target.value)}
        />
      </div>

      <div className="modal-footer">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="basil" loading={submitting}>
          {initialListing ? "Save listing changes" : "Publish surplus listing"}
        </Button>
      </div>
    </form>
  );
}
