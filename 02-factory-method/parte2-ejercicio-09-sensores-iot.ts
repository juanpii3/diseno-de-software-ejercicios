export type BusHardwareSensor = "ModBus" | "I2C" | "SPI";

export interface ConfiguracionHardwareSensor {
  readonly idSensor: string;
  readonly direccionMemoria: string;
  readonly frecuenciaHz: number;
}

export interface MetricaSensorIoT {
  readonly bus: BusHardwareSensor;
  readonly idSensor: string;
  readonly direccionMemoria: string;
  readonly estadoOperativo: "INICIALIZADO";
  readonly registradaEn: string;
}

export interface ConectorSensorIoT {
  readonly bus: BusHardwareSensor;
  inicializarPuerto(): MetricaSensorIoT;
  leerMuestra(): { readonly idSensor: string; readonly valor: number; readonly unidad: string };
}

export class ConectorSensorModBus implements ConectorSensorIoT {
  public readonly bus: BusHardwareSensor = "ModBus";

  constructor(private readonly config: ConfiguracionHardwareSensor) {}

  public inicializarPuerto(): MetricaSensorIoT {
    return {
      bus: this.bus,
      idSensor: this.config.idSensor,
      direccionMemoria: this.config.direccionMemoria,
      estadoOperativo: "INICIALIZADO",
      registradaEn: new Date().toISOString(),
    };
  }

  public leerMuestra() {
    return { idSensor: this.config.idSensor, valor: 23.4, unidad: "°C" };
  }
}

export class ConectorSensorI2C implements ConectorSensorIoT {
  public readonly bus: BusHardwareSensor = "I2C";

  constructor(private readonly config: ConfiguracionHardwareSensor) {}

  public inicializarPuerto(): MetricaSensorIoT {
    return {
      bus: this.bus,
      idSensor: this.config.idSensor,
      direccionMemoria: this.config.direccionMemoria,
      estadoOperativo: "INICIALIZADO",
      registradaEn: new Date().toISOString(),
    };
  }

  public leerMuestra() {
    return { idSensor: this.config.idSensor, valor: 61.2, unidad: "%HR" };
  }
}

export class ConectorSensorSPI implements ConectorSensorIoT {
  public readonly bus: BusHardwareSensor = "SPI";

  constructor(private readonly config: ConfiguracionHardwareSensor) {}

  public inicializarPuerto(): MetricaSensorIoT {
    return {
      bus: this.bus,
      idSensor: this.config.idSensor,
      direccionMemoria: this.config.direccionMemoria,
      estadoOperativo: "INICIALIZADO",
      registradaEn: new Date().toISOString(),
    };
  }

  public leerMuestra() {
    return { idSensor: this.config.idSensor, valor: 1013.25, unidad: "hPa" };
  }
}

export abstract class FactoriaConectorSensor {
  public readonly bus: BusHardwareSensor;

  constructor(bus: BusHardwareSensor) {
    this.bus = bus;
  }

  protected validarHardware(config: ConfiguracionHardwareSensor): void {
    if (!config.idSensor.trim()) {
      throw new Error(`idSensor obligatorio para bus ${this.bus}.`);
    }
    if (!/^0x[0-9a-fA-F]{2,4}$/.test(config.direccionMemoria.trim())) {
      throw new Error(
        `Dirección de memoria inválida (${config.direccionMemoria}) para bus ${this.bus}. Esperado formato hex 0x..`
      );
    }
    if (!Number.isFinite(config.frecuenciaHz) || config.frecuenciaHz <= 0) {
      throw new Error(`Frecuencia inválida (${config.frecuenciaHz}) para bus ${this.bus}.`);
    }
  }

  protected abstract construirConector(config: ConfiguracionHardwareSensor): ConectorSensorIoT;

  public crearYArrancar(config: ConfiguracionHardwareSensor): {
    conector: ConectorSensorIoT;
    metrica: MetricaSensorIoT;
  } {
    try {
      this.validarHardware(config);
      const conector = this.construirConector(config);
      const metrica = conector.inicializarPuerto();
      return { conector, metrica };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`Error al inicializar sensor en bus ${this.bus}: ${msg}`);
    }
  }
}

export class FactoriaSensorModBus extends FactoriaConectorSensor {
  constructor() {
    super("ModBus");
  }
  protected construirConector(config: ConfiguracionHardwareSensor): ConectorSensorIoT {
    return new ConectorSensorModBus(config);
  }
}

export class FactoriaSensorI2C extends FactoriaConectorSensor {
  constructor() {
    super("I2C");
  }
  protected construirConector(config: ConfiguracionHardwareSensor): ConectorSensorIoT {
    return new ConectorSensorI2C(config);
  }
}

export class FactoriaSensorSPI extends FactoriaConectorSensor {
  constructor() {
    super("SPI");
  }
  protected construirConector(config: ConfiguracionHardwareSensor): ConectorSensorIoT {
    return new ConectorSensorSPI(config);
  }
}

export class RegistroSensoresAmbientales {
  private readonly factorias: Map<string, FactoriaConectorSensor> = new Map();
  private readonly metricas: MetricaSensorIoT[] = [];

  public registrarFactoria(bus: string, factoria: FactoriaConectorSensor): void {
    this.factorias.set(bus.trim().toUpperCase(), factoria);
  }

  public conectarSensor(bus: string, config: ConfiguracionHardwareSensor): ConectorSensorIoT {
    const factoria = this.factorias.get(bus.trim().toUpperCase());
    if (!factoria) {
      throw new Error(`No existe factoría registrada para el bus "${bus}".`);
    }
    const { conector, metrica } = factoria.crearYArrancar(config);
    this.metricas.push(metrica);
    return conector;
  }

  public obtenerMetricas(): ReadonlyArray<MetricaSensorIoT> {
    return [...this.metricas];
  }
}
