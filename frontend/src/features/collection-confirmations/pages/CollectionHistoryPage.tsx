import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  History,
  RefreshCw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { useAuth } from "../../../hooks/useAuth";
import { formatDateTime } from "../../../lib/utils";
import {
  listMyPickupSchedulesApi,
  listUnscheduledNotCollectedApi,
} from "../../pickup-schedules/api/pickups.api";
import type {
  PickupSchedule,
  UnscheduledCollectionException,
} from "../../pickup-schedules/pickups.types";

type HistoryFilter = "all" | "completed" | "not_collected";

const HISTORY_FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "not_collected", label: "Not collected" },
];

function formatConfirmationTime(value: string): string {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toLocaleString();
}

function getCompletionTime(schedule: PickupSchedule): string {
  const confirmationTimes = [
    schedule.confirmations.businessHandover?.confirmedAt,
    schedule.confirmations.recipientReceipt?.confirmedAt,
  ].filter((value): value is string => value !== undefined);
  const validTimes = confirmationTimes
    .map(Date.parse)
    .filter((value) => Number.isFinite(value));

  return validTimes.length > 0
    ? new Date(Math.max(...validTimes)).toISOString()
    : confirmationTimes[0] ?? "";
}

export default function CollectionHistoryPage() {
  const { currentUser } = useAuth();
  const isBusiness = currentUser?.role === "business";
  const [schedules, setSchedules] = useState<PickupSchedule[]>([]);
  const [unscheduledExceptions, setUnscheduledExceptions] = useState<
    UnscheduledCollectionException[]
  >([]);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [scheduleItems, exceptionItems] = await Promise.all([
        listMyPickupSchedulesApi(),
        listUnscheduledNotCollectedApi(),
      ]);
      setSchedules(scheduleItems);
      setUnscheduledExceptions(exceptionItems);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load completed donation history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      listMyPickupSchedulesApi(),
      listUnscheduledNotCollectedApi(),
    ])
      .then(([scheduleItems, exceptionItems]) => {
        if (!active) return;
        setSchedules(scheduleItems);
        setUnscheduledExceptions(exceptionItems);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load completed donation history."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const completedDonations = useMemo(
    () =>
      schedules
        .filter(
          (schedule) =>
            schedule.requestStatus === "collected" &&
            schedule.scheduleStatus === "completed" &&
            schedule.confirmations.businessHandover !== null &&
            schedule.confirmations.recipientReceipt !== null
        )
        .sort(
          (a, b) =>
            Date.parse(getCompletionTime(b)) -
            Date.parse(getCompletionTime(a))
        ),
    [schedules]
  );

  const notCollectedDonations = useMemo(
    () =>
      schedules
        .filter(
          (schedule) =>
            schedule.requestStatus === "not_collected" &&
            schedule.scheduleStatus === "missed"
        )
        .sort(
          (a, b) =>
            Date.parse(b.collectionException?.reportedAt ?? "") -
            Date.parse(a.collectionException?.reportedAt ?? "")
        ),
    [schedules]
  );

  const notCollectedCount =
    notCollectedDonations.length + unscheduledExceptions.length;
  const historyCount = completedDonations.length + notCollectedCount;

  return (
    <div className="listings-page">
      <section className="listings-hero">
        <div>
          <h2>Collection History</h2>
          <p>
            Review completed collections and not-collected donations associated
            with your account.
          </p>
        </div>
        <div className="listings-hero-actions">
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => void loadHistory()}
          >
            <RefreshCw size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </section>

      {error && (
        <ErrorMessage title="Could not load history" message={error} />
      )}

      {loading ? (
        <LoadingSpinner label="Loading completed donation history…" />
      ) : historyCount === 0 ? (
        <EmptyState
          icon={<History size={24} strokeWidth={1.9} />}
          title="No collection history yet"
          description="Completed donations and not-collected exceptions will appear here."
        />
      ) : (
        <>
          <section
            className="listings-toolbar"
            aria-label="Filter collection history"
          >
            <div
              className="filter-pills"
              role="tablist"
              aria-label="Collection outcome"
            >
              {HISTORY_FILTERS.map((option) => {
                const active = historyFilter === option.value;
                const count =
                  option.value === "all"
                    ? historyCount
                    : option.value === "completed"
                      ? completedDonations.length
                      : notCollectedCount;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`filter-pill ${active ? "is-active" : ""}`}
                    onClick={() => setHistoryFilter(option.value)}
                  >
                    {option.label} ({count})
                  </button>
                );
              })}
            </div>
          </section>

          {historyFilter === "not_collected" && (
            <p>
              Not-collected donations include missed pickups and approved
              requests that passed their deadline without a schedule.
            </p>
          )}

          {((historyFilter === "completed" &&
            completedDonations.length === 0) ||
            (historyFilter === "not_collected" &&
              notCollectedCount === 0)) ? (
            <EmptyState
              icon={<History size={24} strokeWidth={1.9} />}
              title={
                historyFilter === "completed"
                  ? "No completed donations"
                  : "No not-collected donations"
              }
              description="Choose another filter to view the rest of your collection history."
              action={
                <Button
                  variant="outline"
                  onClick={() => setHistoryFilter("all")}
                >
                  Show all
                </Button>
              }
            />
          ) : (
            <div className="listings-grid">
              {(historyFilter === "all" ||
                historyFilter === "completed") &&
                completedDonations.map((schedule) => {
                  const handover = schedule.confirmations.businessHandover!;
                  const receipt = schedule.confirmations.recipientReceipt!;

                  return (
                    <article className="listing-card" key={schedule.id}>
                      <div className="listing-card-tags">
                        <span className="listing-category-tag">
                          <CheckCircle2
                            size={12}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                          <span>Completed</span>
                        </span>
                        <span className="listing-category-tag">
                          Request #{schedule.requestId}
                        </span>
                      </div>

                      <div>
                        <h3 className="listing-card-title">
                          {schedule.foodName}
                        </h3>
                        <span className="listing-card-business">
                          {isBusiness
                            ? schedule.organizationName
                            : schedule.businessName}
                          {" · "}
                          {schedule.requestedQuantity} {schedule.unit}
                        </span>
                      </div>

                      <div className="listing-card-condition">
                        <span>Completed:</span>{" "}
                        {formatDateTime(getCompletionTime(schedule))}
                      </div>

                      <div className="listing-meta-list">
                        <div className="listing-meta-item">
                          <CalendarClock
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>
                            Pickup {schedule.pickupDate} ·{" "}
                            {schedule.pickupStartTime}–
                            {schedule.pickupEndTime}
                          </span>
                        </div>
                        <div className="listing-meta-item">
                          <CheckCircle2
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>
                            Business handover confirmed{" "}
                            {formatConfirmationTime(handover.confirmedAt)}
                          </span>
                        </div>
                        <div className="listing-meta-item">
                          <CheckCircle2
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>
                            Organization receipt confirmed{" "}
                            {formatConfirmationTime(receipt.confirmedAt)}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}

              {(historyFilter === "all" ||
                historyFilter === "not_collected") &&
                notCollectedDonations.map((schedule) => {
                  const exception = schedule.collectionException;

                  return (
                    <article className="listing-card" key={schedule.id}>
                      <div className="listing-card-tags">
                        <span className="listing-category-tag">
                          <AlertTriangle
                            size={12}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                          <span>Not collected</span>
                        </span>
                        <span className="listing-category-tag">
                          Request #{schedule.requestId}
                        </span>
                      </div>

                      <div>
                        <h3 className="listing-card-title">
                          {schedule.foodName}
                        </h3>
                        <span className="listing-card-business">
                          {isBusiness
                            ? schedule.organizationName
                            : schedule.businessName}
                          {" · "}
                          {schedule.requestedQuantity} {schedule.unit}
                        </span>
                      </div>

                      <div className="listing-meta-list">
                        <div className="listing-meta-item">
                          <CalendarClock
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>
                            Missed pickup {schedule.pickupDate} ·{" "}
                            {schedule.pickupStartTime}–
                            {schedule.pickupEndTime}
                          </span>
                        </div>
                        {exception && (
                          <>
                            <div className="listing-meta-item">
                              <AlertTriangle
                                size={14}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>
                                Reported by {exception.reportedByName} on{" "}
                                {formatConfirmationTime(exception.reportedAt)}
                              </span>
                            </div>
                            <div className="listing-card-condition">
                              <span>Quantity released:</span>{" "}
                              {exception.releasedQuantity} {schedule.unit}
                            </div>
                            {exception.notes && (
                              <div className="listing-meta-item">
                                <span>
                                  <strong>Record:</strong> {exception.notes}
                                </span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}

              {(historyFilter === "all" ||
                historyFilter === "not_collected") &&
                unscheduledExceptions.map((item) => {
                  const exception = item.collectionException;

                  return (
                    <article
                      className="listing-card"
                      key={`unscheduled-${item.requestId}`}
                    >
                      <div className="listing-card-tags">
                        <span className="listing-category-tag">
                          <AlertTriangle
                            size={12}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                          <span>Not collected</span>
                        </span>
                        <span className="listing-category-tag">
                          Request #{item.requestId}
                        </span>
                      </div>

                      <div>
                        <h3 className="listing-card-title">{item.foodName}</h3>
                        <span className="listing-card-business">
                          {isBusiness
                            ? item.organizationName
                            : item.businessName}
                          {" · "}
                          {item.requestedQuantity} {item.unit}
                        </span>
                      </div>

                      <div className="listing-meta-list">
                        <div className="listing-meta-item">
                          <CalendarClock
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>
                            No pickup was scheduled before the collection
                            deadline on{" "}
                            {formatDateTime(item.collectionDeadline)}.
                          </span>
                        </div>
                        <div className="listing-meta-item">
                          <AlertTriangle
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>
                            Recorded by {exception.reportedByName} on{" "}
                            {formatConfirmationTime(exception.reportedAt)}
                          </span>
                        </div>
                        <div className="listing-card-condition">
                          <span>Quantity released:</span>{" "}
                          {exception.releasedQuantity} {item.unit}
                        </div>
                        {exception.notes && (
                          <div className="listing-meta-item">
                            <span>
                              <strong>Record:</strong> {exception.notes}
                            </span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
