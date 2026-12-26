import { useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import Modal from "../../../components/common/Modal";
import ListingDetails from "../components/ListingDetails";
import { useAuth } from "../../../hooks/useAuth";
import { createRequestApi } from "../../donation-requests/api/requests.api";
import DonationRequestForm from "../../donation-requests/components/DonationRequestForm";
import { listCategoriesApi } from "../../food-categories/api/categories.api";
import type { FoodCategory } from "../../food-categories/categories.types";
import { listListingsApi } from "../api/listings.api";
import BrowseDonationCard from "../components/BrowseDonationCard";
import { canRequest, remainingQuantity } from "../browse.utils";
import { ArrowRight, Package, Clock, Store } from "lucide-react";
import type { FoodListing } from "../listings.types";

import ListingFilters from "../components/ListingFilters";
import ListingLoadState from "../components/ListingLoadState";
import { applyListingFilters, defaultFilters, activeFilters } from "../listing-filters";

interface BrowseListingsPageProps {
  onNavigate: (path: string) => void;
}

export default function BrowseListingsPage({ onNavigate }: BrowseListingsPageProps) {
  const { currentUser, storeVersion } = useAuth();
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [filters, setFilters] = useState(() => defaultFilters(false));
  const [now, setNow] = useState(Date.now);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedListing = listings.find(item => item.id === selectedId) ?? null;
  const pageSize = 6;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([listListingsApi(), listCategoriesApi()])
      .then(([listData, catData]) => {
        if (!active) return;
        setListings([...listData]);
        setCategories([...catData]);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [storeVersion, reload]);

  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 15000); return () => window.clearInterval(timer); }, []);

  const filtered = useMemo(() => applyListingFilters(listings, filters, now), [listings, filters, now]);
  const available = listings.filter(item => canRequest(item, now));
  const urgent = available.filter(item => Date.parse(item.collectionDeadline) - now <= 10800000);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visiblePage = Math.min(page, totalPages);
  const paged = filtered.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);
  function resetFilters() { setFilters(defaultFilters(false)); setPage(1); }
  function refresh() { setReload(value => value + 1); }

  async function handleRequestSubmit(qty: number) {
    if (!currentUser || currentUser.role !== "receiving_organization" || currentUser.accountStatus !== "active" || !selectedListing) throw new Error("An active receiving organization is required.");
    const latest = (await listListingsApi()).find(item => item.id === selectedListing.id);
    if (!latest || !canRequest(latest, Date.now()) || !Number.isInteger(qty) || qty < 1 || qty > remainingQuantity(latest)) {
      setReload(value => value + 1);
      throw new Error("This donation is no longer available in the requested quantity.");
    }
    await createRequestApi(currentUser, {
      listingId: selectedListing.id,
      requestedQuantity: qty,
    });
    setNotice(
      `Requested ${qty} ${selectedListing.unit} of ${selectedListing.foodName} from ${selectedListing.businessName}.`
    );
    setSelectedId(null);
    setReload(value => value + 1);
  }

  const selectedAvail = selectedListing ? remainingQuantity(selectedListing) : 0;

  return (
    <section className="browse-donations" aria-label="Browse donations">
      <div className="donation-hero">
        <div><span className="donation-eyebrow">FOODBRIDGE / RECEIVING ORGANIZATIONS</span><h2>Good food.<br/>Ready to share.</h2><p>Discover surplus food from businesses, check collection requirements and request what your community needs.</p><Button variant="pear" onClick={() => onNavigate("/requests")}>My requests <ArrowRight size={17} aria-hidden="true"/></Button></div>
      </div>
      {!loading && !error && <div className="donation-stats">
        {[{Icon:Package,label:"Available donations",value:available.length},{Icon:Clock,label:"Collect within 3 hours",value:urgent.length},{Icon:Store,label:"Donating businesses",value:new Set(available.map(item => item.businessId)).size}].map(({Icon,label,value}) => <div key={label}><Icon size={22} aria-hidden="true"/><strong>{value}</strong><span>{label}</span></div>)}
      </div>}
      {notice && <div className="alert alert--success" role="status"><span>{notice} Awaiting business approval.</span><Button variant="quiet" onClick={() => onNavigate("/requests")}>My requests</Button><Button variant="quiet" onClick={()=>setNotice("")} aria-label="Dismiss success message">Dismiss</Button></div>}
      <ListingFilters filters={filters} onChange={value=>{setFilters(value);setPage(1);}} categories={[...new Set([...categories.map(c=>c.name), ...listings.map(item=>item.category), ...(filters.category==='all'?[]:[filters.category])])].sort()} onRefresh={refresh} loading={loading}/>
      <div aria-busy={loading} className="listing-results-region">
      {loading || error ? <ListingLoadState loading={loading} error={error} onRetry={refresh}/> : <>
        <div className="donation-results"><h3>Donation listings</h3><span role="status">{filtered.length} matching donations</span></div>
        {paged.length === 0 ? <EmptyState title={listings.length===0?"No donations published yet":activeFilters(filters,false).length?"No matching donations":"No donations available right now"} description={listings.length===0?"New donations will appear here when businesses publish them.":activeFilters(filters,false).length?"Try a different search or remove filters.":"Check again later or explore all listing statuses."} actionLabel={activeFilters(filters,false).length?"Reset filters":"Refresh donations"} onAction={activeFilters(filters,false).length?resetFilters:refresh}/> : <>
          <div className="donation-grid">{paged.map(item => <BrowseDonationCard key={item.id} listing={item} now={now} onSelect={setSelectedId}/>)}</div>
          <nav className="pagination" aria-label="Donation results pages"><span>Showing {(visiblePage - 1) * pageSize + 1}–{Math.min(visiblePage * pageSize, filtered.length)} of {filtered.length}</span><div className="pagination-controls"><Button variant="outline" disabled={visiblePage === 1} onClick={() => setPage(visiblePage - 1)}>Previous</Button><span>Page {visiblePage} of {totalPages}</span><Button variant="outline" disabled={visiblePage === totalPages} onClick={() => setPage(visiblePage + 1)}>Next</Button></div></nav>
        </>}
      </>}
      </div>

      <Modal
        open={selectedListing !== null}
        wide
        title={selectedListing ? selectedListing.foodName : ""}
        description={
          selectedListing
            ? `Provided by ${selectedListing.businessName} · ${selectedListing.category}`
            : undefined
        }
        onClose={() => setSelectedId(null)}
      >
        {selectedListing && (
          <div className="listing-details-flow">
            <ListingDetails listing={selectedListing} now={now}/>
            {currentUser?.role === "receiving_organization" &&
            currentUser.accountStatus === "active" &&
            canRequest(selectedListing, now) ? (
              <div
                style={{
                  paddingTop: 14,
                  borderTop: "1px solid var(--color-sage-mist)",
                }}
              >
                <h3 style={{ marginBottom: 10 }}>Request a quantity</h3>
                <DonationRequestForm
                  key={selectedListing.id}
                  listing={selectedListing}
                  availableQuantity={selectedAvail}
                  onSubmit={handleRequestSubmit}
                  onCancel={() => setSelectedId(null)}
                />
              </div>
            ) : (
              <div className="modal-footer">
                <p>This donation cannot currently be requested.</p>
                <Button variant="outline" onClick={() => setSelectedId(null)}>
                  Done
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
