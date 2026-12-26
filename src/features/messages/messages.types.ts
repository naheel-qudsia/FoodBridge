import type { UserRole } from "../../types/user.types";

export interface ChatMessage {
  id: number;
  requestId: number;
  senderId: number;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface SendMessagePayload {
  requestId: number;
  body: string;
}
