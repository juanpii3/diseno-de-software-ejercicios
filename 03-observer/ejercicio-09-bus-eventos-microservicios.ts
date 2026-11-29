export interface EventoDominio<TPayload = unknown> {
  readonly tipo: string;
  readonly payload: TPayload;
  readonly emitidoEn: string;
}

export interface SuscriptorEvento {
  readonly id: string;
  manejar(evento: EventoDominio): void | Promise<void>;
}

export class BusEventosCentralizado {
  private readonly oyentesPorTipo: Map<string, Set<SuscriptorEvento>> = new Map();

  public suscribir(tipoEvento: string, suscriptor: SuscriptorEvento): void {
    const clave = tipoEvento.trim();
    if (!clave) {
      throw new Error("El tipo de evento no puede estar vacío.");
    }
    const grupo = this.oyentesPorTipo.get(clave) ?? new Set<SuscriptorEvento>();
    grupo.add(suscriptor);
    this.oyentesPorTipo.set(clave, grupo);
  }

  public desuscribir(tipoEvento: string, suscriptor: SuscriptorEvento): void {
    this.oyentesPorTipo.get(tipoEvento.trim())?.delete(suscriptor);
  }

  public async publicar<TPayload>(tipoEvento: string, payload: TPayload): Promise<void> {
    const clave = tipoEvento.trim();
    const grupo = this.oyentesPorTipo.get(clave);
    if (!grupo || grupo.size === 0) {
      return;
    }

    const evento: EventoDominio<TPayload> = Object.freeze({
      tipo: clave,
      payload,
      emitidoEn: new Date().toISOString(),
    });

    const suscriptoresActuales = Array.from(grupo);
    for (const suscriptor of suscriptoresActuales) {
      try {
        await suscriptor.manejar(evento);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.error(
          `[BUS EVENTOS] Error en suscriptor "${suscriptor.id}" al procesar "${clave}": ${msg}`
        );
      }
    }
  }
}

export class ServicioFacturacionSuscriptor implements SuscriptorEvento {
  public readonly id = "ServicioFacturacion";
  public readonly facturasEmitidas: string[] = [];

  public async manejar(evento: EventoDominio<{ ordenId?: string }>): Promise<void> {
    await Promise.resolve();
    const orden = evento.payload?.ordenId ?? "SIN-ID";
    this.facturasEmitidas.push(orden);
    console.log(`[FACTURACIÓN] Evento ${evento.tipo} procesado para orden ${orden}.`);
  }
}

export class ServicioBienvenidaSuscriptor implements SuscriptorEvento {
  public readonly id = "ServicioBienvenida";
  public readonly emailsEnviados: string[] = [];

  public manejar(evento: EventoDominio<{ email?: string }>): void {
    const email = evento.payload?.email ?? "usuario@desconocido.com";
    this.emailsEnviados.push(email);
    console.log(`[BIENVENIDA] Enviando correo inicial a ${email}.`);
  }
}
