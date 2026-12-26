import { useEffect, useState } from 'react';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import StatusBadge from '../../../components/common/StatusBadge';
import { formatDateTime, formatEnumLabel } from '../../../lib/utils';
import { getMonitoredListingApi } from '../api/listing-monitoring.api';
import type { ListingDetails } from '../listing-monitoring';

function Fields({ fields }: { fields: [string, string | number | null | undefined][] }) {
  return <dl className="monitor-fields">{fields.map(([label, value]) => (
    <div key={label}><dt>{label}</dt><dd>{value == null || value === '' ? 'Not provided' : value}</dd></div>
  ))}</dl>;
}

export default function ListingMonitoringDetails({ id, onClose }: { id: number; onClose: () => void }) {
  const [data, setData] = useState<ListingDetails | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setData(null); setError('');
    getMonitoredListingApi(id, controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(err => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Unable to load details.');
    });
    return () => controller.abort();
  }, [id, retry]);
  return <Modal open wide title={`Listing #${id}`} description="Read-only food donation record" onClose={onClose}>
    {error ? <div role="alert"><p>{error}</p><Button onClick={() => setRetry(v => v + 1)}>Retry</Button></div>
      : !data ? <p role="status">Loading listing details…</p>
      : <div className="monitor-detail">
        <section aria-label="Food listing information">
          <h3>Food listing information</h3>
          <p><strong>{data.foodName}</strong> <StatusBadge status={data.status}/></p>
          <Fields fields={[
            ['Listing ID', data.id], ['Category', data.category], ['Description', data.description],
            ['Condition', data.condition], ['Storage instructions', data.storageInfo], ['Allergens', data.allergenInfo],
            ['Measurement unit', data.unitName], ['Expiry date', data.expiryDate],
            ['Collection deadline', formatDateTime(data.collectionDeadline)], ['Created', formatDateTime(data.createdAt)],
            ['Updated', data.updatedAt ? formatDateTime(data.updatedAt) : null],
          ]}/>
        </section>
        <section aria-label="Business information">
          <h3>Business information</h3>
          <p><strong>{data.businessName}</strong> <StatusBadge status={data.businessAccountStatus}/></p>
          <Fields fields={[
            ['Business ID', data.businessId], ['Business type', formatEnumLabel(data.businessType)],
            ['Registered business address', data.businessAddress], ['City', data.city], ['Country', data.businessCountry],
          ]}/>
        </section>
        <section aria-label="Quantity monitoring">
          <h3>Quantity monitoring</h3>
          <div className="monitor-quantities">{[['Total',data.totalQuantity],['Remaining',data.availableQuantity],['Reserved',data.reservedQuantity],['Collected',data.collectedQuantity]].map(([label,value]) => <div key={label}><span>{label}</span><strong>{value} {data.unit}</strong></div>)}</div>
        </section>
        <section aria-label="Pickup information">
          <h3>Pickup information</h3>
          <Fields fields={ [['Pickup address',data.pickupAddress],['Pickup instructions',data.pickupInstructions]] }/>
          {data.deadlinePassed && <p className="monitor-warning">Collection deadline has passed.</p>}
          {data.expiryDatePassed && <p className="monitor-warning">Recorded expiry date has passed.</p>}
          {!data.expiryDate && <p className="monitor-warning">No expiry date recorded.</p>}
          <p>Remaining quantity and recorded dates do not establish food safety or eligibility.</p>
        </section>
      </div>}
  </Modal>;
}
