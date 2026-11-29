export type EstadoConexionRed = "CONECTADO" | "DESCONECTADO" | "INTERMITENTE";

export interface CambioEstadoRed {
  readonly estadoAnterior: EstadoConexionRed;
  readonly estadoActual: EstadoConexionRed;
  readonly interfaz: string;
  readonly timestamp: string;
}

export interface ObservadorEstadoRed {
  onEstadoRedCambiado(cambio: CambioEstadoRed): void;
}

export class MonitorConexionRed {
  private readonly observadores: Set<ObservadorEstadoRed> = new Set();
  private estadoActual: EstadoConexionRed;

  constructor(
    public readonly interfaz: string = "Ethernet0",
    estadoInicial: EstadoConexionRed = "CONECTADO"
  ) {
    this.estadoActual = estadoInicial;
  }

  public suscribir(observador: ObservadorEstadoRed): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorEstadoRed): void {
    this.observadores.delete(observador);
  }

  public cambiarEstado(nuevoEstado: EstadoConexionRed): CambioEstadoRed {
    const anterior = this.estadoActual;
    this.estadoActual = nuevoEstado;

    const cambio: CambioEstadoRed = Object.freeze({
      estadoAnterior: anterior,
      estadoActual: this.estadoActual,
      interfaz: this.interfaz,
      timestamp: new Date().toISOString(),
    });

    for (const obs of this.observadores) {
      obs.onEstadoRedCambiado(cambio);
    }

    return cambio;
  }

  public obtenerEstado(): EstadoConexionRed {
    return this.estadoActual;
  }
}

export class IconoBarraHerramientasRed implements ObservadorEstadoRed {
  public iconoActivo: string = "wifi-ok";

  public onEstadoRedCambiado(cambio: CambioEstadoRed): void {
    const mapaIconos: Record<EstadoConexionRed, string> = {
      CONECTADO: "wifi-ok",
      INTERMITENTE: "wifi-warning",
      DESCONECTADO: "wifi-off",
    };
    this.iconoActivo = mapaIconos[cambio.estadoActual];
    console.log(`[ICONO RED] ${cambio.interfaz} -> ${this.iconoActivo}`);
  }
}

export class MensajeBarraEstadoRed implements ObservadorEstadoRed {
  public textoEstado: string = "Red conectada";

  public onEstadoRedCambiado(cambio: CambioEstadoRed): void {
    this.textoEstado = `${cambio.interfaz}: ${cambio.estadoActual} (antes ${cambio.estadoAnterior})`;
    console.log(`[BARRA ESTADO] ${this.textoEstado}`);
  }
}
