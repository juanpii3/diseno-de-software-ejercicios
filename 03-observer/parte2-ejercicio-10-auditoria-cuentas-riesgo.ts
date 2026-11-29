export type NivelRiesgoCuenta = "BAJO" | "MODERADO" | "ALTO" | "RESTRINGIDO";

export interface CambioRiesgoCuentaCorporativa {
  readonly cuentaId: string;
  readonly razonSocial: string;
  readonly nivelAnterior: NivelRiesgoCuenta;
  readonly nivelNuevo: NivelRiesgoCuenta;
  readonly justificacion: string;
  readonly ocurridoEn: string;
}

export interface ObservadorRegulatorioCuenta {
  readonly entidad: string;
  evaluarCambio(evento: CambioRiesgoCuentaCorporativa): Promise<void> | void;
}

export interface ResultadoEntidadNotificada {
  readonly entidad: string;
  readonly notificada: boolean;
  readonly incidencia?: string;
}

export interface RegistroAuditoriaCorporativa {
  readonly cuentaId: string;
  readonly nivelNuevo: NivelRiesgoCuenta;
  readonly ocurridoEn: string;
  readonly entidades: readonly ResultadoEntidadNotificada[];
}

export class MotorRiesgoCuentaCorporativa {
  private readonly observadores: ObservadorRegulatorioCuenta[] = [];
  private readonly auditoria: RegistroAuditoriaCorporativa[] = [];
  private lockEjecucion = false;

  public registrarObservador(observador: ObservadorRegulatorioCuenta): void {
    const yaExiste = this.observadores.some((o) => o.entidad === observador.entidad);
    if (!yaExiste) {
      this.observadores.push(observador);
    }
  }

  public removerObservador(entidad: string): void {
    const indice = this.observadores.findIndex((o) => o.entidad === entidad);
    if (indice !== -1) {
      this.observadores.splice(indice, 1);
    }
  }

  private async adquirirLock(): Promise<void> {
    while (this.lockEjecucion) {
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    this.lockEjecucion = true;
  }

  private liberarLock(): void {
    this.lockEjecucion = false;
  }

  public async cambiarNivelRiesgo(
    cuentaId: string,
    razonSocial: string,
    nivelAnterior: NivelRiesgoCuenta,
    nivelNuevo: NivelRiesgoCuenta,
    justificacion: string
  ): Promise<RegistroAuditoriaCorporativa> {
    if (!cuentaId.trim() || !razonSocial.trim() || !justificacion.trim()) {
      throw new Error("cuentaId, razonSocial y justificacion son obligatorios.");
    }

    await this.adquirirLock();
    try {
      const evento: CambioRiesgoCuentaCorporativa = Object.freeze({
        cuentaId: cuentaId.trim(),
        razonSocial: razonSocial.trim(),
        nivelAnterior,
        nivelNuevo,
        justificacion: justificacion.trim(),
        ocurridoEn: new Date().toISOString(),
      });

      const listaCongelada = [...this.observadores];
      const resultados: ResultadoEntidadNotificada[] = [];

      for (const obs of listaCongelada) {
        try {
          await obs.evaluarCambio(evento);
          resultados.push(
            Object.freeze({
              entidad: obs.entidad,
              notificada: true,
            })
          );
        } catch (err) {
          const detalle = err instanceof Error ? err.message : String(err);
          resultados.push(
            Object.freeze({
              entidad: obs.entidad,
              notificada: false,
              incidencia: detalle,
            })
          );
        }
      }

      const registro: RegistroAuditoriaCorporativa = Object.freeze({
        cuentaId: evento.cuentaId,
        nivelNuevo: evento.nivelNuevo,
        ocurridoEn: evento.ocurridoEn,
        entidades: Object.freeze(resultados),
      });

      this.auditoria.push(registro);
      return registro;
    } finally {
      this.liberarLock();
    }
  }

  public obtenerRegistrosAuditoria(): readonly RegistroAuditoriaCorporativa[] {
    return this.auditoria.map((item) =>
      Object.freeze({
        ...item,
        entidades: Object.freeze([...item.entidades]),
      })
    );
  }
}

export class PrevencionLavadoActivosObserver implements ObservadorRegulatorioCuenta {
  public readonly entidad = "PrevencionLavadoActivos";

  public evaluarCambio(evento: CambioRiesgoCuentaCorporativa): void {
    console.log(
      `[AML CORPORATIVO] Cuenta ${evento.cuentaId} (${evento.razonSocial}): ${evento.nivelAnterior} -> ${evento.nivelNuevo}`
    );
  }
}

export class AnalisisLegalCorporativoObserver implements ObservadorRegulatorioCuenta {
  public readonly entidad = "AnalisisLegalCorporativo";

  public evaluarCambio(evento: CambioRiesgoCuentaCorporativa): void {
    if (evento.nivelNuevo === "RESTRINGIDO") {
      throw new Error("Revisión legal externa pendiente de firma apoderado.");
    }
    console.log(`[LEGAL] Dictamen actualizado para cuenta ${evento.cuentaId}.`);
  }
}

export class ReguladorInternacionalObserver implements ObservadorRegulatorioCuenta {
  public readonly entidad = "ReguladorInternacional";

  public async evaluarCambio(evento: CambioRiesgoCuentaCorporativa): Promise<void> {
    await Promise.resolve();
    console.log(`[REGULADOR INT] Reporte enviado para cuenta ${evento.cuentaId} (${evento.nivelNuevo}).`);
  }
}
