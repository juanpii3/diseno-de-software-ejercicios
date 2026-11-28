export interface TrabajoImpresion {
  id: number;
  nombreArchivo: string;
  autor: string;
  encoladoEn: string;
}

export class ColaImpresion {
  private static instancia: ColaImpresion;
  private readonly cola: TrabajoImpresion[] = [];
  private bloqueada: boolean = false;
  private contadorId: number = 1;

  private constructor() {}

  public static obtenerInstancia(): ColaImpresion {
    if (!ColaImpresion.instancia) {
      ColaImpresion.instancia = new ColaImpresion();
    }
    return ColaImpresion.instancia;
  }

  private async adquirirLock(): Promise<void> {
    while (this.bloqueada) {
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    this.bloqueada = true;
  }

  private liberarLock(): void {
    this.bloqueada = false;
  }

  public async encolar(nombreArchivo: string, autor: string): Promise<TrabajoImpresion> {
    await this.adquirirLock();
    try {
      const trabajo: TrabajoImpresion = {
        id: this.contadorId++,
        nombreArchivo,
        autor,
        encoladoEn: new Date().toISOString(),
      };
      this.cola.push(trabajo);
      return trabajo;
    } finally {
      this.liberarLock();
    }
  }

  public async procesarSiguiente(): Promise<TrabajoImpresion | null> {
    await this.adquirirLock();
    try {
      const siguiente = this.cola.shift() ?? null;
      if (!siguiente) {
        return null;
      }
      console.log(
        `[IMPRESORA] Imprimiendo #${siguiente.id}: ${siguiente.nombreArchivo} (${siguiente.autor})`
      );
      return siguiente;
    } finally {
      this.liberarLock();
    }
  }

  public pendientes(): number {
    return this.cola.length;
  }
}
