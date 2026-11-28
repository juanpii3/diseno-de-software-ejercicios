export interface TurnoConsultorio {
  readonly profesional: string;
  readonly fecha: string;
  readonly horario: string;
  readonly paciente: string;
}

export class AdministradorTurnosConsultorio {
  private static instancia: AdministradorTurnosConsultorio;
  private static bloqueandoInstancia: boolean = false;
  private readonly horariosDisponibles: Map<string, Set<string>> = new Map();
  private readonly turnosAsignados: Map<string, TurnoConsultorio> = new Map();

  private constructor() {}

  public static async obtenerInstancia(): Promise<AdministradorTurnosConsultorio> {
    if (AdministradorTurnosConsultorio.instancia) {
      return AdministradorTurnosConsultorio.instancia;
    }
    while (AdministradorTurnosConsultorio.bloqueandoInstancia) {
      await new Promise((r) => setTimeout(r, 1));
    }
    AdministradorTurnosConsultorio.bloqueandoInstancia = true;
    try {
      if (!AdministradorTurnosConsultorio.instancia) {
        AdministradorTurnosConsultorio.instancia = new AdministradorTurnosConsultorio();
      }
      return AdministradorTurnosConsultorio.instancia;
    } finally {
      AdministradorTurnosConsultorio.bloqueandoInstancia = false;
    }
  }

  private claveAgenda(profesional: string, fecha: string): string {
    return `${profesional.trim().toLowerCase()}|${fecha.trim()}`;
  }

  private claveTurno(profesional: string, fecha: string, horario: string): string {
    return `${profesional.trim().toLowerCase()}|${fecha.trim()}|${horario.trim()}`;
  }

  public cargarAgenda(profesional: string, fecha: string, horarios: string[]): void {
    const agendaKey = this.claveAgenda(profesional, fecha);
    const setHorarios = this.horariosDisponibles.get(agendaKey) ?? new Set<string>();
    for (const h of horarios) {
      setHorarios.add(h.trim());
    }
    this.horariosDisponibles.set(agendaKey, setHorarios);
  }

  // Operación atómica: verifica disponibilidad y asigna en un único paso
  public reservarTurno(
    paciente: string,
    profesional: string,
    fecha: string,
    horario: string
  ): boolean {
    const agendaKey = this.claveAgenda(profesional, fecha);
    const turnoKey = this.claveTurno(profesional, fecha, horario);
    const disponibles = this.horariosDisponibles.get(agendaKey);

    if (!disponibles || !disponibles.has(horario.trim())) {
      return false;
    }
    if (this.turnosAsignados.has(turnoKey)) {
      return false;
    }

    disponibles.delete(horario.trim());
    this.turnosAsignados.set(
      turnoKey,
      Object.freeze({
        profesional: profesional.trim(),
        fecha: fecha.trim(),
        horario: horario.trim(),
        paciente: paciente.trim(),
      })
    );
    return true;
  }

  public cancelarTurno(profesional: string, fecha: string, horario: string): boolean {
    const turnoKey = this.claveTurno(profesional, fecha, horario);
    if (!this.turnosAsignados.has(turnoKey)) {
      return false;
    }
    this.turnosAsignados.delete(turnoKey);

    const agendaKey = this.claveAgenda(profesional, fecha);
    const disponibles = this.horariosDisponibles.get(agendaKey) ?? new Set<string>();
    disponibles.add(horario.trim());
    this.horariosDisponibles.set(agendaKey, disponibles);
    return true;
  }

  public consultarAgenda(profesional: string, fecha: string): {
    disponibles: string[];
    asignados: TurnoConsultorio[];
  } {
    const agendaKey = this.claveAgenda(profesional, fecha);
    const disponibles = Array.from(this.horariosDisponibles.get(agendaKey) ?? []);
    const asignados = Array.from(this.turnosAsignados.values()).filter(
      (t) =>
        t.profesional.toLowerCase() === profesional.trim().toLowerCase() &&
        t.fecha === fecha.trim()
    );
    return { disponibles, asignados };
  }
}
