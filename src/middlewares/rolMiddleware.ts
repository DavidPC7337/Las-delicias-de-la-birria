import type { AuthType } from "../types/authTypes";
export const roleMiddleware = (
  user: AuthType,
  rolesPermitidos: AuthType["rol"][],
) => {
  return rolesPermitidos.includes(user.rol);
};
