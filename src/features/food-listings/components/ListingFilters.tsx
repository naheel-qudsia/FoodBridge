import { useId } from 'react';
import { Search, SlidersHorizontal, X, RefreshCw } from 'lucide-react';
import Button from '../../../components/common/Button';
import { activeFilters, defaultFilters, statusOptions, type ListingFilters as Filters } from '../listing-filters';
import type { BrowseSort } from '../browse.utils';

interface Props { filters: Filters; onChange: (filters: Filters) => void; categories: string[]; owner?: boolean; onRefresh: () => void; loading: boolean; }
export default function ListingFilters({filters,onChange,categories,owner=false,onRefresh,loading}: Props) {
  const id=useId();
  const active=activeFilters(filters,owner);
  const defaults=defaultFilters(owner);
  function change<K extends keyof Filters>(key: K, value: Filters[K]) { onChange({...filters,[key]:value}); }
  const labels: Record<keyof Filters,string> = {search:'Search',category:'Category',status:'Status',sort:'Sort',pickup:'Pickup area'};
  function display(key: keyof Filters) { return key==='status' ? statusOptions.find(option=>option[0]===filters.status)?.[1] ?? filters.status : key==='sort' ? ({deadline:'Earliest collection',newest:'Newest first',name:'Food name A–Z'})[filters.sort] : filters[key]; }
  return <section className="donation-filters listing-filter-panel" aria-label="Listing search and filters">
    <div className="donation-filter-heading"><h3><SlidersHorizontal size={19} aria-hidden="true"/> Find {owner?'your listings':'donations'}</h3><div className="filter-actions"><Button variant="quiet" onClick={()=>onChange(defaults)} disabled={!active.length}>Reset filters</Button><Button variant="outline" onClick={onRefresh} disabled={loading}><RefreshCw size={16} aria-hidden="true"/> Refresh</Button></div></div>
    <div className="donation-filter-grid">
      <div className="field"><label className="field-label" htmlFor={`${id}-search`}>Search listings</label><div className="donation-search"><Search size={18} aria-hidden="true"/><input id={`${id}-search`} type="search" className="field-control" placeholder="Food, business or description" value={filters.search} onChange={e=>change('search',e.target.value)}/></div></div>
      <div className="field"><label className="field-label" htmlFor={`${id}-category`}>Category</label><select id={`${id}-category`} className="field-control" value={filters.category} onChange={e=>change('category',e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
      <div className="field"><label className="field-label" htmlFor={`${id}-status`}>Availability / status</label><select id={`${id}-status`} className="field-control" value={filters.status} onChange={e=>change('status',e.target.value)}>{statusOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
      <div className="field"><label className="field-label" htmlFor={`${id}-sort`}>Sort by</label><select id={`${id}-sort`} className="field-control" value={filters.sort} onChange={e=>change('sort',e.target.value as BrowseSort)}><option value="deadline">Earliest collection</option><option value="newest">Newest first</option><option value="name">Food name A–Z</option></select></div>
      <div className="field"><label className="field-label" htmlFor={`${id}-pickup`}>Pickup area</label><input id={`${id}-pickup`} className="field-control" type="search" placeholder="City or address" value={filters.pickup} onChange={e=>change('pickup',e.target.value)}/></div>
    </div>
    {active.length>0 && <div className="filter-chips" aria-label="Applied filters">{active.map(key=><button type="button" key={key} className="filter-chip" aria-label={`Remove ${labels[key]} filter: ${display(key)}`} onClick={()=>change(key,defaults[key])}>{labels[key]}: {display(key)} <X size={15} aria-hidden="true"/></button>)}</div>}
  </section>;
}
