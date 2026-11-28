export type TemaVisual = "CLARO" | "OSCURO";

export interface PaletaColores {
  fondo: string;
  texto: string;
  acento: string;
}

export class GestorTemas {
  private static instancia: GestorTemas;
  private temaActual: TemaVisual = "CLARO";
  private readonly paletas: Record<TemaVisual, PaletaColores> = {
    CLARO: { fondo: "#FFFFFF", texto: "#111827", acento: "#2563EB" },
    OSCURO: { fondo: "#0F172A", texto: "#F8FAFC", acento: "#38BDF8" },
  };

  private constructor() {}

  public static obtenerInstancia(): GestorTemas {
    if (!GestorTemas.instancia) {
      GestorTemas.instancia = new GestorTemas();
    }
    return GestorTemas.instancia;
  }

  public obtenerTema(): TemaVisual {
    return this.temaActual;
  }

  public obtenerColores(): PaletaColores {
    return { ...this.paletas[this.temaActual] };
  }

  public cambiarTema(nuevoTema: TemaVisual): void {
    this.temaActual = nuevoTema;
  }
}
