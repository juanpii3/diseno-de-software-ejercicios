export type Divisa = "USD" | "EUR";

export interface CotizacionDivisa {
  readonly divisa: Divisa;
  readonly cotizacionAnterior: number;
  readonly cotizacionActual: number;
  readonly diferenciaPorcentual: number;
  readonly timestamp: string;
}

export interface ObservadorDivisa {
  onCotizacionDivisaActualizada(cotizacion: CotizacionDivisa): void;
}

export class MonitorDivisasTiempoReal {
  private readonly observadores: Set<ObservadorDivisa> = new Set();
  private readonly cotizacionesActuales: Map<Divisa, number>;

  constructor(cotizacionInicialUSD: number, cotizacionInicialEUR: number) {
    if (
      !Number.isFinite(cotizacionInicialUSD) ||
      cotizacionInicialUSD <= 0 ||
      !Number.isFinite(cotizacionInicialEUR) ||
      cotizacionInicialEUR <= 0
    ) {
      throw new Error("Las cotizaciones iniciales deben ser valores positivos.");
    }
    this.cotizacionesActuales = new Map<Divisa, number>([
      ["USD", cotizacionInicialUSD],
      ["EUR", cotizacionInicialEUR],
    ]);
  }

  public suscribir(observador: ObservadorDivisa): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorDivisa): void {
    this.observadores.delete(observador);
  }

  public actualizarCotizacion(divisa: Divisa, nuevoValor: number): CotizacionDivisa {
    if (!Number.isFinite(nuevoValor) || nuevoValor <= 0) {
      throw new Error("La cotización debe ser mayor que cero.");
    }
    const anterior = this.cotizacionesActuales.get(divisa);
    if (anterior === undefined) {
      throw new Error(`Divisa no soportada: ${divisa}`);
    }

    const diferenciaPorcentual = Number((((nuevoValor - anterior) / anterior) * 100).toFixed(2));
    this.cotizacionesActuales.set(divisa, nuevoValor);

    const datos: CotizacionDivisa = Object.freeze({
      divisa,
      cotizacionAnterior: anterior,
      cotizacionActual: nuevoValor,
      diferenciaPorcentual,
      timestamp: new Date().toISOString(),
    });

    const snapshot = Array.from(this.observadores);
    for (const obs of snapshot) {
      obs.onCotizacionDivisaActualizada(datos);
    }

    return datos;
  }
}

export class GraficoTendenciaDivisas implements ObservadorDivisa {
  public readonly serie: CotizacionDivisa[] = [];

  public onCotizacionDivisaActualizada(cotizacion: CotizacionDivisa): void {
    this.serie.push(cotizacion);
    console.log(`[TENDENCIA ${cotizacion.divisa}] ${cotizacion.cotizacionActual}`);
  }
}

export class TablaConversionDivisas implements ObservadorDivisa {
  public readonly filas: string[] = [];

  public onCotizacionDivisaActualizada(cotizacion: CotizacionDivisa): void {
    const signo = cotizacion.diferenciaPorcentual >= 0 ? "+" : "";
    const fila = `${cotizacion.divisa}: $${cotizacion.cotizacionActual} (${signo}${cotizacion.diferenciaPorcentual}%)`;
    this.filas.push(fila);
    console.log(`[TABLA DIVISAS] ${fila}`);
  }
}

export class AlarmaLimiteDivisa implements ObservadorDivisa {
  public readonly disparadas: string[] = [];

  constructor(private readonly limitePorcentaje: number = 2) {}

  public onCotizacionDivisaActualizada(cotizacion: CotizacionDivisa): void {
    if (Math.abs(cotizacion.diferenciaPorcentual) >= this.limitePorcentaje) {
      const alerta = `Límite superado en ${cotizacion.divisa}: ${cotizacion.diferenciaPorcentual}%`;
      this.disparadas.push(alerta);
      console.log(`[ALARMA LÍMITE] ${alerta}`);
    }
  }
}
