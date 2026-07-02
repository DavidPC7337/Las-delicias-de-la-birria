import type { AuthType } from "../types/authTypes";
export const roleMiddleware = (
  user: AuthType,
  rolesPermitidos: string[],
) => {
  return "rol" in user && rolesPermitidos.includes(user.rol);
};
