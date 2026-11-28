export type NivelLog = "INFO" | "WARNING" | "ERROR";

export class Logger {
  private static instancia: Logger;
  private readonly historial: string[] = [];

  private constructor() {}

  public static obtenerInstancia(): Logger {
    if (!Logger.instancia) {
      Logger.instancia = new Logger();
    }
    return Logger.instancia;
  }

  public registrar(nivel: NivelLog, mensaje: string): void {
    const timestamp = new Date().toISOString();
    const entrada = `[${timestamp}] [${nivel}] ${mensaje}`;
    this.historial.push(entrada);
    console.log(entrada);
  }

  public info(mensaje: string): void {
    this.registrar("INFO", mensaje);
  }

  public warning(mensaje: string): void {
    this.registrar("WARNING", mensaje);
  }

  public error(mensaje: string): void {
    this.registrar("ERROR", mensaje);
  }

  public obtenerLogs(): readonly string[] {
    return [...this.historial];
  }
}
