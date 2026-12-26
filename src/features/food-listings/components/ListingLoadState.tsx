import Button from '../../../components/common/Button';
import ErrorMessage from '../../../components/common/ErrorMessage';
export default function ListingLoadState({loading,error,onRetry}: {loading:boolean;error:string;onRetry:()=>void}) {
  if (loading) return <div className="listing-load-state" role="status"><span>Loading listings…</span><div className="donation-grid" aria-hidden="true">{[0,1,2].map(i=><div className="listing-skeleton" key={i}><div/><span/><span/><span/></div>)}</div></div>;
  return <div className="donation-filters"><ErrorMessage title="Unable to load listings" message={error}/><Button variant="outline" onClick={onRetry}>Try again</Button></div>;
}
