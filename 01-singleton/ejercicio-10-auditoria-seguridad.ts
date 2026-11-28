export interface EventoAuditoria {
  readonly secuencia: number;
  readonly timestamp: string;
  readonly sesionId: string;
  readonly operador: string;
  readonly accion: string;
}

const CLAVE_INTERNA_AUDITORIA = Symbol("CLAVE_INTERNA_AUDITORIA");

export class AuditorSeguridad {
  private static instancia: AuditorSeguridad;
  private readonly eventos: EventoAuditoria[] = [];
  private secuenciaActual: number = 0;

  private constructor(clave: symbol) {
    if (clave !== CLAVE_INTERNA_AUDITORIA) {
      throw new Error("Instanciación directa prohibida. Use AuditorSeguridad.obtenerInstancia().");
    }
  }

  public static obtenerInstancia(): AuditorSeguridad {
    if (!AuditorSeguridad.instancia) {
      AuditorSeguridad.instancia = new AuditorSeguridad(CLAVE_INTERNA_AUDITORIA);
    }
    return AuditorSeguridad.instancia;
  }

  public registrarEvento(sesionId: string, operador: string, accion: string): EventoAuditoria {
    this.secuenciaActual += 1;
    const evento: EventoAuditoria = Object.freeze({
      secuencia: this.secuenciaActual,
      timestamp: new Date().toISOString(),
      sesionId,
      operador,
      accion,
    });

    this.eventos.push(evento);
    return evento;
  }

  public cantidadRegistros(): number {
    return this.eventos.length;
  }

  public obtenerTraza(): readonly EventoAuditoria[] {
    return this.eventos.map((e) => Object.freeze({ ...e }));
  }
}
