export interface PrestamoActivo {
  readonly idEjemplar: string;
  readonly idSocio: string;
  readonly fecha: string;
}

export class AdministradorPrestamos {
  private static instancia: AdministradorPrestamos;
  private readonly prestamosActivos: Map<string, PrestamoActivo> = new Map();

  private constructor() {}

  public static obtenerInstancia(): AdministradorPrestamos {
    if (!AdministradorPrestamos.instancia) {
      AdministradorPrestamos.instancia = new AdministradorPrestamos();
    }
    return AdministradorPrestamos.instancia;
  }

  public registrarPrestamo(idEjemplar: string, idSocio: string, fecha: string): boolean {
    const ejemplar = idEjemplar.trim();
    const socio = idSocio.trim();
    if (!ejemplar || !socio || !fecha.trim()) {
      throw new Error("Ejemplar, socio y fecha son obligatorios.");
    }
    if (this.prestamosActivos.has(ejemplar)) {
      return false;
    }
    this.prestamosActivos.set(ejemplar, {
      idEjemplar: ejemplar,
      idSocio: socio,
      fecha: fecha.trim(),
    });
    return true;
  }

  public registrarDevolucion(idEjemplar: string): boolean {
    const ejemplar = idEjemplar.trim();
    if (!this.prestamosActivos.has(ejemplar)) {
      return false;
    }
    return this.prestamosActivos.delete(ejemplar);
  }

  public consultarPrestamosPorSocio(idSocio: string): PrestamoActivo[] {
    const socio = idSocio.trim();
    return Array.from(this.prestamosActivos.values())
      .filter((p) => p.idSocio === socio)
      .map((p) => ({ ...p }));
  }
}
