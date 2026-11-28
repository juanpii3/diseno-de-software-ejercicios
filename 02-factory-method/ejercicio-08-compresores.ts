export interface CompresorArchivo {
  readonly formato: "ZIP" | "TAR" | "GZ";
  comprimir(archivos: readonly string[], destino: string): string;
}

export class CompresorZIP implements CompresorArchivo {
  public readonly formato = "ZIP";

  public comprimir(archivos: readonly string[], destino: string): string {
    return `[ZIP] Comprimiendo ${archivos.length} archivo(s) (${archivos.join(", ")}) en ${destino}.zip`;
  }
}

export class CompresorTAR implements CompresorArchivo {
  public readonly formato = "TAR";

  public comprimir(archivos: readonly string[], destino: string): string {
    return `[TAR] Empaquetando ${archivos.length} archivo(s) (${archivos.join(", ")}) en ${destino}.tar`;
  }
}

export class CompresorGZ implements CompresorArchivo {
  public readonly formato = "GZ";

  public comprimir(archivos: readonly string[], destino: string): string {
    return `[GZ] Comprimiendo flujo de ${archivos.length} archivo(s) (${archivos.join(", ")}) en ${destino}.gz`;
  }
}

export abstract class FactoriaCompresor {
  public abstract crearCompresor(): CompresorArchivo;
}

export class FactoriaCompresorZIP extends FactoriaCompresor {
  public crearCompresor(): CompresorArchivo {
    return new CompresorZIP();
  }
}

export class FactoriaCompresorTAR extends FactoriaCompresor {
  public crearCompresor(): CompresorArchivo {
    return new CompresorTAR();
  }
}

export class FactoriaCompresorGZ extends FactoriaCompresor {
  public crearCompresor(): CompresorArchivo {
    return new CompresorGZ();
  }
}

export class ServicioEmpaquetado {
  constructor(private readonly factoria: FactoriaCompresor) {}

  public ejecutarCompresion(archivos: readonly string[], nombreSalida: string): string {
    if (archivos.length === 0) {
      throw new Error("Debe indicar al menos un archivo para comprimir.");
    }
    const compresor = this.factoria.crearCompresor();
    return compresor.comprimir(archivos, nombreSalida);
  }
}
