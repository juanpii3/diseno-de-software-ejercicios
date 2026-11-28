export interface RepositorioArchivos {
  guardar(nombreArchivo: string, contenido: string): string;
  recuperar(nombreArchivo: string): string;
}

export class RepositorioLocal implements RepositorioArchivos {
  private readonly disco: Map<string, string> = new Map();

  constructor(private readonly directorioBase: string) {}

  public guardar(nombreArchivo: string, contenido: string): string {
    this.disco.set(nombreArchivo, contenido);
    return `[Local: ${this.directorioBase}] Guardado "${nombreArchivo}" (${contenido.length} bytes).`;
  }

  public recuperar(nombreArchivo: string): string {
    const dato = this.disco.get(nombreArchivo);
    if (dato === undefined) {
      throw new Error(`[Local] Archivo no encontrado: ${nombreArchivo}`);
    }
    return dato;
  }
}

export class RepositorioNube implements RepositorioArchivos {
  private readonly bucket: Map<string, string> = new Map();

  constructor(private readonly nombreBucket: string) {}

  public guardar(nombreArchivo: string, contenido: string): string {
    this.bucket.set(nombreArchivo, contenido);
    return `[Cloud: s3://${this.nombreBucket}] Subido "${nombreArchivo}" (${contenido.length} bytes).`;
  }

  public recuperar(nombreArchivo: string): string {
    const dato = this.bucket.get(nombreArchivo);
    if (dato === undefined) {
      throw new Error(`[Cloud] Objeto no encontrado: ${nombreArchivo}`);
    }
    return dato;
  }
}

export abstract class FactoriaRepositorio {
  public abstract crearRepositorio(): RepositorioArchivos;
}

export class FactoriaRepositorioLocal extends FactoriaRepositorio {
  constructor(private readonly directorioBase: string) {
    super();
  }

  public crearRepositorio(): RepositorioArchivos {
    return new RepositorioLocal(this.directorioBase);
  }
}

export class FactoriaRepositorioNube extends FactoriaRepositorio {
  constructor(private readonly nombreBucket: string) {
    super();
  }

  public crearRepositorio(): RepositorioArchivos {
    return new RepositorioNube(this.nombreBucket);
  }
}

export class GestorMultimedia {
  private readonly repositorio: RepositorioArchivos;

  constructor(factoria: FactoriaRepositorio) {
    this.repositorio = factoria.crearRepositorio();
  }

  public respaldarArchivo(nombre: string, contenido: string): string {
    return this.repositorio.guardar(nombre, contenido);
  }

  public obtenerArchivo(nombre: string): string {
    return this.repositorio.recuperar(nombre);
  }
}
