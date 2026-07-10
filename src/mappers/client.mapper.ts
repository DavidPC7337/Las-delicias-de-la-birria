import type { ClientDTO } from "../dtos/client.dto";

export const toClientDTO = (client: {
  idCliente: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  correo: string;
  telefono: string;
  estaActivo: boolean;
  createDate: Date | string;
}): ClientDTO => {
  return {
    id: client.idCliente,
    nombre: client.nombre,
    apellidoPaterno: client.apellidoPaterno,
    apellidoMaterno: client.apellidoMaterno ?? null,
    nombreCompleto: [client.nombre, client.apellidoPaterno, client.apellidoMaterno]
      .filter(Boolean)
      .join(" "),
    correo: client.correo,
    telefono: client.telefono,
    estaActivo: client.estaActivo,
    createDate: String(client.createDate),
  };
};
