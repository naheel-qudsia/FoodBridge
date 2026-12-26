import { ApiError } from '../../utils/api-error';
import { listingMonitoringRepository } from './listing-monitoring.repository';
import { mapListing } from './listing-monitoring.service';
import { parseListingId } from './listing-monitoring.validation';

export const listingDetailsService = {
  async get(input: unknown) {
    const id = parseListingId(input);
    const row = await listingMonitoringRepository.findById(id);
    if (!row) throw new ApiError(404, 'Food listing not found.');
    return {
      ...mapListing(row),
      description: row.description,
      condition: row.food_condition,
      storageInfo: row.storage_information,
      allergenInfo: row.allergen_information,
      pickupAddress: row.pickup_address,
      pickupInstructions: row.pickup_instructions,
      unitId: row.unit_id,
      unitName: row.unit_name,
      businessType: row.business_type,
      businessAddress: row.business_address ?? null,
      businessCountry: row.business_country ?? null,
      deadlinePassed: row.deadline_passed,
      expiryDatePassed: row.expiry_date_passed,
    };
  },
};
