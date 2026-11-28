export interface TicketAtencion {
  readonly numero: number;
  readonly terminal: string;
  readonly emitidoEn: string;
}

export class GeneradorNumerosAtencion {
  private static instancia: GeneradorNumerosAtencion;
  private contadorActual: number = 0;
  private readonly historial: TicketAtencion[] = [];

  private constructor() {}

  public static obtenerInstancia(): GeneradorNumerosAtencion {
    if (!GeneradorNumerosAtencion.instancia) {
      GeneradorNumerosAtencion.instancia = new GeneradorNumerosAtencion();
    }
    return GeneradorNumerosAtencion.instancia;
  }

  public solicitarNumero(terminal: string): TicketAtencion {
    if (!terminal.trim()) {
      throw new Error("El identificador de terminal es obligatorio.");
    }
    this.contadorActual += 1;
    const ticket: TicketAtencion = Object.freeze({
      numero: this.contadorActual,
      terminal: terminal.trim(),
      emitidoEn: new Date().toISOString(),
    });
    this.historial.push(ticket);
    return ticket;
  }

  public consultarUltimoNumero(): number {
    return this.contadorActual;
  }

  public obtenerHistorial(): readonly TicketAtencion[] {
    return this.historial.map((t) => Object.freeze({ ...t }));
  }
}
