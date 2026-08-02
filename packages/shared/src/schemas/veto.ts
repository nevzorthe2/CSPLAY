import { z } from "zod";
import { VetoActionType } from "../enums";

export const submitVetoActionSchema = z.object({
  vetoSessionId: z.string().uuid(),
  type: z.nativeEnum(VetoActionType),
  map: z.string(),
});
export type SubmitVetoActionInput = z.infer<typeof submitVetoActionSchema>;
