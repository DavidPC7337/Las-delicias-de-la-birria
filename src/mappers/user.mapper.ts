import type { UserDTO } from "../dtos/user.dto";

export const toUserDTO = (user: any): UserDTO => {
  return {
    id: user.idUsuario,
    nombre: user.nombre,
    correo: user.correo,
    rol: user.rol,
    estaActivo: user.estaActivo === true,
  };
};
