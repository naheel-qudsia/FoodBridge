import { useEffect, useState } from 'react';
import Button from '../../../components/common/Button';
import StatusBadge from '../../../components/common/StatusBadge';
import { useAuth } from '../../../hooks/useAuth';
import { isUsingMockApi } from '../../../lib/api/client';
import { formatDateTime } from '../../../lib/utils';
import { getDashboardApi, type DashboardSummary } from '../api/dashboard.api';
import { listMonitoredListingsApi } from '../api/listing-monitoring.api';
import { defaultFilters, type MonitoredListing } from '../listing-monitoring';
import ListingMonitoringDetails from '../components/ListingMonitoringDetails';

export default function AdminDashboardPage({onNavigate}: {onNavigate: (path:string)=>void}) {
  const {storeVersion} = useAuth();
  const [summary,setSummary] = useState<DashboardSummary|null>(null);
  const [listings,setListings] = useState<MonitoredListing[]|null>(null);
  const [summaryError,setSummaryError] = useState('');
  const [listError,setListError] = useState('');
  const [revision,setRevision] = useState(0);
  const [selected,setSelected] = useState<number|null>(null);
  useEffect(()=>{
    const c = new AbortController();
    setSummary(null);setListings(null);setSummaryError('');setListError('');
    getDashboardApi(c.signal).then(v=>{if(!c.signal.aborted)setSummary(v);}).catch(e=>{if(!c.signal.aborted)setSummaryError(e instanceof Error?e.message:'Summary unavailable.');});
    listMonitoredListingsApi({...defaultFilters(),limit:5},null,c.signal).then(v=>{if(!c.signal.aborted)setListings(v.items);}).catch(e=>{if(!c.signal.aborted)setListError(e instanceof Error?e.message:'Listings unavailable.');});
    return ()=>c.abort();
  },[revision,storeVersion]);
  const stats = summary ? [ ['Pending partner accounts',summary.pendingAccounts,'/admin/accounts'],['Registered partners',summary.partners,'/admin/accounts'],['Listings marked available',summary.availableListings,'/admin/listings'],['Total food listings',summary.listings,'/admin/listings'],['Requests marked collected',summary.collectedRequests,null] ] as const : [];
  return <div className="admin-overview">
    <section className="panel"><div className="panel-header"><div><h2>Admin dashboard</h2><p>Platform overview and read-only monitoring.</p></div><Button variant="outline" onClick={()=>setRevision(v=>v+1)}>Refresh</Button></div>
    {isUsingMockApi()&&<p className="account-mode-note">Demo data only — not connected to PostgreSQL.</p>}
    <div className="monitor-overview-links"><Button onClick={()=>onNavigate('/admin/accounts')}>Manage accounts</Button><Button variant="outline" onClick={()=>onNavigate('/admin/listings')}>Monitor food listings</Button><Button variant="outline" onClick={()=>onNavigate('/admin/messages')}>Message audit</Button></div>
    {summaryError?<p role="alert">Summary unavailable: {summaryError}</p>:!summary?<p role="status">Loading platform summary…</p>:<div className="stat-grid">{stats.map(([label,value,path])=><div className="stat-card" key={label}><span className="stat-card-label">{label}</span><strong className="stat-card-value tabular-nums">{value}</strong>{path&&<Button variant="quiet" size="sm" onClick={()=>onNavigate(path)}>View records</Button>}</div>)}</div>}
    </section><section className="panel"><div className="panel-header"><div><h2>Recent food listings</h2><p>Latest five listing IDs, not the entire directory.</p></div><Button variant="outline" onClick={()=>onNavigate('/admin/listings')}>View all listings</Button></div>
    {listError?<p role="alert">Listings unavailable: {listError}</p>:!listings?<p role="status">Loading listings…</p>:!listings.length?<p>No listings recorded.</p>:<div className="table-wrap" role="region" aria-label="Recent listings" tabIndex={0}><table className="data-table monitor-table"><thead><tr><th scope="col">Food</th><th scope="col">Business</th><th scope="col">Status</th><th scope="col">Deadline</th><th scope="col">Details</th></tr></thead><tbody>{listings.map(l=><tr key={l.id}><td>{l.foodName}<small>{l.category}</small></td><td>{l.businessName}</td><td><StatusBadge status={l.status}/></td><td>{formatDateTime(l.collectionDeadline)}</td><td><Button variant="outline" size="sm" onClick={()=>setSelected(l.id)} aria-label={`View listing ${l.id}`}>Details</Button></td></tr>)}</tbody></table></div>}
    </section>{selected!==null&&<ListingMonitoringDetails key={selected} id={selected} onClose={()=>setSelected(null)}/>}</div>;
}
