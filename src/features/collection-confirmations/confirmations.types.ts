export interface CollectionConfirmation {
  requestId: number;
  businessConfirmed: boolean;
  businessConfirmedAt?: string;
  organizationConfirmed: boolean;
  organizationConfirmedAt?: string;
  finalStatus: "pending" | "collected" | "not_collected";
}
