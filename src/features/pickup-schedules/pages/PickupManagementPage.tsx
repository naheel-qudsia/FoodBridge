import { useEffect, useState } from "react";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import Modal from "../../../components/common/Modal";
import { useAuth } from "../../../hooks/useAuth";
import { listRequestsApi } from "../../donation-requests/api/requests.api";
import type { DonationRequest } from "../../donation-requests/requests.types";
import { listPickupsApi, savePickupScheduleApi } from "../api/pickups.api";
import PickupCard from "../components/PickupCard";
import PickupForm from "../components/PickupForm";
import type { PickupSchedule, PickupSchedulePayload } from "../pickups.types";

export default function PickupManagementPage() {
  const { currentUser, storeVersion } = useAuth();
  const [pickups, setPickups] = useState<PickupSchedule[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [editingPickup, setEditingPickup] = useState<PickupSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([listPickupsApi(), listRequestsApi()])
      .then(([allPickups, allReqs]) => {
        if (!active || !currentUser) return;
        const scopedPickups = allPickups.filter((p) =>
          currentUser.role === "business"
            ? p.businessName === currentUser.profile.name
            : p.organizationName === currentUser.profile.name
        );
        setPickups(scopedPickups);
        setRequests([...allReqs]);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load pickup schedule.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, storeVersion]);

  if (!currentUser || currentUser.role === "admin") return null;

  async function handleSaveWindow(payload: PickupSchedulePayload) {
    await savePickupScheduleApi(payload);
    setNotice("Pickup window updated.");
    setEditingPickup(null);
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Pickups &amp; collection confirmation</h2>
          <p>
            Coordinate pickup time slots and record both business handover and organization receipt
            confirmation.
          </p>
        </div>
      </div>

      {notice && (
        <div className="alert alert--success" style={{ marginBottom: 16 }} role="status">
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div style={{ marginBottom: 16 }}>
          <ErrorMessage message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading pickup schedule…" />
      ) : pickups.length === 0 ? (
        <EmptyState
          title="No scheduled pickups yet"
          description="Approved donation requests automatically appear here with their pickup windows and collection checklists."
        />
      ) : (
        <div className="request-list">
          {pickups.map((pickup) => (
            <PickupCard
              key={pickup.id}
              pickup={pickup}
              linkedRequest={requests.find((r) => r.id === pickup.requestId)}
              viewerRole={currentUser.role as "business" | "receiving_organization"}
              onEditWindow={(p) => setEditingPickup(p)}
              onUpdated={(msg) => setNotice(msg)}
            />
          ))}
        </div>
      )}

      <Modal
        open={editingPickup !== null}
        title="Reschedule pickup window"
        description={editingPickup ? `${editingPickup.foodName} — ${editingPickup.pickupAddress}` : undefined}
        onClose={() => setEditingPickup(null)}
      >
        {editingPickup && (
          <PickupForm
            pickup={editingPickup}
            onSubmit={handleSaveWindow}
            onCancel={() => setEditingPickup(null)}
          />
        )}
      </Modal>
    </section>
  );
}
