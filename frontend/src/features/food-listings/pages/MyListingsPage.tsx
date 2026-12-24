import { CheckCircle2, PackageOpen, Plus, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import Modal from "../../../components/common/Modal";
import { useAuth } from "../../../hooks/useAuth";
import DashboardLayout from "../../../layouts/DashboardLayout";
import {
  closeListingApi,
  createListingApi,
  listMyListingsApi,
  updateListingApi,
} from "../api/listings.api";
import ListingCard from "../components/ListingCard";
import ListingForm from "../components/ListingForm";
import type {
  FoodListing,
  ListingFormPayload,
  ListingStatus,
} from "../listings.types";

interface MyListingsPageProps {
  onNavigate: (path: string) => void;
}

type StatusFilter = "all" | ListingStatus;

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "fully_reserved", label: "Fully reserved" },
  { value: "completed", label: "Completed" },
  { value: "closed", label: "Closed" },
  { value: "expired", label: "Expired" },
];

export default function MyListingsPage({ onNavigate }: MyListingsPageProps) {
  const { currentUser } = useAuth();

  const [listings, setListings] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<FoodListing | null>(null);

  const [closingListing, setClosingListing] = useState<FoodListing | null>(null);
  const [closing, setClosing] = useState(false);

  const loadListings = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const items = await listMyListingsApi();
      setListings(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your food listings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      try {
        const items = await listMyListingsApi();
        if (active) {
          setListings(items);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your food listings."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    let available = 0;
    let fullyReserved = 0;
    let closedOrDone = 0;

    for (const item of listings) {
      if (item.status === "available") available += 1;
      else if (item.status === "fully_reserved") fullyReserved += 1;
      else closedOrDone += 1;
    }

    return {
      total: listings.length,
      available,
      fullyReserved,
      closedOrDone,
    };
  }, [listings]);

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return listings.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }

      if (!query) return true;

      return (
        item.foodName.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.condition.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [listings, searchQuery, statusFilter]);

  function openCreateModal() {
    setSuccessMessage("");
    setEditingListing(null);
    setFormOpen(true);
  }

  function openEditModal(listing: FoodListing) {
    setSuccessMessage("");
    setEditingListing(listing);
    setFormOpen(true);
  }

  function closeFormModal() {
    setFormOpen(false);
    setEditingListing(null);
  }

  async function handleFormSubmit(payload: ListingFormPayload) {
    if (editingListing) {
      const updated = await updateListingApi(editingListing.id, payload);
      setListings((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSuccessMessage(`Updated "${updated.foodName}".`);
    } else {
      const created = await createListingApi(payload);
      setListings((prev) => [created, ...prev]);
      setSuccessMessage(`Published "${created.foodName}" for pickup.`);
    }

    closeFormModal();
  }

  async function handleConfirmClose() {
    if (!closingListing) return;

    setClosing(true);
    setError("");
    setSuccessMessage("");

    try {
      await closeListingApi(closingListing.id);
      setListings((prev) =>
        prev.map((item) =>
          item.id === closingListing.id
            ? { ...item, status: "closed" }
            : item
        )
      );
      setSuccessMessage(`Closed "${closingListing.foodName}".`);
      setClosingListing(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not close this listing."
      );
      setClosingListing(null);
    } finally {
      setClosing(false);
    }
  }

  return (
    <DashboardLayout
      title="My Food Listings"
      activePath="/business/listings"
      onNavigate={onNavigate}
    >
      <div className="listings-page">
        <section className="listings-hero">
          <div>
            <h2>Manage surplus food donations</h2>
            <p>
              Publish available bread, produce, or prepared meals with a clear
              collection window so verified organizations can reserve them.
            </p>
          </div>

          <div className="listings-hero-actions">
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void loadListings()}
            >
              <RefreshCw size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button variant="basil" onClick={openCreateModal}>
              <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
              <span>New listing</span>
            </Button>
          </div>
        </section>

        <section className="listings-stats" aria-label="Listing summary">
          <div className="stat-card">
            <span className="stat-label">Total listings</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Available</span>
            <strong className="stat-value stat-value--green">
              {stats.available}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Fully reserved</span>
            <strong className="stat-value stat-value--amber">
              {stats.fullyReserved}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Closed / completed</span>
            <strong className="stat-value stat-value--muted">
              {stats.closedOrDone}
            </strong>
          </div>
        </section>

        {successMessage && (
          <div className="alert alert--success" role="status">
            <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <ErrorMessage
            title="Could not complete request"
            message={error}
          />
        )}

        <section className="listings-toolbar" aria-label="Filter listings">
          <div className="listings-search">
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by food name, category, or condition…"
              aria-label="Search listings"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div
            className="filter-pills"
            role="tablist"
            aria-label="Filter by listing status"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-pill ${active ? "is-active" : ""}`}
                  onClick={() => setStatusFilter(option.value)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        {loading ? (
          <LoadingSpinner label="Loading your food listings…" />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<PackageOpen size={24} strokeWidth={1.9} />}
            title="No food listings yet"
            description="Create your first surplus food listing to start sharing donations with nearby receiving organizations."
            action={
              <Button variant="basil" onClick={openCreateModal}>
                <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
                <span>Create your first listing</span>
              </Button>
            }
          />
        ) : filteredListings.length === 0 ? (
          <EmptyState
            icon={<Search size={22} strokeWidth={1.9} />}
            title="No matching listings"
            description="Try adjusting your search text or selecting a different status filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="listings-grid">
            {filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onEdit={openEditModal}
                onClose={(item) => {
                  setSuccessMessage("");
                  setClosingListing(item);
                }}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        title={
          editingListing ? "Edit food listing" : "Create surplus food listing"
        }
        description={
          editingListing
            ? "Update quantity, pickup deadline, or collection instructions."
            : "Add details about your surplus food so organizations can request what they need."
        }
        size="lg"
        onClose={closeFormModal}
      >
        <ListingForm
          key={editingListing?.id ?? "new"}
          initialListing={editingListing}
          defaultAddress={currentUser?.profile?.address ?? ""}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(closingListing)}
        title="Close this listing?"
        message={
          closingListing
            ? `"${closingListing.foodName}" will be marked as closed and will no longer accept new donation requests.`
            : ""
        }
        confirmLabel="Close listing"
        variant="danger"
        loading={closing}
        onConfirm={handleConfirmClose}
        onCancel={() => {
          if (!closing) setClosingListing(null);
        }}
      />
    </DashboardLayout>
  );
}
