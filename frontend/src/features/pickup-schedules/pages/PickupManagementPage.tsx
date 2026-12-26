import { CalendarClock, CheckCircle2, Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import Modal from "../../../components/common/Modal";
import { useAuth } from "../../../hooks/useAuth";
import { formatDateTime } from "../../../lib/utils";
import type { NotCollectedResult } from "../../collection-confirmations/confirmations.api";
import type { ConfirmCollectionResult } from "../../collection-confirmations/confirmations.types";
import {
  createPickupScheduleApi,
  listMyPickupSchedulesApi,
  listSchedulableRequestsApi,
  updatePickupScheduleApi,
} from "../api/pickups.api";
import PickupCard from "../components/PickupCard";
import PickupForm from "../components/PickupForm";
import type {
  ApprovedRequestWithoutSchedule,
  PickupSchedule,
  PickupScheduleFormPayload,
} from "../pickups.types";

export default function PickupManagementPage() {
  const { currentUser } = useAuth();
  const isBusiness = currentUser?.role === "business";

  const [schedules, setSchedules] = useState<PickupSchedule[]>([]);
  const [schedulable, setSchedulable] = useState<
    ApprovedRequestWithoutSchedule[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [creatingFor, setCreatingFor] =
    useState<ApprovedRequestWithoutSchedule | null>(null);
  const [editingSchedule, setEditingSchedule] =
    useState<PickupSchedule | null>(null);

  const loadData = useCallback(async (showLoading = true) => {
    setError("");
    if (showLoading) setLoading(true);
    try {
      const [scheduleItems, requestItems] = await Promise.all([
        listMyPickupSchedulesApi(),
        isBusiness ? listSchedulableRequestsApi() : Promise.resolve([]),
      ]);
      setSchedules(scheduleItems);
      setSchedulable(requestItems);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load pickup schedules."
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [isBusiness]);

  useEffect(() => {
    let active = true;

    Promise.all([
      listMyPickupSchedulesApi(),
      isBusiness ? listSchedulableRequestsApi() : Promise.resolve([]),
    ])
      .then(([scheduleItems, requestItems]) => {
        if (!active) return;
        setSchedules(scheduleItems);
        setSchedulable(requestItems);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load pickup schedules."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isBusiness]);

  useEffect(() => {
    const refreshInterval = window.setInterval(() => {
      void loadData(false);
    }, 60_000);

    return () => window.clearInterval(refreshInterval);
  }, [loadData]);

  async function handleCreateSubmit(payload: PickupScheduleFormPayload) {
    if (!creatingFor) return;
    const created = await createPickupScheduleApi({
      requestId: creatingFor.requestId,
      ...payload,
    });
    setSchedules((prev) => [created, ...prev]);
    setSchedulable((prev) =>
      prev.filter((item) => item.requestId !== creatingFor.requestId)
    );
    setSuccessMessage(`Pickup scheduled for "${created.foodName}".`);
    setCreatingFor(null);
  }

  async function handleUpdateSubmit(payload: PickupScheduleFormPayload) {
    if (!editingSchedule) return;
    const updated = await updatePickupScheduleApi(editingSchedule.id, payload);
    setSchedules((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setSuccessMessage(`Updated pickup schedule for "${updated.foodName}".`);
    setEditingSchedule(null);
  }

  function handleConfirmationUpdated(
    scheduleId: number,
    result: ConfirmCollectionResult
  ) {
    setSchedules((prev) =>
      prev.map((schedule) =>
        schedule.id === scheduleId
          ? {
              ...schedule,
              confirmations: result.confirmations,
              scheduleStatus: result.completed
                ? "completed"
                : schedule.scheduleStatus,
              requestStatus: result.completed
                ? "collected"
                : schedule.requestStatus,
            }
          : schedule
      )
    );
  }

  function handleNotCollected(
    scheduleId: number,
    result: NotCollectedResult
  ) {
    setSchedules((prev) =>
      prev.map((schedule) =>
        schedule.id === scheduleId
          ? {
              ...schedule,
              requestStatus: result.requestStatus,
              scheduleStatus: result.scheduleStatus,
            }
          : schedule
      )
    );
    setSuccessMessage(
      `Request #${result.requestId} was recorded as not collected. ${result.releasedQuantity} ${schedules.find((schedule) => schedule.id === scheduleId)?.unit ?? ""} released.`
    );
  }

  return (
    <div className="listings-page">
      <section className="listings-hero">
        <div>
          <h2>{isBusiness ? "Pickup Coordination" : "Upcoming Pickups"}</h2>
          <p>
            {isBusiness
              ? "Schedule and update pickup windows for approved donation requests."
              : "View pickup times, locations, and instructions for your approved donation requests."}
          </p>
        </div>

        <div className="listings-hero-actions">
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => void loadData()}
          >
            <RefreshCw size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </section>

      {successMessage && (
        <div className="alert alert--success" role="status">
          <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && <ErrorMessage title="Could not load pickups" message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading pickup schedules…" />
      ) : (
        <>
          {isBusiness && schedulable.length > 0 && (
            <section className="dash-card">
              <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>
                Approved requests awaiting a pickup schedule
              </h3>
              <p style={{ marginBottom: 16 }}>
                Create a pickup time and location before the listing&apos;s
                collection deadline.
              </p>

              <div className="listings-grid">
                {schedulable.map((req) => (
                  <div key={req.requestId} className="listing-card">
                    <div>
                      <h4 className="listing-card-title">{req.foodName}</h4>
                      <span className="listing-card-business">
                        {req.organizationName} · {req.requestedQuantity}{" "}
                        {req.unit}
                      </span>
                    </div>
                    <div className="listing-card-condition">
                      <span>Deadline:</span>{" "}
                      {formatDateTime(req.collectionDeadline)}
                    </div>
                    <div className="listing-card-actions">
                      <Button
                        variant="basil"
                        size="sm"
                        onClick={() => {
                          setSuccessMessage("");
                          setCreatingFor(req);
                        }}
                      >
                        <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                        <span>Schedule pickup</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {schedules.length === 0 ? (
            <EmptyState
              icon={<CalendarClock size={24} strokeWidth={1.9} />}
              title="No pickup schedules yet"
              description={
                isBusiness
                  ? "Once you approve a donation request, you can schedule its pickup window here."
                  : "Pickup details will appear here once a business schedules your approved donation request."
              }
            />
          ) : (
            <div className="listings-grid">
              {schedules.map((schedule) => (
                <PickupCard
                  key={schedule.id}
                  schedule={schedule}
                  isBusiness={isBusiness}
                  onConfirmed={handleConfirmationUpdated}
                  onReportedNotCollected={handleNotCollected}
                  onEdit={(item) => {
                    setSuccessMessage("");
                    setEditingSchedule(item);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        open={Boolean(creatingFor)}
        title="Schedule pickup"
        description="Set the date, time window, pickup location, and optional instructions."
        size="md"
        onClose={() => setCreatingFor(null)}
      >
        {creatingFor && (
          <PickupForm
            key={`create-${creatingFor.requestId}`}
            foodName={creatingFor.foodName}
            organizationName={creatingFor.organizationName}
            collectionDeadline={creatingFor.collectionDeadline}
            defaultAddress={creatingFor.defaultPickupAddress}
            onSubmit={handleCreateSubmit}
            onCancel={() => setCreatingFor(null)}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(editingSchedule)}
        title="Update pickup schedule"
        description="Changes stay linked to the same donation request."
        size="md"
        onClose={() => setEditingSchedule(null)}
      >
        {editingSchedule && (
          <PickupForm
            key={`edit-${editingSchedule.id}`}
            foodName={editingSchedule.foodName}
            organizationName={editingSchedule.organizationName}
            collectionDeadline={editingSchedule.collectionDeadline}
            defaultAddress={editingSchedule.pickupAddress}
            initialSchedule={editingSchedule}
            onSubmit={handleUpdateSubmit}
            onCancel={() => setEditingSchedule(null)}
          />
        )}
      </Modal>
    </div>
  );
}

