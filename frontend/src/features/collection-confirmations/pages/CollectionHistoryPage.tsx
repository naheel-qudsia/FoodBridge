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
import { listMyPickupSchedulesApi } from "../../pickup-schedules/api/pickups.api";
import type { PickupSchedule } from "../../pickup-schedules/pickups.types";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      setSchedules(await listMyPickupSchedulesApi());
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

    listMyPickupSchedulesApi()
      .then((items) => {
        if (active) setSchedules(items);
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

  return (
    <div className="listings-page">
      <section className="listings-hero">
        <div>
          <h2>Completed Donation History</h2>
          <p>
            Review completed collections and confirmation timestamps for
            donations associated with your account.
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
      ) : completedDonations.length === 0 &&
        notCollectedDonations.length === 0 ? (
        <EmptyState
          icon={<History size={24} strokeWidth={1.9} />}
          title="No collection history yet"
          description="Completed donations and not-collected exceptions will appear here."
        />
      ) : (
        <>
          {completedDonations.length > 0 && (
            <section aria-labelledby="completed-history-heading">
              <h3 id="completed-history-heading">Completed donations</h3>
              <div className="listings-grid">
                {completedDonations.map((schedule) => {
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
              </div>
            </section>
          )}

          {notCollectedDonations.length > 0 && (
            <section aria-labelledby="not-collected-history-heading">
              <h3 id="not-collected-history-heading">
                Not-collected exceptions
              </h3>
              <p>
                These approved donations were reported as not collected and
                their reserved quantities were released.
              </p>
              <div className="listings-grid">
                {notCollectedDonations.map((schedule) => {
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
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
