export type TipoOperacionEmpleado = "ALTA" | "BAJA" | "MODIFICACION";

export interface EventoAuditoriaEmpleado {
  readonly operacion: TipoOperacionEmpleado;
  readonly legajoEmpleado: string;
  readonly detalle: string;
  readonly timestamp: string;
}

export interface OyenteAuditoriaEmpleado {
  registrarEvento(evento: EventoAuditoriaEmpleado): void;
}

export class ServicioGestionEmpleados {
  private readonly oyentes: Set<OyenteAuditoriaEmpleado> = new Set();
  private readonly empleados: Map<string, string> = new Map();

  public suscribirAuditor(oyente: OyenteAuditoriaEmpleado): void {
    this.oyentes.add(oyente);
  }

  public desuscribirAuditor(oyente: OyenteAuditoriaEmpleado): void {
    this.oyentes.delete(oyente);
  }

  public darDeAlta(legajo: string, nombreCompleto: string): void {
    this.empleados.set(legajo, nombreCompleto);
    this.emitirEvento("ALTA", legajo, `Alta de empleado: ${nombreCompleto}`);
  }

  public modificarEmpleado(legajo: string, nuevoNombre: string): void {
    if (!this.empleados.has(legajo)) {
      throw new Error(`No existe empleado con legajo ${legajo}.`);
    }
    this.empleados.set(legajo, nuevoNombre);
    this.emitirEvento("MODIFICACION", legajo, `Datos actualizados a: ${nuevoNombre}`);
  }

  public darDeBaja(legajo: string): void {
    if (!this.empleados.has(legajo)) {
      throw new Error(`No existe empleado con legajo ${legajo}.`);
    }
    this.empleados.delete(legajo);
    this.emitirEvento("BAJA", legajo, `Baja de legajo ${legajo}`);
  }

  private emitirEvento(
    operacion: TipoOperacionEmpleado,
    legajoEmpleado: string,
    detalle: string
  ): void {
    const evento: EventoAuditoriaEmpleado = Object.freeze({
      operacion,
      legajoEmpleado,
      detalle,
      timestamp: new Date().toISOString(),
    });
    for (const oyente of this.oyentes) {
      oyente.registrarEvento(evento);
    }
  }
}

export class AuditorConsolaEmpleados implements OyenteAuditoriaEmpleado {
  public registrarEvento(evento: EventoAuditoriaEmpleado): void {
    console.log(
      `[AUDITORÍA CONSOLA] [${evento.operacion}] Legajo ${evento.legajoEmpleado}: ${evento.detalle} (${evento.timestamp})`
    );
  }
}

export class AuditorArchivoEmpleados implements OyenteAuditoriaEmpleado {
  private readonly bitacora: string[] = [];

  constructor(private readonly rutaArchivo: string) {}

  public registrarEvento(evento: EventoAuditoriaEmpleado): void {
    const linea = `${evento.timestamp} | ${evento.operacion} | ${evento.legajoEmpleado} | ${evento.detalle}`;
    this.bitacora.push(linea);
  }

  public obtenerBitacora(): readonly string[] {
    return [...this.bitacora];
  }

  public obtenerRuta(): string {
    return this.rutaArchivo;
  }
}
