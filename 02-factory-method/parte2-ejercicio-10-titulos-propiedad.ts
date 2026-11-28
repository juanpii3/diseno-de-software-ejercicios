export interface SolicitudTituloPropiedad {
  readonly jurisdiccion: string;
  readonly matriculaCatastral: string;
  readonly titularDocumento: string;
  readonly escribanoMatricula: string;
  readonly claveNotarial: string;
}

export interface TituloPropiedadElectronico {
  readonly jurisdiccion: string;
  readonly numeroEscritura: string;
  readonly codigoValidacionNotarial: string;
  readonly firmaDigital: string;
  readonly documentoOficial: string;
}

export class TituloPropiedadJurisdiccionA implements TituloPropiedadElectronico {
  public readonly jurisdiccion = "JUR-A";

  constructor(
    public readonly numeroEscritura: string,
    public readonly codigoValidacionNotarial: string,
    public readonly firmaDigital: string,
    public readonly documentoOficial: string
  ) {}
}

export class TituloPropiedadJurisdiccionB implements TituloPropiedadElectronico {
  public readonly jurisdiccion = "JUR-B";

  constructor(
    public readonly numeroEscritura: string,
    public readonly codigoValidacionNotarial: string,
    public readonly firmaDigital: string,
    public readonly documentoOficial: string
  ) {}
}

export abstract class FactoriaTituloPropiedad {
  private correlativoEscritura = 0;
  private lockEmision = false;

  public abstract getJurisdiccion(): string;
  protected abstract validarNormativaJurisdiccion(solicitud: SolicitudTituloPropiedad): void;
  protected abstract instanciarTitulo(datos: {
    numeroEscritura: string;
    codigoValidacionNotarial: string;
    firmaDigital: string;
    documentoOficial: string;
  }): TituloPropiedadElectronico;

  private async adquirirLock(): Promise<void> {
    while (this.lockEmision) {
      await new Promise((r) => setTimeout(r, 1));
    }
    this.lockEmision = true;
  }

  private liberarLock(): void {
    this.lockEmision = false;
  }

  private validarContextoBase(solicitud: SolicitudTituloPropiedad): void {
    if (solicitud.jurisdiccion.trim().toUpperCase() !== this.getJurisdiccion()) {
      throw new Error(
        `Jurisdicción inválida: se esperaba ${this.getJurisdiccion()} y se recibió ${solicitud.jurisdiccion}.`
      );
    }
    if (
      !solicitud.matriculaCatastral.trim() ||
      !solicitud.titularDocumento.trim() ||
      !solicitud.escribanoMatricula.trim()
    ) {
      throw new Error(
        "Matrícula catastral, documento del titular y matrícula del escribano son obligatorios."
      );
    }
    if (!solicitud.claveNotarial || solicitud.claveNotarial.trim().length < 10) {
      throw new Error("Clave notarial inválida o insuficiente para firma digital.");
    }
  }

  private generarFirmaDigital(payload: string, clave: string): string {
    let hash = 0x811c9dc5;
    const texto = `${payload}::${clave}`;
    for (let i = 0; i < texto.length; i++) {
      hash ^= texto.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return `FIRM-${(hash >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;
  }

  public async emitirTitulo(
    solicitud: SolicitudTituloPropiedad
  ): Promise<TituloPropiedadElectronico> {
    this.validarContextoBase(solicitud);
    this.validarNormativaJurisdiccion(solicitud);

    await this.adquirirLock();
    try {
      this.correlativoEscritura += 1;
      const numeroEscritura = `${this.getJurisdiccion()}-ESC-${String(this.correlativoEscritura).padStart(6, "0")}`;
      const codigoValidacionNotarial = `CVN-${this.getJurisdiccion()}-${Date.now()}-${this.correlativoEscritura}`;
      const firmaDigital = this.generarFirmaDigital(
        `${numeroEscritura}|${solicitud.matriculaCatastral}|${solicitud.titularDocumento}`,
        solicitud.claveNotarial
      );
      const documentoOficial = `<TituloPropiedad jurisdiccion="${this.getJurisdiccion()}"><Escritura>${numeroEscritura}</Escritura><Catastro>${solicitud.matriculaCatastral}</Catastro><Titular>${solicitud.titularDocumento}</Titular><Escribano>${solicitud.escribanoMatricula}</Escribano><Validacion>${codigoValidacionNotarial}</Validacion><Firma>${firmaDigital}</Firma></TituloPropiedad>`;

      return Object.freeze(
        this.instanciarTitulo({
          numeroEscritura,
          codigoValidacionNotarial,
          firmaDigital,
          documentoOficial,
        })
      );
    } finally {
      this.liberarLock();
    }
  }
}

export class FactoriaTituloJurisdiccionA extends FactoriaTituloPropiedad {
  public getJurisdiccion(): string {
    return "JUR-A";
  }

  protected validarNormativaJurisdiccion(solicitud: SolicitudTituloPropiedad): void {
    if (!/^CAT-[A-Z0-9]{6,}$/.test(solicitud.matriculaCatastral.trim().toUpperCase())) {
      throw new Error("En JUR-A, la matrícula catastral debe tener formato CAT-XXXXXX.");
    }
  }

  protected instanciarTitulo(datos: {
    numeroEscritura: string;
    codigoValidacionNotarial: string;
    firmaDigital: string;
    documentoOficial: string;
  }): TituloPropiedadElectronico {
    return new TituloPropiedadJurisdiccionA(
      datos.numeroEscritura,
      datos.codigoValidacionNotarial,
      datos.firmaDigital,
      datos.documentoOficial
    );
  }
}

export class FactoriaTituloJurisdiccionB extends FactoriaTituloPropiedad {
  public getJurisdiccion(): string {
    return "JUR-B";
  }

  protected validarNormativaJurisdiccion(solicitud: SolicitudTituloPropiedad): void {
    if (!/^REG-\d{8}$/.test(solicitud.matriculaCatastral.trim().toUpperCase())) {
      throw new Error("En JUR-B, la matrícula catastral debe tener formato REG-12345678.");
    }
  }

  protected instanciarTitulo(datos: {
    numeroEscritura: string;
    codigoValidacionNotarial: string;
    firmaDigital: string;
    documentoOficial: string;
  }): TituloPropiedadElectronico {
    return new TituloPropiedadJurisdiccionB(
      datos.numeroEscritura,
      datos.codigoValidacionNotarial,
      datos.firmaDigital,
      datos.documentoOficial
    );
  }
}
