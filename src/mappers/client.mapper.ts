import type { ClientDTO } from "../dtos/client.dto";

export const toClientDTO = (client: any): ClientDTO => {
  return {
    id: client.idCliente,
    nombre: client.nombre,
    correo: client.correo,
    estaActivo: client.estaActivo,
  };
};
