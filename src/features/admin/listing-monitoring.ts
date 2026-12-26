import type { ListingStatus } from '../food-listings/listings.types';
export const statuses: ListingStatus[] = ['available','fully_reserved','completed','closed','expired'];
export interface ListingFilters { search: string; status: string; businessId: string; categoryId: string; limit: number }
export const defaultFilters = (): ListingFilters => ({search:'',status:'',businessId:'',categoryId:'',limit:25});
export interface MonitoredListing { id:number; businessId:number; businessName:string; businessAccountStatus:string; categoryId:number; category:string; foodName:string; totalQuantity:string; reservedQuantity:string; collectedQuantity:string; availableQuantity:string; unit:string; status:ListingStatus; collectionDeadline:string; expiryDate:string|null; createdAt:string; updatedAt:string|null; city:string|null }
export interface ListingDetails extends MonitoredListing { description:string|null; condition:string|null; storageInfo:string|null; allergenInfo:string|null; pickupAddress:string; pickupInstructions:string|null; unitId:number; unitName:string; businessType:string; businessAddress:string|null; businessCountry:string|null; deadlinePassed:boolean; expiryDatePassed:boolean }
export interface ListingPage { items:MonitoredListing[]; pagination:{limit:number;hasMore:boolean;nextCursor:number|null} }
export function listingQuery(filters:ListingFilters,cursor:number|null):string {
  const p=new URLSearchParams();
  for(const key of ['businessId','categoryId'] as const){const v=filters[key].trim();if(v){if(!/^[1-9]\d{0,9}$/.test(v)||Number(v)>2147483647)throw new Error(`${key==='businessId'?'Business':'Category'} ID must be a positive integer.`);p.set(key,v);}}
  if(filters.status){if(!statuses.includes(filters.status as ListingStatus))throw new Error('Invalid status.');p.set('status',filters.status);}
  const search=filters.search.trim();if(search.length>120||search.includes('\0'))throw new Error('Search must be at most 120 characters.');if(search)p.set('search',search);
  if(!Number.isInteger(filters.limit)||filters.limit<1||filters.limit>100)throw new Error('Invalid page size.');p.set('limit',String(filters.limit));
  if(cursor!==null){if(!Number.isInteger(cursor)||cursor<1||cursor>2147483647)throw new Error('Invalid cursor.');p.set('cursor',String(cursor));}return p.toString();
}
export function pageFromRows(rows:MonitoredListing[],filters:ListingFilters,cursor:number|null):ListingPage {
 const q=filters.search.trim().toLowerCase();const filtered=rows.filter(r=>(!filters.status||r.status===filters.status)&&(!filters.businessId.trim()||r.businessId===Number(filters.businessId))&&(!filters.categoryId.trim()||r.categoryId===Number(filters.categoryId))&&(!q||r.foodName.toLowerCase().includes(q)||r.businessName.toLowerCase().includes(q))&&(cursor===null||r.id<cursor)).sort((a,b)=>b.id-a.id);
 const items=filtered.slice(0,filters.limit);const hasMore=filtered.length>filters.limit;return {items,pagination:{limit:filters.limit,hasMore,nextCursor:hasMore?items[items.length-1].id:null}};
}
