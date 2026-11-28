export type ProtocoloIoT = "MQTT" | "HTTP" | "CoAP";

export interface CredencialesRedIoT {
  readonly host: string;
  readonly puerto: number;
  readonly tokenSeguridad: string;
}

export interface MetricaConectorIoT {
  readonly protocolo: ProtocoloIoT;
  readonly host: string;
  readonly estado: "CONECTADO" | "RECONECTANDO";
  readonly inicializadoEn: string;
}

export interface ConectorIoT {
  readonly protocolo: ProtocoloIoT;
  conectar(): MetricaConectorIoT;
  reconectar(): MetricaConectorIoT;
  publicarTelemetria(topic: string, payload: string): string;
}

export class ConectorMQTT implements ConectorIoT {
  public readonly protocolo: ProtocoloIoT = "MQTT";
  private estado: "CONECTADO" | "RECONECTANDO" = "CONECTADO";

  constructor(private readonly creds: CredencialesRedIoT) {}

  public conectar(): MetricaConectorIoT {
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public reconectar(): MetricaConectorIoT {
    this.estado = "RECONECTANDO";
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public publicarTelemetria(topic: string, payload: string): string {
    return `[MQTT -> ${this.creds.host}:${this.creds.puerto} | ${topic}] ${payload}`;
  }
}

export class ConectorHTTP implements ConectorIoT {
  public readonly protocolo: ProtocoloIoT = "HTTP";
  private estado: "CONECTADO" | "RECONECTANDO" = "CONECTADO";

  constructor(private readonly creds: CredencialesRedIoT) {}

  public conectar(): MetricaConectorIoT {
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public reconectar(): MetricaConectorIoT {
    this.estado = "RECONECTANDO";
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public publicarTelemetria(topic: string, payload: string): string {
    return `[HTTP POST -> https://${this.creds.host}:${this.creds.puerto}/${topic}] ${payload}`;
  }
}

export class ConectorCoAP implements ConectorIoT {
  public readonly protocolo: ProtocoloIoT = "CoAP";
  private estado: "CONECTADO" | "RECONECTANDO" = "CONECTADO";

  constructor(private readonly creds: CredencialesRedIoT) {}

  public conectar(): MetricaConectorIoT {
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public reconectar(): MetricaConectorIoT {
    this.estado = "RECONECTANDO";
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public publicarTelemetria(topic: string, payload: string): string {
    return `[CoAP UDP -> coap://${this.creds.host}:${this.creds.puerto}/${topic}] ${payload}`;
  }
}

export abstract class FactoriaConectorIoT {
  public readonly protocolo: ProtocoloIoT;

  constructor(protocolo: ProtocoloIoT) {
    this.protocolo = protocolo;
  }

  protected validarCredenciales(creds: CredencialesRedIoT): void {
    if (!creds.host.trim()) {
      throw new Error(`Host inválido para protocolo ${this.protocolo}.`);
    }
    if (!Number.isInteger(creds.puerto) || creds.puerto <= 0 || creds.puerto > 65535) {
      throw new Error(`Puerto inválido (${creds.puerto}) para protocolo ${this.protocolo}.`);
    }
    if (!creds.tokenSeguridad || creds.tokenSeguridad.trim().length < 6) {
      throw new Error(`Token de seguridad insuficiente para protocolo ${this.protocolo}.`);
    }
  }

  protected abstract construirConector(creds: CredencialesRedIoT): ConectorIoT;

  public crearEInicializar(creds: CredencialesRedIoT): {
    conector: ConectorIoT;
    metrica: MetricaConectorIoT;
  } {
    try {
      this.validarCredenciales(creds);
      const conector = this.construirConector(creds);
      const metrica = conector.conectar();
      return { conector, metrica };
    } catch (error) {
      const detalle = error instanceof Error ? error.message : String(error);
      throw new Error(`Fallo al inicializar conector ${this.protocolo}: ${detalle}`);
    }
  }
}

export class FactoriaMQTT extends FactoriaConectorIoT {
  constructor() {
    super("MQTT");
  }
  protected construirConector(creds: CredencialesRedIoT): ConectorIoT {
    return new ConectorMQTT(creds);
  }
}

export class FactoriaHTTP extends FactoriaConectorIoT {
  constructor() {
    super("HTTP");
  }
  protected construirConector(creds: CredencialesRedIoT): ConectorIoT {
    return new ConectorHTTP(creds);
  }
}

export class FactoriaCoAP extends FactoriaConectorIoT {
  constructor() {
    super("CoAP");
  }
  protected construirConector(creds: CredencialesRedIoT): ConectorIoT {
    return new ConectorCoAP(creds);
  }
}

export class GestorTelemetriaIoT {
  private readonly factorias: Map<string, FactoriaConectorIoT> = new Map();
  private readonly metricas: MetricaConectorIoT[] = [];

  public registrarFactoria(clave: string, factoria: FactoriaConectorIoT): void {
    this.factorias.set(clave.trim().toUpperCase(), factoria);
  }

  public inicializarCanal(clave: string, creds: CredencialesRedIoT): ConectorIoT {
    const factoria = this.factorias.get(clave.trim().toUpperCase());
    if (!factoria) {
      throw new Error(`No hay factoría registrada para el canal "${clave}".`);
    }
    const { conector, metrica } = factoria.crearEInicializar(creds);
    this.metricas.push(metrica);
    return conector;
  }

  public obtenerMetricas(): ReadonlyArray<MetricaConectorIoT> {
    return [...this.metricas];
  }
}export type ProtocoloIoT = "MQTT" | "HTTP" | "CoAP";

export interface CredencialesRedIoT {
  readonly host: string;
  readonly puerto: number;
  readonly tokenSeguridad: string;
}

export interface MetricaConectorIoT {
  readonly protocolo: ProtocoloIoT;
  readonly host: string;
  readonly estado: "CONECTADO" | "RECONECTANDO";
  readonly inicializadoEn: string;
}

export interface ConectorIoT {
  readonly protocolo: ProtocoloIoT;
  conectar(): MetricaConectorIoT;
  reconectar(): MetricaConectorIoT;
  publicarTelemetria(topic: string, payload: string): string;
}

export class ConectorMQTT implements ConectorIoT {
  public readonly protocolo: ProtocoloIoT = "MQTT";
  private estado: "CONECTADO" | "RECONECTANDO" = "CONECTADO";

  constructor(private readonly creds: CredencialesRedIoT) {}

  public conectar(): MetricaConectorIoT {
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public reconectar(): MetricaConectorIoT {
    this.estado = "RECONECTANDO";
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public publicarTelemetria(topic: string, payload: string): string {
    return `[MQTT -> ${this.creds.host}:${this.creds.puerto} | ${topic}] ${payload}`;
  }
}

export class ConectorHTTP implements ConectorIoT {
  public readonly protocolo: ProtocoloIoT = "HTTP";
  private estado: "CONECTADO" | "RECONECTANDO" = "CONECTADO";

  constructor(private readonly creds: CredencialesRedIoT) {}

  public conectar(): MetricaConectorIoT {
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public reconectar(): MetricaConectorIoT {
    this.estado = "RECONECTANDO";
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public publicarTelemetria(topic: string, payload: string): string {
    return `[HTTP POST -> https://${this.creds.host}:${this.creds.puerto}/${topic}] ${payload}`;
  }
}

export class ConectorCoAP implements ConectorIoT {
  public readonly protocolo: ProtocoloIoT = "CoAP";
  private estado: "CONECTADO" | "RECONECTANDO" = "CONECTADO";

  constructor(private readonly creds: CredencialesRedIoT) {}

  public conectar(): MetricaConectorIoT {
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public reconectar(): MetricaConectorIoT {
    this.estado = "RECONECTANDO";
    this.estado = "CONECTADO";
    return {
      protocolo: this.protocolo,
      host: this.creds.host,
      estado: this.estado,
      inicializadoEn: new Date().toISOString(),
    };
  }

  public publicarTelemetria(topic: string, payload: string): string {
    return `[CoAP UDP -> coap://${this.creds.host}:${this.creds.puerto}/${topic}] ${payload}`;
  }
}

export abstract class FactoriaConectorIoT {
  public readonly protocolo: ProtocoloIoT;

  constructor(protocolo: ProtocoloIoT) {
    this.protocolo = protocolo;
  }

  protected validarCredenciales(creds: CredencialesRedIoT): void {
    if (!creds.host.trim()) {
      throw new Error(`Host inválido para protocolo ${this.protocolo}.`);
    }
    if (!Number.isInteger(creds.puerto) || creds.puerto <= 0 || creds.puerto > 65535) {
      throw new Error(`Puerto inválido (${creds.puerto}) para protocolo ${this.protocolo}.`);
    }
    if (!creds.tokenSeguridad || creds.tokenSeguridad.trim().length < 6) {
      throw new Error(`Token de seguridad insuficiente para protocolo ${this.protocolo}.`);
    }
  }

  protected abstract construirConector(creds: CredencialesRedIoT): ConectorIoT;

  public crearEInicializar(creds: CredencialesRedIoT): {
    conector: ConectorIoT;
    metrica: MetricaConectorIoT;
  } {
    try {
      this.validarCredenciales(creds);
      const conector = this.construirConector(creds);
      const metrica = conector.conectar();
      return { conector, metrica };
    } catch (error) {
      const detalle = error instanceof Error ? error.message : String(error);
      throw new Error(`Fallo al inicializar conector ${this.protocolo}: ${detalle}`);
    }
  }
}

export class FactoriaMQTT extends FactoriaConectorIoT {
  constructor() {
    super("MQTT");
  }
  protected construirConector(creds: CredencialesRedIoT): ConectorIoT {
    return new ConectorMQTT(creds);
  }
}

export class FactoriaHTTP extends FactoriaConectorIoT {
  constructor() {
    super("HTTP");
  }
  protected construirConector(creds: CredencialesRedIoT): ConectorIoT {
    return new ConectorHTTP(creds);
  }
}

export class FactoriaCoAP extends FactoriaConectorIoT {
  constructor() {
    super("CoAP");
  }
  protected construirConector(creds: CredencialesRedIoT): ConectorIoT {
    return new ConectorCoAP(creds);
  }
}

export class GestorTelemetriaIoT {
  private readonly factorias: Map<string, FactoriaConectorIoT> = new Map();
  private readonly metricas: MetricaConectorIoT[] = [];

  public registrarFactoria(clave: string, factoria: FactoriaConectorIoT): void {
    this.factorias.set(clave.trim().toUpperCase(), factoria);
  }

  public inicializarCanal(clave: string, creds: CredencialesRedIoT): ConectorIoT {
    const factoria = this.factorias.get(clave.trim().toUpperCase());
    if (!factoria) {
      throw new Error(`No hay factoría registrada para el canal "${clave}".`);
    }
    const { conector, metrica } = factoria.crearEInicializar(creds);
    this.metricas.push(metrica);
    return conector;
  }

  public obtenerMetricas(): ReadonlyArray<MetricaConectorIoT> {
    return [...this.metricas];
  }
}
