export interface NotificacionStockBajo {
  readonly sku: string;
  readonly nombreProducto: string;
  readonly stockActual: number;
  readonly umbralMinimo: number;
}

export interface ObservadorStock {
  onStockActualizado(info: NotificacionStockBajo): void;
}

export class ProductoObservable {
  private readonly observadores: Set<ObservadorStock> = new Set();
  private stockActual: number;

  constructor(
    public readonly sku: string,
    public readonly nombreProducto: string,
    stockInicial: number,
    public readonly umbralMinimo: number
  ) {
    if (stockInicial < 0 || umbralMinimo < 0) {
      throw new Error("El stock inicial y el umbral mínimo no pueden ser negativos.");
    }
    this.stockActual = stockInicial;
  }

  public suscribir(observador: ObservadorStock): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorStock): void {
    this.observadores.delete(observador);
  }

  public registrarVenta(cantidadVendida: number): void {
    if (!Number.isInteger(cantidadVendida) || cantidadVendida <= 0) {
      throw new Error("La cantidad vendida debe ser un entero positivo.");
    }
    if (cantidadVendida > this.stockActual) {
      throw new Error(
        `Stock insuficiente para ${this.sku}. Disponible: ${this.stockActual}, solicitado: ${cantidadVendida}.`
      );
    }

    this.stockActual -= cantidadVendida;

    if (this.stockActual < this.umbralMinimo) {
      const info: NotificacionStockBajo = Object.freeze({
        sku: this.sku,
        nombreProducto: this.nombreProducto,
        stockActual: this.stockActual,
        umbralMinimo: this.umbralMinimo,
      });
      for (const obs of this.observadores) {
        obs.onStockActualizado(info);
      }
    }
  }

  public obtenerStock(): number {
    return this.stockActual;
  }
}

export class DepartamentoComprasObserver implements ObservadorStock {
  public readonly ordenesGeneradas: string[] = [];

  public onStockActualizado(info: NotificacionStockBajo): void {
    const sugerida = Math.max(info.umbralMinimo * 2 - info.stockActual, 1);
    const orden = `OC-${info.sku}: solicitar ${sugerida} unidades (stock actual: ${info.stockActual}).`;
    this.ordenesGeneradas.push(orden);
    console.log(`[COMPRAS] ${orden}`);
  }
}

export class SistemaMarketingObserver implements ObservadorStock {
  public readonly campanasActivas: string[] = [];

  public onStockActualizado(info: NotificacionStockBajo): void {
    if (info.stockActual <= 2) {
      const campana = `LIQUIDACIÓN FLASH en "${info.nombreProducto}" (quedan ${info.stockActual}).`;
      this.campanasActivas.push(campana);
      console.log(`[MARKETING] ${campana}`);
    }
  }
}
