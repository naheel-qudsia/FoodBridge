import type { QueryResultRow } from "pg";
import type { RequestStatus } from "../donation-requests/requests.types";

export type MessageParticipantRole = "business" | "receiving_organization";

export const CLOSED_REQUEST_STATUSES: readonly RequestStatus[] = [
  "rejected",
  "cancelled",
  "collected",
  "not_collected",
];

// Row returned when opening a conversation thread via donation_requests.
export interface ConversationContextRow extends QueryResultRow {
  request_id: number;
  listing_id: number;
  food_name: string;
  requested_quantity: string | number;
  unit_symbol: string;
  request_status: RequestStatus;
  listing_status: string;
  submitted_at: string | Date;
  updated_at: string | Date;

  business_id: number;
  business_user_id: number;
  business_name: string;
  business_contact_name: string;

  receiving_organization_id: number;
  organization_user_id: number;
  organization_name: string;
  organization_contact_name: string;

  message_count: string | number;
  last_message_at: string | Date | null;
}

export interface ConversationSummaryRow extends ConversationContextRow {
  last_message_id: number | null;
  last_message_sender_user_id: number | null;
  last_message_content: string | null;
  unread_message_count: string | number;
}

export interface ConversationParticipant {
  userId: number;
  role: MessageParticipantRole;
  name: string;
  contactName: string;
}

export interface ConversationContext {
  requestId: number;
  listingId: number;
  foodName: string;
  requestedQuantity: number;
  unit: string;
  requestStatus: RequestStatus;
  listingStatus: string;
  isClosed: boolean;
  submittedAt: string;
  updatedAt: string;
  business: {
    businessId: number;
    userId: number;
    name: string;
    contactName: string;
  };
  organization: {
    receivingOrganizationId: number;
    userId: number;
    name: string;
    contactName: string;
  };
  counterpart: ConversationParticipant;
  messageCount: number;
  lastMessageAt: string | null;
}

export interface ConversationLastMessage {
  id: number;
  senderUserId: number;
  content: string;
  sentAt: string;
}

export interface ConversationSummary extends ConversationContext {
  lastMessage: ConversationLastMessage | null;
  unreadMessageCount: number;
}

export interface SendMessageInput {
  messageContent: string;
}

export interface MessageRow extends QueryResultRow {
  message_id: number;
  request_id: number;
  sender_user_id: number;
  receiver_user_id: number;
  message_content: string;
  sent_at: string | Date;
  is_deleted: boolean;
}

export interface MessageItem {
  id: number;
  requestId: number;
  senderUserId: number;
  receiverUserId: number;
  content: string;
  sentAt: string;
}

export interface ConversationHistory {
  conversation: ConversationContext;
  messages: MessageItem[];
}
