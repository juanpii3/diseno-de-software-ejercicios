export interface AlertaHumo {
  readonly idSensor: string;
  readonly planta: string;
  readonly zona: string;
  readonly nivelHumoPpm: number;
  readonly detectadoEn: string;
}

export interface ObservadorIncendio {
  alertaDetectada(alerta: AlertaHumo): void;
}

export class SensorHumoInalambrico {
  private readonly observadores: Set<ObservadorIncendio> = new Set();

  constructor(
    public readonly idSensor: string,
    public readonly planta: string,
    public readonly zona: string
  ) {}

  public suscribir(observador: ObservadorIncendio): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorIncendio): void {
    this.observadores.delete(observador);
  }

  public detectarHumo(nivelHumoPpm: number): void {
    if (!Number.isFinite(nivelHumoPpm) || nivelHumoPpm <= 0) {
      throw new Error("El nivel de humo en PPM debe ser positivo.");
    }
    const alerta: AlertaHumo = Object.freeze({
      idSensor: this.idSensor,
      planta: this.planta,
      zona: this.zona,
      nivelHumoPpm,
      detectadoEn: new Date().toISOString(),
    });
    for (const obs of this.observadores) {
      obs.alertaDetectada(alerta);
    }
  }
}

export class CentralAlarmasObserver implements ObservadorIncendio {
  public readonly alertasRegistradas: AlertaHumo[] = [];

  public alertaDetectada(alerta: AlertaHumo): void {
    this.alertasRegistradas.push(alerta);
    console.log(
      `[CENTRAL ALARMAS] Sirena activada en ${alerta.planta} - ${alerta.zona} (Sensor ${alerta.idSensor}, ${alerta.nivelHumoPpm} PPM).`
    );
  }
}

export class RociadoresAutomaticosObserver implements ObservadorIncendio {
  public readonly zonasActivadas: string[] = [];

  public alertaDetectada(alerta: AlertaHumo): void {
    const ubicacion = `${alerta.planta} / ${alerta.zona}`;
    this.zonasActivadas.push(ubicacion);
    console.log(`[ROCIADORES] Abriendo válvulas de agua en ${ubicacion}.`);
  }
}

export class ServicioConserjeriaObserver implements ObservadorIncendio {
  public readonly avisos: string[] = [];

  public alertaDetectada(alerta: AlertaHumo): void {
    const aviso = `Evacuación y verificación inmediata en ${alerta.planta} - ${alerta.zona}.`;
    this.avisos.push(aviso);
    console.log(`[CONSERJERÍA] ${aviso}`);
  }
}
