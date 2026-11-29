export type NivelRiesgoCliente = "BAJO" | "MEDIO" | "ALTO" | "CRITICO";

export interface CambioPerfilRiesgo {
  readonly idCliente: string;
  readonly riesgoAnterior: NivelRiesgoCliente;
  readonly riesgoNuevo: NivelRiesgoCliente;
  readonly motivo: string;
  readonly timestamp: string;
}

export interface ObservadorCumplimientoRiesgo {
  readonly nombreModulo: string;
  procesarCambioRiesgo(evento: CambioPerfilRiesgo): Promise<void> | void;
}

export interface ResultadoNotificacionObservador {
  readonly nombreModulo: string;
  readonly exito: boolean;
  readonly detalleError?: string;
}

export interface ReporteAuditoriaRiesgo {
  readonly idCliente: string;
  readonly riesgoNuevo: NivelRiesgoCliente;
  readonly timestamp: string;
  readonly resultados: readonly ResultadoNotificacionObservador[];
}

export class GestorPerfilRiesgoBancario {
  private readonly observadores: ObservadorCumplimientoRiesgo[] = [];
  private readonly reportes: ReporteAuditoriaRiesgo[] = [];
  private lockNotificacion = false;

  public suscribir(observador: ObservadorCumplimientoRiesgo): void {
    const existe = this.observadores.some((o) => o.nombreModulo === observador.nombreModulo);
    if (!existe) {
      this.observadores.push(observador);
    }
  }

  public desuscribir(nombreModulo: string): void {
    const idx = this.observadores.findIndex((o) => o.nombreModulo === nombreModulo);
    if (idx !== -1) {
      this.observadores.splice(idx, 1);
    }
  }

  private async adquirirLock(): Promise<void> {
    while (this.lockNotificacion) {
      await new Promise((r) => setTimeout(r, 1));
    }
    this.lockNotificacion = true;
  }

  private liberarLock(): void {
    this.lockNotificacion = false;
  }

  public async actualizarNivelRiesgo(
    idCliente: string,
    riesgoAnterior: NivelRiesgoCliente,
    riesgoNuevo: NivelRiesgoCliente,
    motivo: string
  ): Promise<ReporteAuditoriaRiesgo> {
    if (!idCliente.trim() || !motivo.trim()) {
      throw new Error("El ID de cliente y el motivo son obligatorios.");
    }

    await this.adquirirLock();
    try {
      const evento: CambioPerfilRiesgo = Object.freeze({
        idCliente: idCliente.trim(),
        riesgoAnterior,
        riesgoNuevo,
        motivo: motivo.trim(),
        timestamp: new Date().toISOString(),
      });

      const instantaneaObservadores = [...this.observadores];
      const resultados: ResultadoNotificacionObservador[] = [];

      for (const obs of instantaneaObservadores) {
        try {
          await obs.procesarCambioRiesgo(evento);
          resultados.push(
            Object.freeze({
              nombreModulo: obs.nombreModulo,
              exito: true,
            })
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          resultados.push(
            Object.freeze({
              nombreModulo: obs.nombreModulo,
              exito: false,
              detalleError: msg,
            })
          );
        }
      }

      const reporte: ReporteAuditoriaRiesgo = Object.freeze({
        idCliente: evento.idCliente,
        riesgoNuevo: evento.riesgoNuevo,
        timestamp: evento.timestamp,
        resultados: Object.freeze(resultados),
      });

      this.reportes.push(reporte);
      return reporte;
    } finally {
      this.liberarLock();
    }
  }

  public obtenerReportes(): readonly ReporteAuditoriaRiesgo[] {
    return this.reportes.map((r) =>
      Object.freeze({
        ...r,
        resultados: Object.freeze([...r.resultados]),
      })
    );
  }
}

export class CumplimientoLegalObserver implements ObservadorCumplimientoRiesgo {
  public readonly nombreModulo = "CumplimientoLegal";

  public procesarCambioRiesgo(evento: CambioPerfilRiesgo): void {
    console.log(
      `[CUMPLIMIENTO LEGAL] Cliente ${evento.idCliente}: ${evento.riesgoAnterior} -> ${evento.riesgoNuevo} (${evento.motivo})`
    );
  }
}

export class PrevencionLavadoDineroObserver implements ObservadorCumplimientoRiesgo {
  public readonly nombreModulo = "PrevencionLavadoDinero";

  public procesarCambioRiesgo(evento: CambioPerfilRiesgo): void {
    if (evento.riesgoNuevo === "CRITICO") {
      throw new Error("Falla temporal en motor AML al evaluar riesgo CRITICO.");
    }
    console.log(`[AML] Revisión de operaciones activada para cliente ${evento.idCliente}.`);
  }
}

export class ReporteRegulatorioObserver implements ObservadorCumplimientoRiesgo {
  public readonly nombreModulo = "ReporteRegulatorio";

  public async procesarCambioRiesgo(evento: CambioPerfilRiesgo): Promise<void> {
    await Promise.resolve();
    console.log(`[REPORTE REGULATORIO] Generado expediente para ${evento.idCliente}.`);
  }
}
