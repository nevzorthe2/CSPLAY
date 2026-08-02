import { z } from "zod";

export const changeNameSchema = z.object({
  newName: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_\-\s]+$/, "Only letters, numbers, spaces, - and _ are allowed"),
});
export type ChangeNameInput = z.infer<typeof changeNameSchema>;
