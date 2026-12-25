import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { messagesService } from "./messages.service";

export const messagesController = {
  async listConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const conversations = await messagesService.listConversations(
        req.user!.id
      );
      return sendSuccess(res, conversations);
    } catch (error) {
      return next(error);
    }
  },

  async openConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await messagesService.openConversation(
        Number(req.params.requestId),
        req.user!.id
      );
      return sendSuccess(res, conversation);
    } catch (error) {
      return next(error);
    }
  },

  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const message = await messagesService.sendMessage(
        Number(req.params.requestId),
        req.user!.id,
        req.body
      );
      return sendSuccess(res, message, 201, "Message sent.");
    } catch (error) {
      return next(error);
    }
  },

  async getConversationHistory(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const history = await messagesService.getConversationHistory(
        Number(req.params.requestId),
        req.user!.id
      );
      return sendSuccess(res, history);
    } catch (error) {
      return next(error);
    }
  },
};
