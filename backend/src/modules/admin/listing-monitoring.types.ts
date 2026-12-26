import type { ListingStatus } from '../food-listings/listings.types';

export interface ListingMonitoringFilters {
  status?: ListingStatus;
  businessId?: number;
  categoryId?: number;
  search?: string;
  cursor?: number;
  limit: number;
}

export interface MonitoredListingRow {
  listing_id: number;
  business_id: number;
  business_name: string;
  business_account_status: string;
  category_id: number;
  category_name: string;
  food_name: string;
  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;
  available_quantity: string | number;
  unit_symbol: string;
  listing_status: ListingStatus;
  collection_deadline: Date | string;
  expiry_date: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  city: string | null;
}

export interface MonitoredListingDetailsRow extends MonitoredListingRow {
  description: string | null;
  food_condition: string | null;
  storage_information: string | null;
  allergen_information: string | null;
  pickup_address: string;
  pickup_instructions: string | null;
  unit_id: number;
  unit_name: string;
  business_type: string;
  business_address: string | null;
  business_country: string | null;
  deadline_passed: boolean;
  expiry_date_passed: boolean;
}
