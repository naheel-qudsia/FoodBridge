export type MessageParticipantRole = "business" | "receiving_organization";

export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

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

export interface SendMessagePayload {
  messageContent: string;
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
