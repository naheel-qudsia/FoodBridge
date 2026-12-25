
import {
  RefreshCw,
  Search,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import Modal from "../../../components/common/Modal";

import DashboardLayout from "../../../layouts/DashboardLayout";

import {
  listListingsApi,
} from "../api/listings.api";

import ListingCard from "../components/ListingCard";

import type {
  FoodListing,
} from "../listings.types";

import {
  createDonationRequestApi,
} from "../../donation-requests/api/requests.api";

import DonationRequestForm from "../../donation-requests/components/DonationRequestForm";

import type {
  CreateDonationRequestPayload,
} from "../../donation-requests/requests.types";


interface BrowseListingsPageProps {
  onNavigate: (path: string) => void;
}

// Frontend safety check. The backend also applies these rules.
function isEligibleListing(listing: FoodListing): boolean {
  if (listing.status !== "available") {
    return false;
  }

  const availableQuantity =
    typeof listing.availableQuantity === "number"
      ? listing.availableQuantity
      : listing.totalQuantity -
        listing.reservedQuantity -
        listing.collectedQuantity;

  if (availableQuantity <= 0) {
    return false;
  }

  const deadline = new Date(listing.collectionDeadline);

  if (
    Number.isNaN(deadline.getTime()) ||
    deadline.getTime() <= Date.now()
  ) {
    return false;
  }

  if (listing.expiryDate) {
    const today = new Date().toISOString().slice(0, 10);

    if (listing.expiryDate.slice(0, 10) < today) {
      return false;
    }
  }

  return true;
}

export default function BrowseListingsPage({
  onNavigate,
}: BrowseListingsPageProps) {
  const [listings, setListings] = useState<FoodListing[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [selectedListing, setSelectedListing] =
    useState<FoodListing | null>(null);

  const [requestedListingIds, setRequestedListingIds] =
    useState<Set<number>>(new Set());

  // Load available donations from the backend.
  const loadListings = useCallback(async () => {
    setError("");
    setLoading(true);

    try {
      const items = await listListingsApi();

      // Apply a frontend eligibility check as an additional safeguard.
      setListings(items.filter(isEligibleListing));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load available food donations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  // Build category options from the actual returned listings.
  const categories = useMemo(() => {
    return Array.from(
      new Set(listings.map((listing) => listing.category))
    ).sort((a, b) => a.localeCompare(b));
  }, [listings]);

  // Search by food name, category, business, or description.
  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return listings.filter((listing) => {
      if (
        categoryFilter !== "all" &&
        listing.category !== categoryFilter
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        listing.foodName.toLowerCase().includes(query) ||
        listing.category.toLowerCase().includes(query) ||
        listing.businessName.toLowerCase().includes(query) ||
        listing.description.toLowerCase().includes(query)
      );
    });
  }, [listings, searchQuery, categoryFilter]);

  // Open the donation request form.
  function openRequestForm(listing: FoodListing) {
    setError("");
    setSuccessMessage("");
    setSelectedListing(listing);
  }

  // Close the donation request modal.
  function closeRequestForm() {
    setSelectedListing(null);
  }

  // Submit a request for the selected donation.
  async function handleRequestSubmit(
    payload: CreateDonationRequestPayload
  ) {
    await createDonationRequestApi(payload);

    // Remember the submitted listing in the current page session.
    // Pending requests do not deduct or reserve food quantity.
    setRequestedListingIds((previous) => {
      const updated = new Set(previous);
      updated.add(payload.listingId);
      return updated;
    });

    const requestedFood = selectedListing?.foodName ?? "food donation";

    setSelectedListing(null);

    setSuccessMessage(
      `Your request for "${requestedFood}" was submitted successfully and is pending business review.`
    );
  }

  function clearFilters() {
    setSearchQuery("");
    setCategoryFilter("all");
  }

  return (
    <DashboardLayout
      title="Browse Food Listings"
      activePath="/organization/browse"
      onNavigate={onNavigate}
    >
      <div className="listings-page browse-listings-page">
        <section className="listings-hero">
          <div>
            <h2>Discover available food donations</h2>
            <p>
              Explore surplus food shared by businesses and request
              the quantities your organization needs.
            </p>
          </div>

          <div className="listings-hero-actions">
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void loadListings()}
            >
              <RefreshCw
                size={14}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>
          </div>
        </section>

        {successMessage && (
          <div
            className="alert alert--success browse-success-message"
            role="status"
          >
            {successMessage}
            <Button
              variant="quiet"
              size="sm"
              onClick={() => onNavigate("/organization/requests")}
            >
              View my requests
            </Button>
          </div>
        )}

        {error && (
          <ErrorMessage
            title="Could not load donations"
            message={error}
          />
        )}

        <section
          className="browse-filter-bar"
          aria-label="Search and filter food donations"
        >
          <div className="listings-search">
            <Search
              size={16}
              strokeWidth={2}
              aria-hidden="true"
            />

            <input
              type="search"
              placeholder="Search food, category, business, or description…"
              aria-label="Search food donations"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />
          </div>

          <label className="browse-category-filter">
            <span>Food category</span>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="all">All categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </section>

        <div className="browse-results-heading">
          <div>
            <h3>Available donations</h3>
            <p>
              {loading
                ? "Loading donations…"
                : `${filteredListings.length} donation${
                    filteredListings.length === 1 ? "" : "s"
                  } found`}
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading available food donations…" />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<Search size={24} strokeWidth={1.9} />}
            title="No available donations right now"
            description="There are currently no eligible food donations to display. Please check again later."
            action={
              <Button
                variant="outline"
                onClick={() => void loadListings()}
              >
                Refresh donations
              </Button>
            }
          />
        ) : filteredListings.length === 0 ? (
          <EmptyState
            icon={<Search size={24} strokeWidth={1.9} />}
            title="No matching donations"
            description="Try another food name or choose a different category."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="listings-grid browse-listings-grid">
            {filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                showBusinessName
                onRequest={openRequestForm}
                requestSubmitted={requestedListingIds.has(listing.id)}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selectedListing)}
        title="Request food donation"
        description={
          selectedListing
            ? `Submit a donation request for ${selectedListing.foodName}.`
            : undefined
        }
        size="lg"
        onClose={closeRequestForm}
      >
        {selectedListing && (
          <DonationRequestForm
            key={selectedListing.id}
            listing={selectedListing}
            onSubmit={handleRequestSubmit}
            onCancel={closeRequestForm}
          />
        )}
      </Modal>
    </DashboardLayout>
  );
}
