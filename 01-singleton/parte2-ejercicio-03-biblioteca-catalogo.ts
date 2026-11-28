export interface LibroCatalogo {
  readonly codigo: string;
  readonly titulo: string;
  readonly autor: string;
  cantidadEjemplares: number;
}

export class CatalogoLibros {
  private static instancia: CatalogoLibros;
  private readonly libros: Map<string, LibroCatalogo> = new Map();

  private constructor() {}

  public static obtenerInstancia(): CatalogoLibros {
    if (!CatalogoLibros.instancia) {
      CatalogoLibros.instancia = new CatalogoLibros();
    }
    return CatalogoLibros.instancia;
  }

  public incorporarLibro(
    codigo: string,
    titulo: string,
    autor: string,
    cantidadEjemplares: number
  ): void {
    const codigoLimpio = codigo.trim();
    const tituloLimpio = titulo.trim();
    const autorLimpio = autor.trim();

    if (!codigoLimpio) {
      throw new Error("El código del libro es obligatorio.");
    }
    if (this.libros.has(codigoLimpio)) {
      throw new Error(`Ya existe un libro con el código ${codigoLimpio}.`);
    }
    if (!tituloLimpio) {
      throw new Error("El título del libro no puede estar vacío.");
    }
    if (!autorLimpio) {
      throw new Error("El autor del libro no puede estar vacío.");
    }
    if (!Number.isFinite(cantidadEjemplares) || cantidadEjemplares < 0) {
      throw new Error("La cantidad de ejemplares no puede ser negativa.");
    }

    this.libros.set(codigoLimpio, {
      codigo: codigoLimpio,
      titulo: tituloLimpio,
      autor: autorLimpio,
      cantidadEjemplares,
    });
  }

  public buscarPorTituloOAutor(termino: string): LibroCatalogo[] {
    const filtro = termino.trim().toLowerCase();
    return Array.from(this.libros.values())
      .filter(
        (libro) =>
          libro.titulo.toLowerCase().includes(filtro) ||
          libro.autor.toLowerCase().includes(filtro)
      )
      .map((libro) => ({ ...libro }));
  }

  public actualizarCantidadEjemplares(codigo: string, nuevaCantidad: number): void {
    if (!Number.isFinite(nuevaCantidad) || nuevaCantidad < 0) {
      throw new Error("La cantidad de ejemplares no puede ser negativa.");
    }
    const libro = this.libros.get(codigo.trim());
    if (!libro) {
      throw new Error(`No se encontró el libro con código ${codigo}.`);
    }
    libro.cantidadEjemplares = nuevaCantidad;
  }

  public listarCatalogo(): LibroCatalogo[] {
    return Array.from(this.libros.values()).map((libro) => ({ ...libro }));
  }
}
