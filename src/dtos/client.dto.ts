export type ClientDTO = {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  nombreCompleto: string;
  correo: string;
  telefono: string;
  estaActivo: boolean;
  createDate: string;
};
