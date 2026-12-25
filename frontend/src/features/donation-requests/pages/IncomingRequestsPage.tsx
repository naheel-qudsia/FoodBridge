
import {
    Building2,
    CalendarDays,
    ClipboardList,
    Mail,
    MapPin,
    Phone,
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

import DashboardLayout from "../../../layouts/DashboardLayout";

import { listIncomingRequestsApi } from "../api/requests.api";

import type {
    IncomingDonationRequest,
    DonationRequestStatus,
} from "../requests.types";

interface IncomingRequestsPageProps {
    onNavigate: (path: string) => void;
}

type StatusFilter = "all" | DonationRequestStatus;

const FILTER_OPTIONS: {
    value: StatusFilter;
    label: string;
}[] = [
        { value: "all", label: "All" },
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "rejected", label: "Rejected" },
        { value: "cancelled", label: "Cancelled" },
        { value: "collected", label: "Collected" },
        { value: "not_collected", label: "Not collected" },
    ];

function formatStatus(status: DonationRequestStatus): string {
    return status
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function formatDate(date: string): string {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function IncomingRequestsPage({
    onNavigate,
}: IncomingRequestsPageProps) {
    const [requests, setRequests] = useState<IncomingDonationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("all");

    // Retrieve requests for the authenticated business.
    const loadRequests = useCallback(async () => {
        setError("");
        setLoading(true);

        try {
            const items = await listIncomingRequestsApi();
            setRequests(items);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Could not load incoming donation requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Load incoming requests when the page opens.
    useEffect(() => {
        void loadRequests();
    }, [loadRequests]);

    // Calculate request statistics.
    const stats = useMemo(() => {
        return {
            total: requests.length,
            pending: requests.filter(
                (request) => request.status === "pending"
            ).length,
            approved: requests.filter(
                (request) => request.status === "approved"
            ).length,
            completed: requests.filter(
                (request) => request.status === "collected"
            ).length,
        };
    }, [requests]);

    // Search and filter incoming requests.
    const filteredRequests = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return requests.filter((request) => {
            if (
                statusFilter !== "all" &&
                request.status !== statusFilter
            ) {
                return false;
            }

            if (!query) {
                return true;
            }

            return (
                request.foodName.toLowerCase().includes(query) ||
                request.organizationName.toLowerCase().includes(query) ||
                request.category.toLowerCase().includes(query)
            );
        });
    }, [requests, searchQuery, statusFilter]);

    function clearFilters() {
        setSearchQuery("");
        setStatusFilter("all");
    }

    return (
        <DashboardLayout
            title="Incoming Requests"
            activePath="/business/requests"
            onNavigate={onNavigate}
        >
            <div className="listings-page requests-page">
                <section className="listings-hero requests-hero">
                    <div>
                        <h2>Manage incoming donation requests</h2>
                        <p>
                            Review requests from receiving organizations
                            for the food listed by your business.
                        </p>
                    </div>

                    <div className="listings-hero-actions">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={loading}
                            onClick={() => void loadRequests()}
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

                <section
                    className="listings-stats"
                    aria-label="Incoming request summary"
                >
                    <div className="stat-card">
                        <span className="stat-label">Total requests</span>
                        <strong className="stat-value">{stats.total}</strong>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Pending</span>
                        <strong className="stat-value stat-value--amber">
                            {stats.pending}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Approved</span>
                        <strong className="stat-value stat-value--green">
                            {stats.approved}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Collected</span>
                        <strong className="stat-value stat-value--muted">
                            {stats.completed}
                        </strong>
                    </div>
                </section>

                {error && (
                    <ErrorMessage
                        title="Could not load incoming requests"
                        message={error}
                    />
                )}

                <section
                    className="listings-toolbar"
                    aria-label="Search and filter incoming requests"
                >
                    <div className="listings-search">
                        <Search
                            size={16}
                            strokeWidth={2}
                            aria-hidden="true"
                        />

                        <input
                            type="search"
                            placeholder="Search food or organization..."
                            aria-label="Search incoming requests"
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                        />
                    </div>

                    <div
                        className="filter-pills"
                        role="tablist"
                        aria-label="Filter requests by status"
                    >
                        {FILTER_OPTIONS.map((option) => {
                            const active = statusFilter === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    className={`filter-pill ${active ? "is-active" : ""
                                        }`}
                                    onClick={() => setStatusFilter(option.value)}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>
                </section>

                {loading ? (
                    <LoadingSpinner label="Loading incoming requests..." />
                ) : requests.length === 0 ? (
                    <EmptyState
                        icon={
                            <ClipboardList
                                size={24}
                                strokeWidth={1.9}
                            />
                        }
                        title="No incoming requests yet"
                        description="When receiving organizations request food from your listings, their requests will appear here."
                    />
                ) : filteredRequests.length === 0 ? (
                    <EmptyState
                        icon={<Search size={22} strokeWidth={1.9} />}
                        title="No matching requests"
                        description="Try changing your search or selecting a different request status."
                        action={
                            <Button variant="outline" onClick={clearFilters}>
                                Clear filters
                            </Button>
                        }
                    />
                ) : (
                    <div className="listings-grid requests-grid">
                        {filteredRequests.map((request) => (
                            <article
                                key={request.id}
                                className="listing-card"
                            >
                                <div className="listing-card-header">
                                    <div>
                                        <span className="listing-card-category">
                                            {request.category}
                                        </span>
                                        <h3>{request.foodName}</h3>
                                    </div>

                                    <span
                                        className={`request-status request-status--${request.status}`}
                                    >
                                        {formatStatus(request.status)}
                                    </span>
                                </div>

                                <div className="listing-card-details">
                                    <p>
                                        <strong>Requested quantity:</strong>{" "}
                                        {request.requestedQuantity} {request.unit}
                                    </p>

                                    <p>
                                        <strong>Available quantity:</strong>{" "}
                                        {request.availableQuantity} {request.unit}
                                    </p>

                                    <p>
                                        <strong>Request date:</strong>{" "}
                                        {formatDate(request.submittedAt)}
                                    </p>
                                </div>

                                <div className="request-organization">
                                    <h4>
                                        <Building2
                                            size={16}
                                            aria-hidden="true"
                                        />
                                        Receiving organization
                                    </h4>

                                    <p>{request.organizationName}</p>

                                    <p className="request-organization-type">
                                        {request.organizationType?.replaceAll("_", " ") ?? "Organization"}
                                    </p>

                                    {request.organizationContactPhone && (
                                        <p>
                                            <Phone size={14} aria-hidden="true" />
                                            {request.organizationContactPhone}
                                        </p>
                                    )}

                                    {request.organizationContactEmail && (
                                        <p>
                                            <Mail size={14} aria-hidden="true" />
                                            {request.organizationContactEmail}
                                        </p>
                                    )}

                                    <p>
                                        <MapPin size={14} aria-hidden="true" />
                                        {[
                                            request.organizationAddress,
                                            request.organizationCity,
                                            request.organizationCountry,
                                        ]
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                </div>

                                {request.requestMessage && (
                                    <div className="request-message">
                                        <strong>Message from organization</strong>
                                        <p>{request.requestMessage}</p>
                                    </div>
                                )}

                                <div className="request-card-footer">
                                    <span>
                                        <CalendarDays
                                            size={14}
                                            aria-hidden="true"
                                        />
                                        Collection deadline:{" "}
                                        {formatDate(request.collectionDeadline)}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
