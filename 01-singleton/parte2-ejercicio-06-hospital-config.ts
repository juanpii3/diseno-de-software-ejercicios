export class ConfiguracionHospital {
  private static instancia: ConfiguracionHospital | null = null;
  private nombreHospital: string;
  private horarioApertura: string;
  private horarioCierre: string;
  private duracionTurnoMinutos: number;

  private constructor(
    nombreHospital: string = "Hospital General",
    horarioApertura: string = "08:00",
    horarioCierre: string = "20:00",
    duracionTurnoMinutos: number = 30
  ) {
    this.nombreHospital = this.validarTexto(nombreHospital, "nombreHospital");
    this.validarHorarios(horarioApertura, horarioCierre);
    this.horarioApertura = horarioApertura;
    this.horarioCierre = horarioCierre;
    this.duracionTurnoMinutos = this.validarDuracion(duracionTurnoMinutos);
  }

  // Inicialización diferida (Lazy)
  public static obtenerInstancia(): ConfiguracionHospital {
    if (ConfiguracionHospital.instancia === null) {
      ConfiguracionHospital.instancia = new ConfiguracionHospital();
    }
    return ConfiguracionHospital.instancia;
  }

  private validarTexto(valor: string, campo: string): string {
    if (!valor || valor.trim().length === 0) {
      throw new Error(`El campo ${campo} no puede estar vacío.`);
    }
    return valor.trim();
  }

  private validarDuracion(minutos: number): number {
    if (!Number.isFinite(minutos) || minutos <= 0) {
      throw new Error("La duración del turno debe ser mayor que cero.");
    }
    return minutos;
  }

  private validarHorarios(apertura: string, cierre: string): void {
    const [hAp, mAp] = apertura.split(":").map(Number);
    const [hCi, mCi] = cierre.split(":").map(Number);
    const minutosApertura = hAp * 60 + mAp;
    const minutosCierre = hCi * 60 + mCi;

    if (
      Number.isNaN(minutosApertura) ||
      Number.isNaN(minutosCierre) ||
      minutosCierre <= minutosApertura
    ) {
      throw new Error("El horario de cierre debe ser posterior al horario de apertura.");
    }
  }

  public obtenerConfiguracion() {
    return {
      nombreHospital: this.nombreHospital,
      horarioApertura: this.horarioApertura,
      horarioCierre: this.horarioCierre,
      duracionTurnoMinutos: this.duracionTurnoMinutos,
    };
  }

  public actualizarConfiguracion(params: {
    nombreHospital?: string;
    horarioApertura?: string;
    horarioCierre?: string;
    duracionTurnoMinutos?: number;
  }): void {
    const nuevoNombre =
      params.nombreHospital !== undefined
        ? this.validarTexto(params.nombreHospital, "nombreHospital")
        : this.nombreHospital;
    const nuevaApertura = params.horarioApertura ?? this.horarioApertura;
    const nuevoCierre = params.horarioCierre ?? this.horarioCierre;
    const nuevaDuracion =
      params.duracionTurnoMinutos !== undefined
        ? this.validarDuracion(params.duracionTurnoMinutos)
        : this.duracionTurnoMinutos;

    this.validarHorarios(nuevaApertura, nuevoCierre);

    this.nombreHospital = nuevoNombre;
    this.horarioApertura = nuevaApertura;
    this.horarioCierre = nuevoCierre;
    this.duracionTurnoMinutos = nuevaDuracion;
  }
}
