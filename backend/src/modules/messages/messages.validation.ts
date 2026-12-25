import { z } from "zod";

export const MAX_MESSAGE_LENGTH = 2000;

export const sendMessageSchema = z
  .object({
    messageContent: z
      .string({ message: "Message content must be a string." })
      .trim()
      .min(1, "Message content cannot be empty.")
      .max(
        MAX_MESSAGE_LENGTH,
        `Message content must be at most ${MAX_MESSAGE_LENGTH} characters.`
      ),
  })
  .strict();

export type SendMessageBody = z.infer<typeof sendMessageSchema>;
