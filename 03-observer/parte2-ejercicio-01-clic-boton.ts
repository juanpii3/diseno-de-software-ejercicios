export interface ActualizacionPuntuacion {
  readonly jugador: string;
  readonly puntosSumados: number;
  readonly puntuacionTotal: number;
  readonly motivo: string;
}

export interface ObservadorPuntuacion {
  onPuntuacionActualizada(datos: ActualizacionPuntuacion): void;
}

export class MarcadorJuegoArcade {
  private readonly observadores: Set<ObservadorPuntuacion> = new Set();
  private puntuacionActual: number = 0;

  constructor(public readonly jugador: string) {}

  public suscribir(observador: ObservadorPuntuacion): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorPuntuacion): void {
    this.observadores.delete(observador);
  }

  public sumarPuntos(puntos: number, motivo: string): ActualizacionPuntuacion {
    if (!Number.isFinite(puntos) || puntos <= 0) {
      throw new Error("Los puntos a sumar deben ser un número positivo.");
    }
    this.puntuacionActual += puntos;

    const datos: ActualizacionPuntuacion = Object.freeze({
      jugador: this.jugador,
      puntosSumados: puntos,
      puntuacionTotal: this.puntuacionActual,
      motivo: motivo.trim() || "Evento de juego",
    });

    for (const obs of this.observadores) {
      obs.onPuntuacionActualizada(datos);
    }

    return datos;
  }

  public obtenerPuntuacion(): number {
    return this.puntuacionActual;
  }
}

export class HudPantallaJuego implements ObservadorPuntuacion {
  public hudTexto: string = "SCORE: 0";

  public onPuntuacionActualizada(datos: ActualizacionPuntuacion): void {
    this.hudTexto = `[HUD ${datos.jugador}] +${datos.puntosSumados} (${datos.motivo}) | TOTAL: ${datos.puntuacionTotal}`;
    console.log(this.hudTexto);
  }
}

export class RegistroHistoricoRecords implements ObservadorPuntuacion {
  public readonly historial: ActualizacionPuntuacion[] = [];

  public onPuntuacionActualizada(datos: ActualizacionPuntuacion): void {
    this.historial.push(datos);
    console.log(`[RÉCORDS] ${datos.jugador} alcanzó ${datos.puntuacionTotal} pts.`);
  }
}
