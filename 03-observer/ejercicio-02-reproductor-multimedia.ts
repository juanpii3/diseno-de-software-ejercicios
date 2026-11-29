export type EstadoReproduccion = "REPRODUCIENDO" | "PAUSADO" | "DETENIDO";

export interface EstadoPlayerSnapshot {
  readonly estado: EstadoReproduccion;
  readonly cancionActual: string;
}

export interface ObservadorReproductor {
  actualizarEstado(snapshot: EstadoPlayerSnapshot): void;
}

export class ReproductorMultimedia {
  private readonly observadores: Set<ObservadorReproductor> = new Set();
  private estado: EstadoReproduccion = "DETENIDO";
  private cancionActual: string = "Sin pista seleccionada";

  public suscribir(observador: ObservadorReproductor): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorReproductor): void {
    this.observadores.delete(observador);
  }

  public reproducir(cancion?: string): void {
    if (cancion && cancion.trim()) {
      this.cancionActual = cancion.trim();
    }
    this.estado = "REPRODUCIENDO";
    this.notificar();
  }

  public pausar(): void {
    if (this.estado === "REPRODUCIENDO") {
      this.estado = "PAUSADO";
      this.notificar();
    }
  }

  public detener(): void {
    this.estado = "DETENIDO";
    this.notificar();
  }

  private notificar(): void {
    const snapshot: EstadoPlayerSnapshot = Object.freeze({
      estado: this.estado,
      cancionActual: this.cancionActual,
    });
    for (const obs of this.observadores) {
      obs.actualizarEstado(snapshot);
    }
  }
}

export class VistaReproductor implements ObservadorReproductor {
  public renderActual: string = "";

  constructor(private readonly nombreVista: string) {}

  public actualizarEstado(snapshot: EstadoPlayerSnapshot): void {
    this.renderActual = `[${this.nombreVista}] ${snapshot.estado} -> "${snapshot.cancionActual}"`;
    console.log(this.renderActual);
  }
}
