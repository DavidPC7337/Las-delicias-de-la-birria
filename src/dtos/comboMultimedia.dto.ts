export type ComboMultimediaDTO = {
  idComboMultimedia: number;
  idCombo: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};
