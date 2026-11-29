export type EstadoTarea = "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA";

export interface CambioEstadoTarea {
  readonly idTarea: string;
  readonly titulo: string;
  readonly estadoAnterior: EstadoTarea;
  readonly estadoNuevo: EstadoTarea;
  readonly ocurrioEn: string;
}

export interface ObservadorTarea {
  onEstadoCambiado(evento: CambioEstadoTarea): void;
}

export class TareaObservable {
  private readonly observadores: Set<ObservadorTarea> = new Set();
  private estado: EstadoTarea = "PENDIENTE";

  constructor(
    public readonly idTarea: string,
    public readonly titulo: string
  ) {}

  public suscribir(observador: ObservadorTarea): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorTarea): void {
    this.observadores.delete(observador);
  }

  public cambiarEstado(nuevoEstado: EstadoTarea): void {
    if (this.estado === nuevoEstado) {
      return;
    }
    const anterior = this.estado;
    this.estado = nuevoEstado;

    const evento: CambioEstadoTarea = Object.freeze({
      idTarea: this.idTarea,
      titulo: this.titulo,
      estadoAnterior: anterior,
      estadoNuevo: nuevoEstado,
      ocurrioEn: new Date().toISOString(),
    });

    for (const obs of this.observadores) {
      obs.onEstadoCambiado(evento);
    }
  }

  public obtenerEstado(): EstadoTarea {
    return this.estado;
  }
}

export class NotificadorCorreoTarea implements ObservadorTarea {
  public readonly correosEnviados: string[] = [];

  constructor(private readonly destinatario: string) {}

  public onEstadoCambiado(evento: CambioEstadoTarea): void {
    const aviso = `Para ${this.destinatario}: Tarea "${evento.titulo}" (${evento.idTarea}) pasó de ${evento.estadoAnterior} a ${evento.estadoNuevo}.`;
    this.correosEnviados.push(aviso);
    console.log(`[CORREO TAREA] ${aviso}`);
  }
}

export class EstadisticasTareasObserver implements ObservadorTarea {
  public transicionesRegistradas = 0;
  public tareasCompletadas = 0;

  public onEstadoCambiado(evento: CambioEstadoTarea): void {
    this.transicionesRegistradas += 1;
    if (evento.estadoNuevo === "COMPLETADA") {
      this.tareasCompletadas += 1;
    }
    console.log(
      `[ESTADÍSTICAS] Transiciones: ${this.transicionesRegistradas} | Completadas: ${this.tareasCompletadas}`
    );
  }
}
