export interface SolicitudComprobanteFiscal {
  readonly jurisdiccion: string;
  readonly emisorIdFiscal: string;
  readonly receptorIdFiscal: string;
  readonly importeNeto: number;
  readonly claveFirma: string;
}

export interface ComprobanteFiscalElectronico {
  readonly jurisdiccion: string;
  readonly numeroComprobante: string;
  readonly codigoAutorizacion: string;
  readonly selloDigital: string;
  readonly xmlFirmado: string;
  readonly importeTotal: number;
}

export class ComprobanteFiscalAR implements ComprobanteFiscalElectronico {
  public readonly jurisdiccion = "AR";

  constructor(
    public readonly numeroComprobante: string,
    public readonly codigoAutorizacion: string,
    public readonly selloDigital: string,
    public readonly xmlFirmado: string,
    public readonly importeTotal: number
  ) {}
}

export class ComprobanteFiscalUY implements ComprobanteFiscalElectronico {
  public readonly jurisdiccion = "UY";

  constructor(
    public readonly numeroComprobante: string,
    public readonly codigoAutorizacion: string,
    public readonly selloDigital: string,
    public readonly xmlFirmado: string,
    public readonly importeTotal: number
  ) {}
}

export abstract class FactoriaComprobanteFiscal {
  private correlativo = 0;
  private lockEmision = false;

  public abstract getJurisdiccion(): string;
  protected abstract calcularImpuesto(importeNeto: number): number;
  protected abstract validarReglasJurisdiccion(solicitud: SolicitudComprobanteFiscal): void;
  protected abstract instanciarComprobante(datos: {
    numeroComprobante: string;
    codigoAutorizacion: string;
    selloDigital: string;
    xmlFirmado: string;
    importeTotal: number;
  }): ComprobanteFiscalElectronico;

  private async adquirirLock(): Promise<void> {
    while (this.lockEmision) {
      await new Promise((r) => setTimeout(r, 1));
    }
    this.lockEmision = true;
  }

  private liberarLock(): void {
    this.lockEmision = false;
  }

  private validarBase(solicitud: SolicitudComprobanteFiscal): void {
    if (solicitud.jurisdiccion.trim().toUpperCase() !== this.getJurisdiccion()) {
      throw new Error(
        `Jurisdicción incompatible: se esperaba ${this.getJurisdiccion()} y llegó ${solicitud.jurisdiccion}.`
      );
    }
    if (!solicitud.emisorIdFiscal.trim() || !solicitud.receptorIdFiscal.trim()) {
      throw new Error("Los identificadores fiscales de emisor y receptor son obligatorios.");
    }
    if (!Number.isFinite(solicitud.importeNeto) || solicitud.importeNeto <= 0) {
      throw new Error("El importe neto debe ser mayor que cero.");
    }
    if (!solicitud.claveFirma || solicitud.claveFirma.trim().length < 8) {
      throw new Error("Clave de firma inválida o insuficiente.");
    }
  }

  private generarSello(cadena: string, clave: string): string {
    let hash = 2166136261;
    const entrada = `${cadena}|${clave}`;
    for (let i = 0; i < entrada.length; i++) {
      hash ^= entrada.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `SIG-${(hash >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;
  }

  public async emitirComprobante(
    solicitud: SolicitudComprobanteFiscal
  ): Promise<ComprobanteFiscalElectronico> {
    this.validarBase(solicitud);
    this.validarReglasJurisdiccion(solicitud);

    await this.adquirirLock();
    try {
      this.correlativo += 1;
      const numeroComprobante = `${this.getJurisdiccion()}-FC-${String(this.correlativo).padStart(6, "0")}`;
      const impuesto = this.calcularImpuesto(solicitud.importeNeto);
      const importeTotal = Number((solicitud.importeNeto + impuesto).toFixed(2));
      const codigoAutorizacion = `CAE-${this.getJurisdiccion()}-${Date.now()}-${this.correlativo}`;
      const selloDigital = this.generarSello(
        `${numeroComprobante}|${solicitud.emisorIdFiscal}|${importeTotal}`,
        solicitud.claveFirma
      );
      const xmlFirmado = `<ComprobanteJurisdiccion pais="${this.getJurisdiccion()}"><Numero>${numeroComprobante}</Numero><Emisor>${solicitud.emisorIdFiscal}</Emisor><Receptor>${solicitud.receptorIdFiscal}</Receptor><Total>${importeTotal}</Total><CAE>${codigoAutorizacion}</CAE><Firma>${selloDigital}</Firma></ComprobanteJurisdiccion>`;

      return Object.freeze(
        this.instanciarComprobante({
          numeroComprobante,
          codigoAutorizacion,
          selloDigital,
          xmlFirmado,
          importeTotal,
        })
      );
    } finally {
      this.liberarLock();
    }
  }
}

export class FactoriaComprobanteAR extends FactoriaComprobanteFiscal {
  public getJurisdiccion(): string {
    return "AR";
  }

  protected validarReglasJurisdiccion(solicitud: SolicitudComprobanteFiscal): void {
    const cuitRegex = /^\d{11}$/;
    if (!cuitRegex.test(solicitud.emisorIdFiscal.trim()) || !cuitRegex.test(solicitud.receptorIdFiscal.trim())) {
      throw new Error("En AR, emisorIdFiscal y receptorIdFiscal deben ser CUIT de 11 dígitos.");
    }
  }

  protected calcularImpuesto(importeNeto: number): number {
    return Number((importeNeto * 0.21).toFixed(2));
  }

  protected instanciarComprobante(datos: {
    numeroComprobante: string;
    codigoAutorizacion: string;
    selloDigital: string;
    xmlFirmado: string;
    importeTotal: number;
  }): ComprobanteFiscalElectronico {
    return new ComprobanteFiscalAR(
      datos.numeroComprobante,
      datos.codigoAutorizacion,
      datos.selloDigital,
      datos.xmlFirmado,
      datos.importeTotal
    );
  }
}

export class FactoriaComprobanteUY extends FactoriaComprobanteFiscal {
  public getJurisdiccion(): string {
    return "UY";
  }

  protected validarReglasJurisdiccion(solicitud: SolicitudComprobanteFiscal): void {
    const rutRegex = /^\d{12}$/;
    if (!rutRegex.test(solicitud.emisorIdFiscal.trim()) || !rutRegex.test(solicitud.receptorIdFiscal.trim())) {
      throw new Error("En UY, emisorIdFiscal y receptorIdFiscal deben ser RUT de 12 dígitos.");
    }
  }

  protected calcularImpuesto(importeNeto: number): number {
    return Number((importeNeto * 0.22).toFixed(2));
  }

  protected instanciarComprobante(datos: {
    numeroComprobante: string;
    codigoAutorizacion: string;
    selloDigital: string;
    xmlFirmado: string;
    importeTotal: number;
  }): ComprobanteFiscalElectronico {
    return new ComprobanteFiscalUY(
      datos.numeroComprobante,
      datos.codigoAutorizacion,
      datos.selloDigital,
      datos.xmlFirmado,
      datos.importeTotal
    );
  }
}
