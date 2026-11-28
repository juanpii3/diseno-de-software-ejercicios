export interface ResumenMetrica {
  contador: number;
  latenciaPromedioMs: number;
  ultimaActualizacion: string;
}

export class MonitorMetricas {
  private static instancia: MonitorMetricas;
  private readonly maxMuestrasPorClave: number = 1000;
  private readonly contadores: Map<string, number> = new Map();
  private readonly latencias: Map<string, number[]> = new Map();
  private readonly actualizaciones: Map<string, string> = new Map();

  private constructor() {}

  public static obtenerInstancia(): MonitorMetricas {
    if (!MonitorMetricas.instancia) {
      MonitorMetricas.instancia = new MonitorMetricas();
    }
    return MonitorMetricas.instancia;
  }

  public registrarOperacion(nombreMetrica: string, latenciaMs: number, incremento: number = 1): void {
    const actualContador = this.contadores.get(nombreMetrica) ?? 0;
    this.contadores.set(nombreMetrica, actualContador + incremento);

    const lista = this.latencias.get(nombreMetrica) ?? [];
    lista.push(latenciaMs);

    // Control de capacidad para evitar desbordamiento de memoria
    if (lista.length > this.maxMuestrasPorClave) {
      lista.splice(0, lista.length - this.maxMuestrasPorClave);
    }

    this.latencias.set(nombreMetrica, lista);
    this.actualizaciones.set(nombreMetrica, new Date().toISOString());
  }

  public exportarResumen(): Record<string, ResumenMetrica> {
    const resumen: Record<string, ResumenMetrica> = {};

    for (const [clave, contador] of this.contadores.entries()) {
      const muestras = this.latencias.get(clave) ?? [];
      const suma = muestras.reduce((acc, val) => acc + val, 0);
      const promedio = muestras.length > 0 ? Number((suma / muestras.length).toFixed(2)) : 0;

      resumen[clave] = {
        contador,
        latenciaPromedioMs: promedio,
        ultimaActualizacion: this.actualizaciones.get(clave) ?? "",
      };
    }

    return resumen;
  }

  public limpiarMetricas(): void {
    this.contadores.clear();
    this.latencias.clear();
    this.actualizaciones.clear();
  }
}
