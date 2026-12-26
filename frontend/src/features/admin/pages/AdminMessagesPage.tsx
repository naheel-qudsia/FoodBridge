import "../admin.css";

export default function AdminMessagesPage() {
  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <span className="admin-eyebrow">PLATFORM OVERSIGHT</span>
          <h1>Message monitoring</h1>
          <p>
            Review communication between businesses and receiving
            organizations.
          </p>
        </div>
      </div>

      <section className="admin-panel admin-unavailable-panel">
        <div className="admin-unavailable-icon">i</div>

        <h2>Message monitoring is not connected yet</h2>

        <p>
          The current backend supports conversations for their
          participants, but it does not yet expose a read-only
          administrator endpoint for monitoring platform messages.
        </p>

        <p>
          The administrator view will be connected after that endpoint
          is added. Existing conversations and messages will remain
          unchanged.
        </p>
      </section>
    </div>
  );
}