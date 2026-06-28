export type AddressDTO = {
  idDireccion: number;
  aliasDireccion?: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior?: string | null;
  colonia: string;
  codigoPostal: string;
  referencias?: string | null;
  urlMaps?: string | null;
  esPrincipal: boolean;
};
