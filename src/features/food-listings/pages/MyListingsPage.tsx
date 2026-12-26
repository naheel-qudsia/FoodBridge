import { useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import EmptyState from "../../../components/common/EmptyState";
import Modal from "../../../components/common/Modal";
import { useAuth } from "../../../hooks/useAuth";
import { listRequestsApi } from "../../donation-requests/api/requests.api";
import type { DonationRequest } from "../../donation-requests/requests.types";
import { listPickupsApi } from "../../pickup-schedules/api/pickups.api";
import type { PickupSchedule } from "../../pickup-schedules/pickups.types";
import {
  closeListingApi,
  createListingApi,
  listListingsApi,
  updateListingApi,
} from "../api/listings.api";
import ListingCard from "../components/ListingCard";
import ListingDetails from "../components/ListingDetails";
import ListingForm from "../components/ListingForm";
import type { FoodListing, ListingFormPayload } from "../listings.types";

import ListingFilters from "../components/ListingFilters";
import ListingLoadState from "../components/ListingLoadState";
import { applyListingFilters, defaultFilters } from "../listing-filters";

interface MyListingsPageProps {
  onNavigate: (path: string) => void;
}

export default function MyListingsPage({ onNavigate }: MyListingsPageProps) {
  const { currentUser, storeVersion } = useAuth();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [pickups, setPickups] = useState<PickupSchedule[]>([]);
  const [filters,setFilters] = useState(() => defaultFilters(true));
  const [reload,setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<FoodListing | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now);
  const detailListing = listings.find(item => item.id === detailId);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 15000); return () => window.clearInterval(timer); }, []);
  const [closingListing, setClosingListing] = useState<FoodListing | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([listListingsApi(), listRequestsApi(), listPickupsApi()])
      .then(([allListings, allReqs, allPickups]) => {
        if (!active || !currentUser) return;
        setListings(allListings.filter((l) => l.businessId === currentUser.id));
        setRequests(allReqs.filter((r) => r.businessId === currentUser.id));
        setPickups(allPickups.filter((p) => p.businessName === currentUser.profile.name));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load your listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, storeVersion, reload]);

  const metrics = useMemo(() => {
    const availableUnits = listings
      .filter((l) => l.status === "available")
      .reduce((sum, l) => sum + Math.max(0, l.totalQuantity - l.reservedQuantity - l.collectedQuantity), 0);
    const pendingReqs = requests.filter((r) => r.status === "pending").length;
    const activePickups = pickups.filter((p) => p.status !== "completed" && p.status !== "not_collected").length;
    const completedHandovers = requests.filter((r) => r.status === "collected").length;
    return { availableUnits, pendingReqs, activePickups, completedHandovers };
  }, [listings, requests, pickups]);

  const filtered = useMemo(()=>applyListingFilters(listings,filters,now),[listings,filters,now]);
  function refresh() { setReload(value=>value+1); }
  if (!currentUser) return null;

  async function handleSaveListing(payload: ListingFormPayload) {
    if (!currentUser) return;
    if (editingListing) {
      await updateListingApi(editingListing.id, payload);
      setNotice(`Updated listing "${payload.foodName}".`);
    } else {
      await createListingApi(currentUser, payload);
      setNotice(`Published new surplus listing "${payload.foodName}".`);
    }
    setFormOpen(false);
    setEditingListing(null);
    refresh();
  }

  async function confirmClose() {
    if (!closingListing) return;
    await closeListingApi(closingListing.id);
    setNotice(`Closed listing "${closingListing.foodName}".`);
    setClosingListing(null);
    refresh();
  }

  return (
    <>
      <div className="dash-banner">
        <img
          src="/images/dashboard-banner.jpg"
          alt="Fresh surplus bread and produce boxed for local evening pickup"
          className="dash-banner-img"
        />
        <div className="dash-banner-scrim">
          <div>
            <h2>{currentUser.profile.name}</h2>
            <p style={{ marginTop: 4, fontSize: "var(--text-sm)", color: "var(--color-basil-muted)" }}>
              Publish end-of-day surplus food, track reserved quantities, and confirm handovers.
            </p>
          </div>
          <Button
            variant="basil"
            onClick={() => {
              setEditingListing(null);
              setFormOpen(true);
            }}
          >
            Create food listing
          </Button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-card-label">Available units</span>
          <span className="stat-card-value tabular-nums">{metrics.availableUnits}</span>
          <span className="stat-card-note">Open for NGO requests</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Pending requests</span>
          <span className="stat-card-value tabular-nums">{metrics.pendingReqs}</span>
          <span className="stat-card-note">Waiting for your approval</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Scheduled pickups</span>
          <span className="stat-card-value tabular-nums">{metrics.activePickups}</span>
          <span className="stat-card-note">Pickup windows tonight</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Completed handovers</span>
          <span className="stat-card-value tabular-nums">{metrics.completedHandovers}</span>
          <span className="stat-card-note">Confirmed by both sides</span>
        </div>
      </div>

      {notice && (
        <div className="alert alert--success" role="status">
          <span>{notice}</span><Button variant="quiet" onClick={()=>setNotice("")} aria-label="Dismiss success message">Dismiss</Button>
        </div>
      )}


      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>My food listings</h2>
            <p>Each listing displays available, reserved, and collected quantities in real time.</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="outline" size="sm" onClick={() => onNavigate("/requests")}>
              Incoming requests ({metrics.pendingReqs})
            </Button>
            <Button
              variant="basil"
              size="sm"
              onClick={() => {
                setEditingListing(null);
                setFormOpen(true);
              }}
            >
              Add listing
            </Button>
          </div>
        </div>

        <ListingFilters owner filters={filters} onChange={setFilters} categories={[...new Set([...listings.map(item=>item.category), ...(filters.category==='all'?[]:[filters.category])])].sort()} onRefresh={refresh} loading={loading}/>
        <div className="listing-results-region" aria-busy={loading}>
        {!loading && !error && <div className="donation-results"><span role="status">{filtered.length} matching listings</span></div>}
        {loading || error ? (
          <ListingLoadState loading={loading} error={error} onRetry={refresh}/>
        ) : listings.length === 0 ? (
          <EmptyState
            title="No food listings published yet"
            description="Post surplus bread, prepared meals, dairy, or produce so verified local organizations can request pickup."
            actionLabel="Create your first listing"
            onAction={() => {
              setEditingListing(null);
              setFormOpen(true);
            }}
          />
        ) : filtered.length === 0 ? (
          <EmptyState title="No matching listings" description="Change your search or reset the filters." actionLabel="Reset filters" onAction={()=>setFilters(defaultFilters(true))}/>
        ) : (
          <div className="listing-grid">
            {filtered.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                mode="owner"
                now={now}
                onSelect={l => setDetailId(l.id)}
                onEdit={(l) => {
                  setEditingListing(l);
                  setFormOpen(true);
                }}
                onCloseListing={(l) => setClosingListing(l)}
              />
            ))}
          </div>
        )}
        </div>
      </section>

      <Modal open={!!detailListing} wide title={detailListing?.foodName ?? 'Listing details'} description="Review your listing and its quantity breakdown." onClose={() => setDetailId(null)}>
        {detailListing && <ListingDetails listing={detailListing} now={now}/>}
      </Modal>

      <Modal
        open={formOpen}
        wide
        title={editingListing ? `Edit ${editingListing.foodName}` : "Create food listing"}
        description="Specify food safety details, exact unit count, and collection deadline."
        onClose={() => {
          setFormOpen(false);
          setEditingListing(null);
        }}
      >
        <ListingForm
          initialListing={editingListing}
          defaultAddress={currentUser.profile.address}
          onSubmit={handleSaveListing}
          onCancel={() => {
            setFormOpen(false);
            setEditingListing(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={closingListing !== null}
        title="Close this food listing?"
        description={
          closingListing
            ? `Closing "${closingListing.foodName}" prevents new donation requests.`
            : undefined
        }
        confirmLabel="Close listing"
        destructive
        onConfirm={confirmClose}
        onCancel={() => setClosingListing(null)}
      />
    </>
  );
}
