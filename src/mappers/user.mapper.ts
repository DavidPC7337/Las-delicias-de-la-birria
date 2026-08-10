import type { UserDTO } from "../dtos/user.dto";

export const toUserDTO = (user: {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: string;
  estaActivo: boolean | null;
  debeCambiarContrasena?: boolean | null;
}): UserDTO => {
  return {
    id: user.idUsuario,
    nombre: user.nombre,
    correo: user.correo,
    rol: user.rol,
    estaActivo: user.estaActivo === true,
    debeCambiarContrasena: user.debeCambiarContrasena === true,
  };
};
