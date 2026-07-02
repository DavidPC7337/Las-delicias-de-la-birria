import type { SucursalDTO } from "./sucursal.dto";

export type EmpresaDTO = {
  idEmpresa: number;
  nombreComercial: string;
  razonSocial: string | null;
  rfc: string | null;
  whatsapp: string;
  domicilioFiscal: string | null;
  createDate: string;
  updateDate: string;
  sucursales?: SucursalDTO[];
};
