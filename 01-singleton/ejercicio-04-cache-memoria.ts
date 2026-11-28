export class CacheMemoria<T = unknown> {
  private static instancia: CacheMemoria<unknown>;
  private almacen: Map<string, T> | null = null;

  private constructor() {}

  public static obtenerInstancia<V = unknown>(): CacheMemoria<V> {
    if (!CacheMemoria.instancia) {
      CacheMemoria.instancia = new CacheMemoria<V>();
    }
    return CacheMemoria.instancia as CacheMemoria<V>;
  }

  private obtenerAlmacen(): Map<string, T> {
    // Inicialización diferida (Lazy Initialization)
    if (this.almacen === null) {
      this.almacen = new Map<string, T>();
    }
    return this.almacen;
  }

  public existe(clave: string): boolean {
    return this.obtenerAlmacen().has(clave);
  }

  public guardar(clave: string, valor: T): void {
    this.obtenerAlmacen().set(clave, valor);
  }

  public actualizar(clave: string, valor: T): boolean {
    const cache = this.obtenerAlmacen();
    if (!cache.has(clave)) {
      return false;
    }
    cache.set(clave, valor);
    return true;
  }

  public obtener(clave: string): T | undefined {
    return this.obtenerAlmacen().get(clave);
  }

  public eliminar(clave: string): boolean {
    return this.obtenerAlmacen().delete(clave);
  }
}
