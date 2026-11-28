export class GestorConexionBD {
  private static instancia: GestorConexionBD;
  private conectada: boolean = false;
  private readonly cadenaConexion: string;

  private constructor(cadenaConexion: string = "db://localhost:5432/app_db") {
    this.cadenaConexion = cadenaConexion;
    this.conectar();
  }

  private conectar(): void {
    if (!this.conectada) {
      this.conectada = true;
      console.log(`[BD] Conexión física abierta hacia ${this.cadenaConexion}`);
    }
  }

  public static obtenerInstancia(): GestorConexionBD {
    if (!GestorConexionBD.instancia) {
      GestorConexionBD.instancia = new GestorConexionBD();
    }
    return GestorConexionBD.instancia;
  }

  public estaConectada(): boolean {
    return this.conectada;
  }

  public consultar(sql: string): string {
    this.asegurarConexion();
    return `[SELECT en ${this.cadenaConexion}] -> ${sql}`;
  }

  public actualizar(sql: string): string {
    this.asegurarConexion();
    return `[MUTACIÓN en ${this.cadenaConexion}] -> ${sql}`;
  }

  private asegurarConexion(): void {
    if (!this.conectada) {
      this.conectar();
    }
  }
}
