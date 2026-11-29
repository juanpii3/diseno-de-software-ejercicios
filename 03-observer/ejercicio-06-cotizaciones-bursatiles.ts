export interface CotizacionAccion {
  readonly ticker: string;
  readonly precioAnterior: number;
  readonly precioActual: number;
  readonly variacionPorcentual: number;
  readonly timestamp: string;
}

export interface ObservadorCotizacion {
  actualizarCotizacion(cotizacion: CotizacionAccion): void;
}

export class EmisorCotizacionesBursatiles {
  private readonly observadores: Set<ObservadorCotizacion> = new Set();
  private precioActual: number;

  constructor(
    public readonly ticker: string,
    precioInicial: number
  ) {
    if (!Number.isFinite(precioInicial) || precioInicial <= 0) {
      throw new Error("El precio inicial debe ser mayor que cero.");
    }
    this.precioActual = precioInicial;
  }

  public suscribir(observador: ObservadorCotizacion): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorCotizacion): void {
    this.observadores.delete(observador);
  }

  public actualizarPrecio(nuevoPrecio: number): CotizacionAccion {
    if (!Number.isFinite(nuevoPrecio) || nuevoPrecio <= 0) {
      throw new Error("El nuevo precio debe ser mayor que cero.");
    }
    const anterior = this.precioActual;
    const variacionPorcentual = Number((((nuevoPrecio - anterior) / anterior) * 100).toFixed(2));
    this.precioActual = nuevoPrecio;

    const cotizacion: CotizacionAccion = Object.freeze({
      ticker: this.ticker,
      precioAnterior: anterior,
      precioActual: nuevoPrecio,
      variacionPorcentual,
      timestamp: new Date().toISOString(),
    });

    const snapshotSuscriptores = Array.from(this.observadores);
    for (const obs of snapshotSuscriptores) {
      obs.actualizarCotizacion(cotizacion);
    }

    return cotizacion;
  }
}

export class PanelGraficoLineas implements ObservadorCotizacion {
  public readonly puntos: number[] = [];

  public actualizarCotizacion(cotizacion: CotizacionAccion): void {
    this.puntos.push(cotizacion.precioActual);
    console.log(`[GRÁFICO ${cotizacion.ticker}] Nuevo punto: $${cotizacion.precioActual}`);
  }
}

export class PanelResumenTabla implements ObservadorCotizacion {
  public ultimaFila: string = "";

  public actualizarCotizacion(cotizacion: CotizacionAccion): void {
    const signo = cotizacion.variacionPorcentual >= 0 ? "+" : "";
    this.ultimaFila = `${cotizacion.ticker}: $${cotizacion.precioActual} (${signo}${cotizacion.variacionPorcentual}%)`;
    console.log(`[TABLA] ${this.ultimaFila}`);
  }
}

export class AlertaVolatilidad implements ObservadorCotizacion {
  public readonly alertas: string[] = [];

  constructor(private readonly umbralPorcentaje: number = 5) {}

  public actualizarCotizacion(cotizacion: CotizacionAccion): void {
    if (Math.abs(cotizacion.variacionPorcentual) >= this.umbralPorcentaje) {
      const msg = `Alta volatilidad en ${cotizacion.ticker}: ${cotizacion.variacionPorcentual}%`;
      this.alertas.push(msg);
      console.log(`[ALERTA VOLATILIDAD] ${msg}`);
    }
  }
}
