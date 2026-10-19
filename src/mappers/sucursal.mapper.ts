import type { SucursalDTO } from "../dtos/sucursal.dto";
import type { SucursalMultimediaDTO } from "../dtos/sucursalMultimedia.dto";

export type SucursalMultimediaRow = {
  idSucursalMultimedia: number;
  idSucursal: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean | null;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: bigint | null;
};

export type SucursalRow = {
  idSucursal: number;
  idEmpresa: number;
  nombre: string;
  whatsapp: string;
  calle: string;
  colonia: string;
  codigoPostal: string;
  urlMaps: string | null;
  estaActiva: boolean;
  tiempoPreparacionMin: number;
  minutosPorPedidoEnCola: number;
  createDate: Date;
  createUserId: number;
  updateDate: Date;
  updateUserId: number;
  rowId: bigint | null;
  empresas?: { nombreComercial: string } | null;
  multimedia?: SucursalMultimediaRow[];
};

const toMultimediaDTO = (mm: SucursalMultimediaRow): SucursalMultimediaDTO => ({
  idSucursalMultimedia: Number(mm.idSucursalMultimedia),
  idSucursal: Number(mm.idSucursal),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

export const toSucursalDTO = (sucursal: SucursalRow): SucursalDTO => {
  const multimediaList = sucursal.multimedia ?? [];

  return {
    idSucursal: Number(sucursal.idSucursal),
    idEmpresa: Number(sucursal.idEmpresa),
    nombreEmpresa: sucursal.empresas?.nombreComercial ?? "",
    nombre: sucursal.nombre,
    whatsapp: sucursal.whatsapp,
    calle: sucursal.calle,
    colonia: sucursal.colonia,
    codigoPostal: sucursal.codigoPostal,
    urlMaps: sucursal.urlMaps ?? null,
    estaActiva: sucursal.estaActiva,
    tiempoPreparacionMin: Number(sucursal.tiempoPreparacionMin),
    minutosPorPedidoEnCola: Number(sucursal.minutosPorPedidoEnCola),
    multimedia: multimediaList.map(toMultimediaDTO),
  };
};
