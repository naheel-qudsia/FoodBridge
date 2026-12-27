
import {
  CalendarDays,
  MapPin,
  PackageOpen,
  RefreshCw,
  Search,
  Store,
  Tag,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import StatusBadge from "../../../components/common/StatusBadge";

import {
  closeAdminListingApi,
  listAdminListingsApi,
} from "../api/admin.api";

import type {
  AdminListing,
  AdminListingStatus,
} from "../admin.types";

interface AdminListingsPageProps {
  onNavigate: (path: string) => void;
}

type StatusFilter = "all" | AdminListingStatus;

const FILTER_OPTIONS: {
  value: StatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All listings" },
  { value: "available", label: "Available" },
  { value: "fully_reserved", label: "Fully reserved" },
  { value: "completed", label: "Completed" },
  { value: "closed", label: "Closed" },
  { value: "expired", label: "Expired" },
];

function formatDate(value: string): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatQuantity(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

export default function AdminListingsPage({
  onNavigate,
}: AdminListingsPageProps) {
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [searchQuery, setSearchQuery] = useState("");

  const [listingToClose, setListingToClose] =
    useState<AdminListing | null>(null);

  const [closing, setClosing] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await listAdminListingsApi();
      setListings(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load food listings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchListings() {
      try {
        const result = await listAdminListingsApi();

        if (active) {
          setListings(result);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load food listings."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchListings();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    return {
      total: listings.length,
      available: listings.filter(
        (item) => item.status === "available"
      ).length,
      fullyReserved: listings.filter(
        (item) => item.status === "fully_reserved"
      ).length,
      completed: listings.filter(
        (item) => item.status === "completed"
      ).length,
      closedOrExpired: listings.filter(
        (item) =>
          item.status === "closed" ||
          item.status === "expired"
      ).length,
    };
  }, [listings]);

  const filteredListings = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return listings.filter((listing) => {
      if (
        statusFilter !== "all" &&
        listing.status !== statusFilter
      ) {
        return false;
      }

      if (!search) return true;

      const searchableValues = [
        listing.foodName,
        listing.category,
        listing.description,
        listing.businessName,
        listing.businessContactName,
        listing.businessEmail,
        listing.businessCity,
        listing.pickupAddress,
      ];

      return searchableValues.some((value) =>
        value?.toLowerCase().includes(search)
      );
    });
  }, [listings, searchQuery, statusFilter]);

  async function handleConfirmClose() {
    if (!listingToClose) return;

    setClosing(true);
    setError("");
    setSuccessMessage("");

    try {
      await closeAdminListingApi(listingToClose.id);

      setListings((previous) =>
        previous.map((listing) =>
          listing.id === listingToClose.id
            ? { ...listing, status: "closed" }
            : listing
        )
      );

      setSuccessMessage(
        `"${listingToClose.foodName}" was successfully closed.`
      );

      setListingToClose(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not close this listing."
      );
    } finally {
      setClosing(false);
    }
  }

  function clearFilters() {
    setStatusFilter("all");
    setSearchQuery("");
  }

  return (
    <div className="listings-page admin-listings-page">
      <section className="listings-hero">
        <div>
          <span className="admin-eyebrow">
            FOODBRIDGE ADMINISTRATION
          </span>

          <h2>Food listing monitor</h2>

          <p>
            Monitor food donations published by businesses.
            Review listing details and close inappropriate or
            invalid listings while preserving their history.
          </p>
        </div>

        <div className="listings-hero-actions">
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => void loadListings()}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Refresh</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("/admin")}
          >
            Back to dashboard
          </Button>
        </div>
      </section>

      <section
        className="listings-stats"
        aria-label="Food listing statistics"
      >
        <div className="stat-card">
          <span className="stat-label">Total listings</span>
          <strong className="stat-value">
            {loading ? "—" : stats.total}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Available</span>
          <strong className="stat-value stat-value--green">
            {loading ? "—" : stats.available}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Fully reserved</span>
          <strong className="stat-value stat-value--amber">
            {loading ? "—" : stats.fullyReserved}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value">
            {loading ? "—" : stats.completed}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Closed / expired</span>
          <strong className="stat-value stat-value--muted">
            {loading ? "—" : stats.closedOrExpired}
          </strong>
        </div>
      </section>

      {successMessage && (
        <div className="alert alert--success" role="status">
          {successMessage}
        </div>
      )}

      {error && (
        <ErrorMessage
          title="Could not complete request"
          message={error}
        />
      )}

      <section
        className="listings-toolbar"
        aria-label="Search and filter food listings"
      >
        <div className="listings-search">
          <Search size={16} aria-hidden="true" />

          <input
            type="search"
            placeholder="Search food, business, category, or location..."
            aria-label="Search food listings"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>

        <div
          className="filter-pills"
          role="group"
          aria-label="Filter listings by status"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                className={`filter-pill ${
                  active ? "is-active" : ""
                }`}
                aria-pressed={active}
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading all food listings..." />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={<PackageOpen size={24} />}
          title="No food listings found"
          description="There are currently no food listings registered on FoodBridge."
        />
      ) : filteredListings.length === 0 ? (
        <EmptyState
          icon={<Search size={22} />}
          title="No matching listings"
          description="Try a different search term or listing status."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="listings-grid">
          {filteredListings.map((listing) => {
            const canClose =
              listing.status === "available" ||
              listing.status === "fully_reserved";

            return (
              <article
                key={listing.id}
                className="listing-card admin-listing-card"
              >
                <div>
                  <div className="listing-card-tags">
                    <span className="listing-category-tag">
                      <Tag size={12} aria-hidden="true" />
                      {listing.category}
                    </span>

                    <StatusBadge status={listing.status} />
                  </div>

                  <h3 className="listing-card-title">
                    {listing.foodName}
                  </h3>

                  {listing.description && (
                    <p className="listing-card-description">
                      {listing.description}
                    </p>
                  )}
                </div>

                <div className="admin-listing-business">
                  <div className="admin-listing-business-heading">
                    <Store size={16} aria-hidden="true" />
                    <strong>{listing.businessName}</strong>
                  </div>

                  <p>{listing.businessContactName}</p>
                  <p>{listing.businessEmail}</p>

                  {listing.businessPhone && (
                    <p>{listing.businessPhone}</p>
                  )}
                </div>

                <div className="qty-grid qty-grid--4">
                  <div className="qty-cell">
                    <span className="qty-cell-label">Total</span>
                    <strong className="qty-cell-value">
                      {formatQuantity(listing.totalQuantity)}{" "}
                      {listing.unit}
                    </strong>
                  </div>

                  <div className="qty-cell">
                    <span className="qty-cell-label">Available</span>
                    <strong className="qty-cell-value qty-cell-value--available">
                      {formatQuantity(listing.availableQuantity)}
                    </strong>
                  </div>

                  <div className="qty-cell">
                    <span className="qty-cell-label">Reserved</span>
                    <strong className="qty-cell-value qty-cell-value--reserved">
                      {formatQuantity(listing.reservedQuantity)}
                    </strong>
                  </div>

                  <div className="qty-cell">
                    <span className="qty-cell-label">Collected</span>
                    <strong className="qty-cell-value qty-cell-value--collected">
                      {formatQuantity(listing.collectedQuantity)}
                    </strong>
                  </div>
                </div>

                <dl className="listing-meta-list">
                  <div className="listing-meta-item">
                    <dt className="sr-only">Pickup address</dt>
                    <MapPin size={14} aria-hidden="true" />
                    <dd>{listing.pickupAddress}</dd>
                  </div>

                  <div className="listing-meta-item">
                    <dt className="sr-only">Collection deadline</dt>
                    <CalendarDays size={14} aria-hidden="true" />
                    <dd>
                      Collection deadline:{" "}
                      {formatDate(listing.collectionDeadline)}
                    </dd>
                  </div>

                  {listing.expiryDate && (
                    <div className="listing-meta-item">
                      <dt className="sr-only">Expiry date</dt>
                      <CalendarDays size={14} aria-hidden="true" />
                      <dd>Expiry date: {listing.expiryDate}</dd>
                    </div>
                  )}
                </dl>

                {listing.condition && (
                  <div className="listing-card-condition">
                    <span>Condition:</span> {listing.condition}
                  </div>
                )}

                {canClose && (
                  <div className="listing-card-actions">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setListingToClose(listing)}
                    >
                      <XCircle size={14} aria-hidden="true" />
                      <span>Close listing</span>
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(listingToClose)}
        title="Close this food listing?"
        message={
          listingToClose
            ? `"${listingToClose.foodName}" will be marked as closed and will no longer accept new donation requests. Existing requests and history will be preserved.`
            : ""
        }
        confirmLabel="Close listing"
        variant="danger"
        loading={closing}
        onConfirm={handleConfirmClose}
        onCancel={() => {
          if (!closing) {
            setListingToClose(null);
          }
        }}
      />
    </div>
  );
}
