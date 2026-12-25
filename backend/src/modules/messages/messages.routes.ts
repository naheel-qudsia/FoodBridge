import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { messagesController } from "./messages.controller";
import { sendMessageSchema } from "./messages.validation";

export const messagesRouter = Router();

// All participant messaging routes require an active Business or Receiving Organization.
// Admin monitoring is intentionally separated into read-only admin routes.
messagesRouter.use(authenticate, authorize("business", "receiving_organization"));

// GET /api/messages/conversations
// List donation-request conversations the signed-in user participates in.
messagesRouter.get("/conversations", messagesController.listConversations);

// GET /api/messages/requests/:requestId
// Open the conversation thread anchored to a specific donation request ID.
messagesRouter.get(
  "/requests/:requestId",
  messagesController.openConversation
);

// GET /api/messages/requests/:requestId/messages
// Retrieve the conversation context and full message history for a request.
messagesRouter.get(
  "/requests/:requestId/messages",
  messagesController.getConversationHistory
);

// POST /api/messages/requests/:requestId
// Send a message within the donation request conversation.
messagesRouter.post(
  "/requests/:requestId",
  validate(sendMessageSchema),
  messagesController.sendMessage
);
