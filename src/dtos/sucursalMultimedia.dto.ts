export type SucursalMultimediaDTO = {
  idSucursalMultimedia: number;
  idSucursal: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};
