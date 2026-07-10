import type { EmpresaDTO } from "../dtos/empresa.dto";
import { toSucursalDTO } from "./sucursal.mapper";
import type { SucursalMultimediaRow, SucursalRow } from "./sucursal.mapper";

type EmpresaRow = {
  idEmpresa: number;
  nombreComercial: string;
  razonSocial: string | null;
  rfc: string | null;
  whatsapp: string;
  domicilioFiscal: string | null;
  createDate: Date | string;
  updateDate: Date | string;
  sucursales?: SucursalRow[];
};

export const toEmpresaDTO = (empresa: EmpresaRow): EmpresaDTO => {
  const sucursalesList = empresa.sucursales ?? [];

  return {
    idEmpresa: Number(empresa.idEmpresa),
    nombreComercial: empresa.nombreComercial,
    razonSocial: empresa.razonSocial ?? null,
    rfc: empresa.rfc ?? null,
    whatsapp: empresa.whatsapp,
    domicilioFiscal: empresa.domicilioFiscal ?? null,
    createDate: String(empresa.createDate),
    updateDate: String(empresa.updateDate),
    sucursales: sucursalesList.length > 0
      ? sucursalesList.map(toSucursalDTO)
      : undefined,
  };
};
