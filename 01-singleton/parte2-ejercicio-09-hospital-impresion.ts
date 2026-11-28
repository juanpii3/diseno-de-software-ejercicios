export type SectorImpresion = "RECEPCION" | "FACTURACION" | "ARCHIVO";

export interface DocumentoImpresion {
  readonly id: string;
  readonly nombre: string;
  readonly sector: SectorImpresion;
  readonly paginas: number;
}

export class ColaImpresionAdministrativa {
  private static instancia: ColaImpresionAdministrativa;
  private static lockInstancia: boolean = false;
  private lockCola: boolean = false;
  private readonly cola: DocumentoImpresion[] = [];
  private readonly procesados: DocumentoImpresion[] = [];

  private constructor() {}

  private static async esperarLock(esInstancia: boolean): Promise<void> {
    if (esInstancia) {
      while (ColaImpresionAdministrativa.lockInstancia) {
        await new Promise((r) => setTimeout(r, 1));
      }
      ColaImpresionAdministrativa.lockInstancia = true;
    }
  }

  private static liberarLockInstancia(): void {
    ColaImpresionAdministrativa.lockInstancia = false;
  }

  public static async obtenerInstancia(): Promise<ColaImpresionAdministrativa> {
    if (ColaImpresionAdministrativa.instancia) {
      return ColaImpresionAdministrativa.instancia;
    }
    await ColaImpresionAdministrativa.esperarLock(true);
    try {
      if (!ColaImpresionAdministrativa.instancia) {
        ColaImpresionAdministrativa.instancia = new ColaImpresionAdministrativa();
      }
      return ColaImpresionAdministrativa.instancia;
    } finally {
      ColaImpresionAdministrativa.liberarLockInstancia();
    }
  }

  private async lockOperacionCola(): Promise<void> {
    while (this.lockCola) {
      await new Promise((r) => setTimeout(r, 1));
    }
    this.lockCola = true;
  }

  private unlockOperacionCola(): void {
    this.lockCola = false;
  }

  public async encolarDocumento(doc: DocumentoImpresion): Promise<void> {
    await this.lockOperacionCola();
    try {
      this.cola.push(Object.freeze({ ...doc }));
    } finally {
      this.unlockOperacionCola();
    }
  }

  public async procesarSiguiente(): Promise<DocumentoImpresion | null> {
    await this.lockOperacionCola();
    try {
      const doc = this.cola.shift();
      if (!doc) {
        return null;
      }
      this.procesados.push(doc);
      console.log(`[IMPRESORA] Impreso ${doc.id} (${doc.nombre}) - ${doc.paginas} págs [${doc.sector}]`);
      return doc;
    } finally {
      this.unlockOperacionCola();
    }
  }

  public emitirInformeProcesados(): readonly DocumentoImpresion[] {
    return this.procesados.map((d) => Object.freeze({ ...d }));
  }
}
