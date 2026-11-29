export type MotivoCambioInventario = "INGRESO" | "EGRESO" | "AJUSTE";

export interface EventoCambioInventario {
  readonly sku: string;
  readonly nombreProducto: string;
  readonly stockAnterior: number;
  readonly stockActual: number;
  readonly motivo: MotivoCambioInventario;
  readonly ocurrioEn: string;
}

export interface ObservadorInventario {
  onInventarioModificado(evento: EventoCambioInventario): void;
}

export class InventarioProductoObservable {
  private readonly observadores: Set<ObservadorInventario> = new Set();
  private stockActual: number;

  constructor(
    public readonly sku: string,
    public readonly nombreProducto: string,
    stockInicial: number
  ) {
    if (!Number.isInteger(stockInicial) || stockInicial < 0) {
      throw new Error("El stock inicial debe ser un entero mayor o igual a cero.");
    }
    this.stockActual = stockInicial;
  }

  public suscribir(observador: ObservadorInventario): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorInventario): void {
    this.observadores.delete(observador);
  }

  public modificarStock(delta: number, motivo: MotivoCambioInventario): number {
    if (!Number.isInteger(delta) || delta === 0) {
      throw new Error("El cambio de stock debe ser un entero distinto de cero.");
    }
    const anterior = this.stockActual;
    const siguiente = anterior + delta;
    if (siguiente < 0) {
      throw new Error(`El stock resultante no puede ser negativo para ${this.sku}.`);
    }

    this.stockActual = siguiente;

    const evento: EventoCambioInventario = Object.freeze({
      sku: this.sku,
      nombreProducto: this.nombreProducto,
      stockAnterior: anterior,
      stockActual: this.stockActual,
      motivo,
      ocurrioEn: new Date().toISOString(),
    });

    for (const obs of this.observadores) {
      obs.onInventarioModificado(evento);
    }

    return this.stockActual;
  }

  public obtenerStock(): number {
    return this.stockActual;
  }
}

export class ModuloFacturacionInventarioObserver implements ObservadorInventario {
  public readonly registrosFacturacion: string[] = [];

  public onInventarioModificado(evento: EventoCambioInventario): void {
    if (evento.motivo === "EGRESO") {
      const cantidad = evento.stockAnterior - evento.stockActual;
      const linea = `Facturar egreso de ${cantidad} u. de ${evento.sku} (${evento.nombreProducto}).`;
      this.registrosFacturacion.push(linea);
      console.log(`[FACTURACIÓN] ${linea}`);
    }
  }
}

export class ModuloEstadisticasInventarioObserver implements ObservadorInventario {
  public totalMovimientos = 0;

  public onInventarioModificado(evento: EventoCambioInventario): void {
    this.totalMovimientos += 1;
    console.log(
      `[ESTADÍSTICAS INVENTARIO] Movimiento #${this.totalMovimientos} en ${evento.sku}: ${evento.stockAnterior} -> ${evento.stockActual} (${evento.motivo})`
    );
  }
}
