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

// export type ClientMeDTO = {
//   id: number;
//   nombre: string;
//   apellidoPaterno: string;
//   apellidoMaterno?: string;
//   telefono: string;
//   correo: string;
//   direcciones: AddressDTO[];
// };
