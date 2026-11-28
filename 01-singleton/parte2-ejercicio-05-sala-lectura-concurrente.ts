export class GestorReservasSala {
  private static instancia: GestorReservasSala;
  private static bloqueada: boolean = false;
  private readonly capacidadMaxima: number = 10;
  private readonly reservasActivas: Set<string> = new Set();

  private constructor() {}

  private static async adquirirLockCreacion(): Promise<void> {
    while (GestorReservasSala.bloqueada) {
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    GestorReservasSala.bloqueada = true;
  }

  private static liberarLockCreacion(): void {
    GestorReservasSala.bloqueada = false;
  }

  public static async obtenerInstancia(): Promise<GestorReservasSala> {
    if (GestorReservasSala.instancia) {
      return GestorReservasSala.instancia;
    }
    await GestorReservasSala.adquirirLockCreacion();
    try {
      if (!GestorReservasSala.instancia) {
        GestorReservasSala.instancia = new GestorReservasSala();
      }
      return GestorReservasSala.instancia;
    } finally {
      GestorReservasSala.liberarLockCreacion();
    }
  }

  // Operación atómica: comprueba cupo y duplicado antes de registrar
  public reservarLugar(idSocio: string): boolean {
    const socio = idSocio.trim();
    if (!socio) {
      return false;
    }
    if (this.reservasActivas.has(socio)) {
      return false;
    }
    if (this.reservasActivas.size >= this.capacidadMaxima) {
      return false;
    }
    this.reservasActivas.add(socio);
    return true;
  }

  public cancelarReserva(idSocio: string): boolean {
    const socio = idSocio.trim();
    if (!this.reservasActivas.has(socio)) {
      return false;
    }
    return this.reservasActivas.delete(socio);
  }

  public obtenerLugaresDisponibles(): number {
    return Math.max(0, this.capacidadMaxima - this.reservasActivas.size);
  }

  public obtenerReservasActivas(): string[] {
    return Array.from(this.reservasActivas.values());
  }
}
