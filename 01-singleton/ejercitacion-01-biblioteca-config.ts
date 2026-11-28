export class ConfiguracionBiblioteca {
  private static instancia: ConfiguracionBiblioteca;
  private nombreInstitucion: string;
  private maxLibrosPorSocio: number;
  private plazoDevolucionDias: number;

  private constructor(
    nombreInstitucion: string = "Biblioteca Central",
    maxLibrosPorSocio: number = 3,
    plazoDevolucionDias: number = 14
  ) {
    this.nombreInstitucion = this.validarNombre(nombreInstitucion);
    this.maxLibrosPorSocio = this.validarPositivo(maxLibrosPorSocio, "maxLibrosPorSocio");
    this.plazoDevolucionDias = this.validarPositivo(plazoDevolucionDias, "plazoDevolucionDias");
  }

  public static obtenerInstancia(): ConfiguracionBiblioteca {
    if (!ConfiguracionBiblioteca.instancia) {
      ConfiguracionBiblioteca.instancia = new ConfiguracionBiblioteca();
    }
    return ConfiguracionBiblioteca.instancia;
  }

  private validarNombre(nombre: string): string {
    if (!nombre || nombre.trim().length === 0) {
      throw new Error("El nombre de la institución no puede estar vacío.");
    }
    return nombre.trim();
  }

  private validarPositivo(valor: number, campo: string): number {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new Error(`El campo ${campo} debe ser mayor que cero.`);
    }
    return valor;
  }

  public obtenerNombreInstitucion(): string {
    return this.nombreInstitucion;
  }

  public modificarNombreInstitucion(nuevoNombre: string): void {
    this.nombreInstitucion = this.validarNombre(nuevoNombre);
  }

  public obtenerMaxLibrosPorSocio(): number {
    return this.maxLibrosPorSocio;
  }

  public modificarMaxLibrosPorSocio(nuevoMax: number): void {
    this.maxLibrosPorSocio = this.validarPositivo(nuevoMax, "maxLibrosPorSocio");
  }

  public obtenerPlazoDevolucionDias(): number {
    return this.plazoDevolucionDias;
  }

  public modificarPlazoDevolucionDias(nuevosDias: number): void {
    this.plazoDevolucionDias = this.validarPositivo(nuevosDias, "plazoDevolucionDias");
  }
}
