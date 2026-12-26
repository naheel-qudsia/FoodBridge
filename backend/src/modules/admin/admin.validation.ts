import { z } from "zod";

export const updateAccountStatusSchema = z.object({
  status: z.enum(["active", "deactivated"]),
});