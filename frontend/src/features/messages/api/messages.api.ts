import { apiRequest } from "../../../lib/api/client";
import type { ApiSuccessPayload } from "../../../types/api.types";
import type {
  ConversationContext,
  ConversationHistory,
  ConversationSummary,
  MessageItem,
  SendMessagePayload,
} from "../messages.types";

/**
 * List donation-request conversations the signed-in user participates in.
 * GET /api/messages/conversations
 */
export async function listConversationsApi(): Promise<ConversationSummary[]> {
  const response = await apiRequest<ApiSuccessPayload<ConversationSummary[]>>(
    "/messages/conversations"
  );
  return response.data;
}

/**
 * Open the conversation thread anchored to a specific donation request ID.
 * GET /api/messages/requests/:requestId
 */
export async function openConversationApi(
  requestId: number
): Promise<ConversationContext> {
  const response = await apiRequest<ApiSuccessPayload<ConversationContext>>(
    `/messages/requests/${requestId}`
  );
  return response.data;
}

/**
 * Retrieve the conversation context and full chronological message history.
 * GET /api/messages/requests/:requestId/messages
 */
export async function getConversationHistoryApi(
  requestId: number
): Promise<ConversationHistory> {
  const response = await apiRequest<ApiSuccessPayload<ConversationHistory>>(
    `/messages/requests/${requestId}/messages`
  );
  return response.data;
}

/**
 * Send a message within the donation request conversation.
 * POST /api/messages/requests/:requestId
 */
export async function sendMessageApi(
  requestId: number,
  payload: SendMessagePayload
): Promise<MessageItem> {
  const response = await apiRequest<ApiSuccessPayload<MessageItem>>(
    `/messages/requests/${requestId}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return response.data;
}
