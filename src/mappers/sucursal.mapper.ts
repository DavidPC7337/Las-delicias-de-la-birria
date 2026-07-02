import type { SucursalDTO } from "../dtos/sucursal.dto";
import type { SucursalMultimediaDTO } from "../dtos/sucursalMultimedia.dto";

const toMultimediaDTO = (mm: any): SucursalMultimediaDTO => ({
  idSucursalMultimedia: Number(mm.idSucursalMultimedia),
  idSucursal: Number(mm.idSucursal),
  nombre: mm.nombre,
  descripcion: mm.descripcion ?? null,
  tipoArchivo: mm.tipoArchivo,
  urlRecurso: mm.urlRecurso,
  altText: mm.altText ?? null,
  esPrincipal: mm.esPrincipal ?? false,
});

export const toSucursalDTO = (sucursal: any): SucursalDTO => {
  const multimediaList: any[] = sucursal.multimedia ?? [];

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
    multimedia: multimediaList.map(toMultimediaDTO),
  };
};
