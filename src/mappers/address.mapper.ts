import type { AddressDTO } from "../dtos/address.dto";

export const mapAddress = (addr: any): AddressDTO => {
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
