export interface ConexionBaseDatos {
  conectar(): string;
  ejecutarConsultaPrueba(sql: string): string;
}

export class ConexionSQLite implements ConexionBaseDatos {
  private conectada = false;

  constructor(private readonly rutaArchivo: string) {}

  public conectar(): string {
    this.conectada = true;
    return `[SQLite] Conectado a archivo local: ${this.rutaArchivo}`;
  }

  public ejecutarConsultaPrueba(sql: string): string {
    if (!this.conectada) {
      this.conectar();
    }
    return `[SQLite | ${this.rutaArchivo}] Ejecutando prueba: ${sql}`;
  }
}

export class ConexionPostgreSQL implements ConexionBaseDatos {
  private conectada = false;

  constructor(
    private readonly host: string,
    private readonly puerto: number,
    private readonly baseDatos: string
  ) {}

  public conectar(): string {
    this.conectada = true;
    return `[PostgreSQL] Conectado a ${this.host}:${this.puerto}/${this.baseDatos}`;
  }

  public ejecutarConsultaPrueba(sql: string): string {
    if (!this.conectada) {
      this.conectar();
    }
    return `[PostgreSQL | ${this.baseDatos}] Ejecutando prueba: ${sql}`;
  }
}

export abstract class FactoriaConexionBD {
  public abstract crearConexion(): ConexionBaseDatos;

  public probarConexion(consulta: string = "SELECT 1"): string {
    const conexion = this.crearConexion();
    return conexion.ejecutarConsultaPrueba(consulta);
  }
}

export class FactoriaSQLite extends FactoriaConexionBD {
  constructor(private readonly rutaArchivo: string) {
    super();
  }

  public crearConexion(): ConexionBaseDatos {
    return new ConexionSQLite(this.rutaArchivo);
  }
}

export class FactoriaPostgreSQL extends FactoriaConexionBD {
  constructor(
    private readonly host: string,
    private readonly puerto: number,
    private readonly baseDatos: string
  ) {
    super();
  }

  public crearConexion(): ConexionBaseDatos {
    return new ConexionPostgreSQL(this.host, this.puerto, this.baseDatos);
  }
}
