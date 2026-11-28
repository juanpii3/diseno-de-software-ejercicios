export interface CanalAlerta {
  enviarAlerta(mensaje: string): string;
}

export class AlertaConsola implements CanalAlerta {
  public enviarAlerta(mensaje: string): string {
    const salida = `[ALERTA CONSOLA] ${new Date().toISOString()} - ${mensaje}`;
    console.log(salida);
    return salida;
  }
}

export class AlertaArchivoRegistro implements CanalAlerta {
  private readonly lineasLog: string[] = [];

  constructor(private readonly rutaLog: string) {}

  public enviarAlerta(mensaje: string): string {
    const entrada = `[LOG -> ${this.rutaLog}] ${new Date().toISOString()} - ${mensaje}`;
    this.lineasLog.push(entrada);
    return entrada;
  }

  public obtenerRegistros(): readonly string[] {
    return [...this.lineasLog];
  }
}

export abstract class FactoriaAlerta {
  public abstract crearCanal(): CanalAlerta;

  public dispararAlerta(mensaje: string): string {
    const canal = this.crearCanal();
    return canal.enviarAlerta(mensaje);
  }
}

export class FactoriaAlertaConsola extends FactoriaAlerta {
  public crearCanal(): CanalAlerta {
    return new AlertaConsola();
  }
}

export class FactoriaAlertaArchivo extends FactoriaAlerta {
  constructor(private readonly rutaLog: string) {
    super();
  }

  public crearCanal(): CanalAlerta {
    return new AlertaArchivoRegistro(this.rutaLog);
  }
}
