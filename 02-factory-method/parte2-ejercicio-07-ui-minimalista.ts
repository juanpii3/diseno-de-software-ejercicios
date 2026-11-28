export interface ComponenteMinimalista {
  readonly modo: "ESCRITORIO" | "MOVIL";
  readonly geometria: string;
  renderizar(): string;
}

export interface BotonInteractivo extends ComponenteMinimalista {
  interactuar(): string;
}

export interface EtiquetaTextoUI extends ComponenteMinimalista {
  actualizarTexto(nuevoTexto: string): string;
}

export class BotonEscritorioMinimalista implements BotonInteractivo {
  public readonly modo = "ESCRITORIO" as const;
  public readonly geometria = "borde-4px-compacto";

  public renderizar(): string {
    return `[${this.modo} | ${this.geometria}] <button>Confirmar</button>`;
  }

  public interactuar(): string {
    return `[${this.modo}] Hover y clic de mouse detectado.`;
  }
}

export class EtiquetaEscritorioMinimalista implements EtiquetaTextoUI {
  public readonly modo = "ESCRITORIO" as const;
  public readonly geometria = "borde-4px-compacto";
  private texto = "Estado listo";

  public renderizar(): string {
    return `[${this.modo} | ${this.geometria}] <span>${this.texto}</span>`;
  }

  public actualizarTexto(nuevoTexto: string): string {
    this.texto = nuevoTexto;
    return `[${this.modo}] Etiqueta actualizada a: "${this.texto}"`;
  }
}

export class BotonMovilMinimalista implements BotonInteractivo {
  public readonly modo = "MOVIL" as const;
  public readonly geometria = "esquina-redondeada-full-width";

  public renderizar(): string {
    return `[${this.modo} | ${this.geometria}] [ Confirmar ]`;
  }

  public interactuar(): string {
    return `[${this.modo}] Toque táctil detectado.`;
  }
}

export class EtiquetaMovilMinimalista implements EtiquetaTextoUI {
  public readonly modo = "MOVIL" as const;
  public readonly geometria = "esquina-redondeada-full-width";
  private texto = "Listo";

  public renderizar(): string {
    return `[${this.modo} | ${this.geometria}] ${this.texto}`;
  }

  public actualizarTexto(nuevoTexto: string): string {
    this.texto = nuevoTexto;
    return `[${this.modo}] Etiqueta actualizada a: "${this.texto}"`;
  }
}

export abstract class FactoriaUIMinimalista {
  public abstract crearBoton(): BotonInteractivo;
  public abstract crearEtiqueta(): EtiquetaTextoUI;

  public montarVista(mensaje: string): string[] {
    const etiqueta = this.crearEtiqueta();
    const boton = this.crearBoton();
    return [
      etiqueta.renderizar(),
      etiqueta.actualizarTexto(mensaje),
      boton.renderizar(),
      boton.interactuar(),
    ];
  }
}

export class FactoriaModoEscritorio extends FactoriaUIMinimalista {
  public crearBoton(): BotonInteractivo {
    return new BotonEscritorioMinimalista();
  }

  public crearEtiqueta(): EtiquetaTextoUI {
    return new EtiquetaEscritorioMinimalista();
  }
}

export class FactoriaModoMovil extends FactoriaUIMinimalista {
  public crearBoton(): BotonInteractivo {
    return new BotonMovilMinimalista();
  }

  public crearEtiqueta(): EtiquetaTextoUI {
    return new EtiquetaMovilMinimalista();
  }
}
