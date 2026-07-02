import type { EmpresaDTO } from "../dtos/empresa.dto";
import type { SucursalDTO } from "../dtos/sucursal.dto";
import { toSucursalDTO } from "./sucursal.mapper";

export const toEmpresaDTO = (empresa: any): EmpresaDTO => {
  const sucursalesList: any[] = empresa.sucursales ?? [];

  return {
    idEmpresa: Number(empresa.idEmpresa),
    nombreComercial: empresa.nombreComercial,
    razonSocial: empresa.razonSocial ?? null,
    rfc: empresa.rfc ?? null,
    whatsapp: empresa.whatsapp,
    domicilioFiscal: empresa.domicilioFiscal ?? null,
    createDate: empresa.createDate,
    updateDate: empresa.updateDate,
    sucursales: sucursalesList.length > 0
      ? sucursalesList.map(toSucursalDTO)
      : undefined,
  };
};
