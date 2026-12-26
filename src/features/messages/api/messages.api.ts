import { apiRequest, isUsingMockApi, mockMutations, mockStore } from "../../../lib/api/client";
import type { UserAccount } from "../../../types/user.types";
import type { ChatMessage, SendMessagePayload } from "../messages.types";

export async function listMessagesByRequestApi(requestId: number): Promise<ChatMessage[]> {
  if (isUsingMockApi()) {
    return mockStore.messages.filter((m) => m.requestId === requestId);
  }
  const res = await apiRequest<{ data: ChatMessage[] }>(`/requests/${requestId}/messages`);
  return res.data;
}

export async function listAllMessagesAdminApi(): Promise<ChatMessage[]> {
  if (isUsingMockApi()) return mockStore.messages;
  const res = await apiRequest<{ data: ChatMessage[] }>("/admin/messages");
  return res.data;
}

export async function sendMessageApi(
  sender: UserAccount,
  payload: SendMessagePayload
): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.sendMessage(payload.requestId, sender, payload.body);
    return;
  }
  await apiRequest(`/requests/${payload.requestId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body: payload.body }),
  });
}
