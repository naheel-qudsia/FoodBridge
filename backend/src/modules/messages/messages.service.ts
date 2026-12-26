import { ApiError } from "../../utils/api-error";
import { messagesRepository } from "./messages.repository";
import {
  CLOSED_REQUEST_STATUSES,
  type ConversationContext,
  type ConversationContextRow,
  type ConversationHistory,
  type ConversationParticipant,
  type ConversationSummary,
  type ConversationSummaryRow,
  type MessageItem,
  type MessageRow,
  type SendMessageInput,
} from "./messages.types";

function formatTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function parseRequestId(rawId: number): number {
  if (!Number.isInteger(rawId) || rawId <= 0) {
    throw new ApiError(400, "Invalid donation request ID.");
  }
  return rawId;
}

function isRequestClosed(status: ConversationContextRow["request_status"]): boolean {
  return CLOSED_REQUEST_STATUSES.includes(status);
}

function resolveCounterpart(
  row: ConversationContextRow,
  userId: number
): ConversationParticipant {
  if (row.business_user_id === userId) {
    return {
      userId: row.organization_user_id,
      role: "receiving_organization",
      name: row.organization_name,
      contactName: row.organization_contact_name,
    };
  }

  return {
    userId: row.business_user_id,
    role: "business",
    name: row.business_name,
    contactName: row.business_contact_name,
  };
}

function mapConversationContext(
  row: ConversationContextRow,
  userId: number
): ConversationContext {
  return {
    requestId: row.request_id,
    listingId: row.listing_id,
    foodName: row.food_name,
    requestedQuantity: Number(row.requested_quantity),
    unit: row.unit_symbol,
    requestStatus: row.request_status,
    listingStatus: row.listing_status,
    isClosed: isRequestClosed(row.request_status),
    submittedAt: formatTimestamp(row.submitted_at),
    updatedAt: formatTimestamp(row.updated_at),
    business: {
      businessId: row.business_id,
      userId: row.business_user_id,
      name: row.business_name,
      contactName: row.business_contact_name,
    },
    organization: {
      receivingOrganizationId: row.receiving_organization_id,
      userId: row.organization_user_id,
      name: row.organization_name,
      contactName: row.organization_contact_name,
    },
    counterpart: resolveCounterpart(row, userId),
    messageCount: Number(row.message_count),
    lastMessageAt: row.last_message_at
      ? formatTimestamp(row.last_message_at)
      : null,
  };
}

function mapConversationSummary(
  row: ConversationSummaryRow,
  userId: number
): ConversationSummary {
  const hasLastMessage =
    row.last_message_id !== null &&
    row.last_message_sender_user_id !== null &&
    row.last_message_content !== null &&
    row.last_message_at !== null;

  return {
    ...mapConversationContext(row, userId),
    unreadMessageCount: Number(row.unread_message_count),
    lastMessage: hasLastMessage
      ? {
          id: row.last_message_id!,
          senderUserId: row.last_message_sender_user_id!,
          content: row.last_message_content!,
          sentAt: formatTimestamp(row.last_message_at!),
        }
      : null,
  };
}

function mapMessage(row: MessageRow): MessageItem {
  return {
    id: row.message_id,
    requestId: row.request_id,
    senderUserId: row.sender_user_id,
    receiverUserId: row.receiver_user_id,
    content: row.message_content,
    sentAt: formatTimestamp(row.sent_at),
  };
}

function assertParticipant(row: ConversationContextRow, userId: number): void {
  const isParticipant =
    row.business_user_id === userId || row.organization_user_id === userId;

  if (!isParticipant) {
    throw new ApiError(
      403,
      "You do not have permission to access this conversation."
    );
  }
}

function assertConversationOpen(row: ConversationContextRow): void {
  if (isRequestClosed(row.request_status)) {
    throw new ApiError(
      409,
      `This conversation is closed because the donation request status is "${row.request_status}".`
    );
  }
}

export const messagesService = {
  /**
   * Lists all request-based conversations belonging to the authenticated
   * Business or Receiving Organization user.
   */
  async listConversations(userId: number): Promise<ConversationSummary[]> {
    const rows = await messagesRepository.listConversationsForUser(userId);
    return rows.map((row) => mapConversationSummary(row, userId));
  },

  /**
   * Opens (or retrieves) the conversation thread anchored to a donation
   * request ID and enforces that the caller is one of its two participants.
   */
  async openConversation(
    requestId: number,
    userId: number
  ): Promise<ConversationContext> {
    const validRequestId = parseRequestId(requestId);
    const row =
      await messagesRepository.findConversationByRequestId(validRequestId);

    if (!row) {
      throw new ApiError(404, "Donation request not found.");
    }

    assertParticipant(row, userId);

    return mapConversationContext(row, userId);
  },

  /**
   * Sends a message within a donation request conversation.
   * The receiver is always derived from the request's other participant.
   */
  async sendMessage(
    requestId: number,
    senderUserId: number,
    input: SendMessageInput
  ): Promise<MessageItem> {
    const validRequestId = parseRequestId(requestId);
    const content = (input.messageContent ?? "").trim();

    if (!content) {
      throw new ApiError(400, "Message content cannot be empty.");
    }

    const row =
      await messagesRepository.findConversationByRequestId(validRequestId);

    if (!row) {
      throw new ApiError(404, "Donation request not found.");
    }

    assertParticipant(row, senderUserId);
    assertConversationOpen(row);

    const receiverUserId =
      row.business_user_id === senderUserId
        ? row.organization_user_id
        : row.business_user_id;

    const created = await messagesRepository.createMessage({
      requestId: validRequestId,
      senderUserId,
      receiverUserId,
      messageContent: content,
    });

    return mapMessage(created);
  },

  /**
   * Retrieves the conversation context and all non-deleted messages for a
   * donation request, ordered chronologically.
   */
  async getConversationHistory(
    requestId: number,
    userId: number
  ): Promise<ConversationHistory> {
    const validRequestId = parseRequestId(requestId);
    const row =
      await messagesRepository.findConversationByRequestId(validRequestId);

    if (!row) {
      throw new ApiError(404, "Donation request not found.");
    }

    assertParticipant(row, userId);

    const messages =
      await messagesRepository.listMessagesByRequestId(validRequestId);
    const lastReadMessageId = messages.reduce(
      (latestId, message) => Math.max(latestId, message.message_id),
      0
    );
    if (lastReadMessageId > 0) {
      await messagesRepository.markConversationRead(
        validRequestId,
        userId,
        lastReadMessageId
      );
    }

    return {
      conversation: mapConversationContext(row, userId),
      messages: messages.map(mapMessage),
    };
  },
};
