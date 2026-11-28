export class ConfiguracionApp {
  private static instancia: ConfiguracionApp;
  private readonly propiedades: Map<string, string>;

  private constructor() {
    this.propiedades = new Map<string, string>();
    this.cargarConfiguracionInicial();
  }

  private cargarConfiguracionInicial(): void {
    // Simulación de lectura única desde archivo maestro al iniciar
    this.propiedades.set("app.nombre", "SistemaCentral");
    this.propiedades.set("app.entorno", "produccion");
    this.propiedades.set("app.timeoutMs", "5000");
  }

  public static obtenerInstancia(): ConfiguracionApp {
    if (!ConfiguracionApp.instancia) {
      ConfiguracionApp.instancia = new ConfiguracionApp();
    }
    return ConfiguracionApp.instancia;
  }

  public obtenerParametro(clave: string): string | undefined {
    return this.propiedades.get(clave);
  }
}
