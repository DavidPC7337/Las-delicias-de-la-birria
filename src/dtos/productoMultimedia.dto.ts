export type ProductoMultimediaDTO = {
  idProductoMultimedia: number;
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};
