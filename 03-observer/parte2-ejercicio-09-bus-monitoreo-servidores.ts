export type SeveridadAlertaServidor = "CPU_90" | "MEMORIA_INSUFICIENTE" | "FALLO_DISCO";

export interface AlertaServidor {
  readonly nodoId: string;
  readonly severidad: SeveridadAlertaServidor;
  readonly descripcion: string;
  readonly metricas: Readonly<Record<string, number | string>>;
  readonly timestamp: string;
}

export interface SuscriptorAlertaServidor {
  readonly idServicio: string;
  onAlertaServidor(alerta: AlertaServidor): Promise<void> | void;
}

export class BusEventosMonitoreoServidores {
  private readonly oyentesPorSeveridad: Map<SeveridadAlertaServidor, Set<SuscriptorAlertaServidor>> =
    new Map([
      ["CPU_90", new Set()],
      ["MEMORIA_INSUFICIENTE", new Set()],
      ["FALLO_DISCO", new Set()],
    ]);

  public suscribir(severidad: SeveridadAlertaServidor, suscriptor: SuscriptorAlertaServidor): void {
    const grupo = this.oyentesPorSeveridad.get(severidad);
    if (!grupo) {
      throw new Error(`Severidad no soportada: ${severidad}`);
    }
    grupo.add(suscriptor);
  }

  public desuscribir(severidad: SeveridadAlertaServidor, suscriptor: SuscriptorAlertaServidor): void {
    this.oyentesPorSeveridad.get(severidad)?.delete(suscriptor);
  }

  public async publicarAlerta(
    nodoId: string,
    severidad: SeveridadAlertaServidor,
    descripcion: string,
    metricas: Readonly<Record<string, number | string>> = {}
  ): Promise<void> {
    if (!nodoId.trim() || !descripcion.trim()) {
      throw new Error("El ID de nodo y la descripción son obligatorios.");
    }

    const grupo = this.oyentesPorSeveridad.get(severidad);
    if (!grupo || grupo.size === 0) {
      return;
    }

    const alerta: AlertaServidor = Object.freeze({
      nodoId: nodoId.trim(),
      severidad,
      descripcion: descripcion.trim(),
      metricas: Object.freeze({ ...metricas }),
      timestamp: new Date().toISOString(),
    });

    const instantanea = Array.from(grupo);
    for (const suscriptor of instantanea) {
      try {
        await suscriptor.onAlertaServidor(alerta);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.error(
          `[BUS MONITOREO] Fallo en "${suscriptor.idServicio}" al manejar ${severidad} en ${alerta.nodoId}: ${msg}`
        );
      }
    }
  }
}

export class ContingenciaAutoscalingServicio implements SuscriptorAlertaServidor {
  public readonly accionesEjecutadas: string[] = [];

  public async onAlertaServidor(alerta: AlertaServidor): Promise<void> {
    await Promise.resolve();
    const accion = `Escalar réplicas para nodo ${alerta.nodoId} por ${alerta.severidad}.`;
    this.accionesEjecutadas.push(accion);
    console.log(`[AUTOSCALING] ${accion}`);
  }
}

export class ContingenciaStorageServicio implements SuscriptorAlertaServidor {
  public readonly fallosRegistrados: string[] = [];

  public onAlertaServidor(alerta: AlertaServidor): void {
    if (alerta.severidad === "FALLO_DISCO") {
      throw new Error(`RAID degradado sin disco de repuesto en ${alerta.nodoId}`);
    }
    const msg = `Liberando caché temporal en ${alerta.nodoId}.`;
    this.fallosRegistrados.push(msg);
    console.log(`[STORAGE] ${msg}`);
  }
}
