import type { z } from "zod/v4";
import type {
  changePasswordSchema,
  createUserSchema,
  updateUserSchema,
} from "../schemas/userSchema";

export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type ChangeUserPassword = z.infer<typeof changePasswordSchema>;
