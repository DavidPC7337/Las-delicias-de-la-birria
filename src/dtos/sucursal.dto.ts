import type { SucursalMultimediaDTO } from "./sucursalMultimedia.dto";

export type SucursalDTO = {
  idSucursal: number;
  idEmpresa: number;
  nombreEmpresa: string;
  nombre: string;
  whatsapp: string;
  calle: string;
  colonia: string;
  codigoPostal: string;
  urlMaps: string | null;
  estaActiva: boolean;
  tiempoPreparacionMin: number;
  minutosPorPedidoEnCola: number;
  multimedia: SucursalMultimediaDTO[];
};
