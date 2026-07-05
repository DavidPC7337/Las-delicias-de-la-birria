import type { AddressDTO } from "../dtos/address.dto";

export const mapAddress = (addr: {
  idDireccion: number;
  aliasDireccion: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  referencias: string | null;
  urlMaps: string | null;
  esPrincipal: boolean;
}): AddressDTO => {
  return {
    idDireccion: addr.idDireccion,
    aliasDireccion: addr.aliasDireccion,
    calle: addr.calle,
    numeroExterior: addr.numeroExterior,
    numeroInterior: addr.numeroInterior,
    colonia: addr.colonia,
    codigoPostal: addr.codigoPostal,
    referencias: addr.referencias,
    urlMaps: addr.urlMaps,
    esPrincipal: addr.esPrincipal,
  };
};
