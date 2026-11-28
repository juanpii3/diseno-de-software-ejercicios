export type SectorBiblioteca = "PRESTAMOS" | "DEVOLUCIONES" | "ATENCION_SOCIOS";

export interface ActividadBiblioteca {
  readonly fecha: string;
  readonly hora: string;
  readonly sector: SectorBiblioteca;
  readonly descripcion: string;
}

export class RegistroActividadesBiblioteca {
  private static instancia: RegistroActividadesBiblioteca;
  private readonly actividades: ActividadBiblioteca[] = [];

  private constructor() {}

  public static obtenerInstancia(): RegistroActividadesBiblioteca {
    if (!RegistroActividadesBiblioteca.instancia) {
      RegistroActividadesBiblioteca.instancia = new RegistroActividadesBiblioteca();
    }
    return RegistroActividadesBiblioteca.instancia;
  }

  public registrarActividad(
    sector: SectorBiblioteca,
    descripcion: string,
    fechaHora: Date = new Date()
  ): void {
    const fecha = fechaHora.toISOString().split("T")[0];
    const hora = fechaHora.toTimeString().split(" ")[0];
    this.actividades.push(
      Object.freeze({
        fecha,
        hora,
        sector,
        descripcion,
      })
    );
  }

  public obtenerHistorial(): readonly ActividadBiblioteca[] {
    return this.actividades.map((act) => Object.freeze({ ...act }));
  }

  public filtrarPorSector(sector: SectorBiblioteca): readonly ActividadBiblioteca[] {
    return this.actividades
      .filter((act) => act.sector === sector)
      .map((act) => Object.freeze({ ...act }));
  }

  public cantidadTotal(): number {
    return this.actividades.length;
  }
}
