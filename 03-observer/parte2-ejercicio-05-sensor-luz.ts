export interface LecturaLuminosidad {
  readonly idSensor: string;
  readonly lux: number;
  readonly nivel: "BAJA" | "MEDIA" | "ALTA";
  readonly timestamp: string;
}

export interface ActuadorDomoticoLuz {
  readonly idActuador: string;
  onLuminosidadCambiada(lectura: LecturaLuminosidad): void;
}

export class SensorFotoelectrico {
  private readonly actuadores: Set<ActuadorDomoticoLuz> = new Set();

  constructor(public readonly idSensor: string) {}

  public suscribir(actuador: ActuadorDomoticoLuz): void {
    this.actuadores.add(actuador);
  }

  public desuscribir(actuador: ActuadorDomoticoLuz): void {
    this.actuadores.delete(actuador);
  }

  public reportarLuminosidad(lux: number): LecturaLuminosidad {
    if (!Number.isFinite(lux) || lux < 0) {
      throw new Error("El nivel de luminosidad (lux) no puede ser negativo.");
    }

    const nivel: "BAJA" | "MEDIA" | "ALTA" =
      lux < 200 ? "BAJA" : lux <= 800 ? "MEDIA" : "ALTA";

    const lectura: LecturaLuminosidad = Object.freeze({
      idSensor: this.idSensor,
      lux,
      nivel,
      timestamp: new Date().toISOString(),
    });

    for (const actuador of this.actuadores) {
      actuador.onLuminosidadCambiada(lectura);
    }

    return lectura;
  }
}

export class PersianasMotorizadasActuador implements ActuadorDomoticoLuz {
  public aperturaPorcentaje: number = 100;

  constructor(public readonly idActuador: string) {}

  public onLuminosidadCambiada(lectura: LecturaLuminosidad): void {
    this.aperturaPorcentaje = lectura.nivel === "ALTA" ? 20 : lectura.nivel === "MEDIA" ? 60 : 100;
    console.log(
      `[PERSIANAS ${this.idActuador}] Luz ${lectura.nivel} (${lectura.lux} lx) -> apertura ajustada a ${this.aperturaPorcentaje}%.`
    );
  }
}

export class LucesInterioresActuador implements ActuadorDomoticoLuz {
  public brilloPorcentaje: number = 50;

  constructor(public readonly idActuador: string) {}

  public onLuminosidadCambiada(lectura: LecturaLuminosidad): void {
    this.brilloPorcentaje = lectura.nivel === "ALTA" ? 20 : lectura.nivel === "MEDIA" ? 50 : 90;
    console.log(
      `[LUCES ${this.idActuador}] Luz ${lectura.nivel} (${lectura.lux} lx) -> brillo interior al ${this.brilloPorcentaje}%.`
    );
  }
}
