export interface ComponenteUI {
  readonly tema: string;
  renderizar(): string;
}

export interface BotonUI extends ComponenteUI {
  pulsar(): string;
}

export interface CampoTextoUI extends ComponenteUI {
  escribir(texto: string): string;
}

export class BotonEscritorioOscuro implements BotonUI {
  public readonly tema = "Escritorio Oscuro";

  public renderizar(): string {
    return `[${this.tema}] <button class="dark-desktop">Aceptar</button>`;
  }

  public pulsar(): string {
    return `[${this.tema}] Clic firme en botón de escritorio.`;
  }
}

export class CampoTextoEscritorioOscuro implements CampoTextoUI {
  public readonly tema = "Escritorio Oscuro";

  public renderizar(): string {
    return `[${this.tema}] <input type="text" class="dark-desktop-input" />`;
  }

  public escribir(texto: string): string {
    return `[${this.tema}] Texto ingresado en escritorio: "${texto}"`;
  }
}

export class BotonMovilMinimalista implements BotonUI {
  public readonly tema = "Minimalista Móvil";

  public renderizar(): string {
    return `[${this.tema}] [ Pill Button ]`;
  }

  public pulsar(): string {
    return `[${this.tema}] Tap táctil en botón móvil.`;
  }
}

export class CampoTextoMovilMinimalista implements CampoTextoUI {
  public readonly tema = "Minimalista Móvil";

  public renderizar(): string {
    return `[${this.tema}] [ ___ Input Móvil ___ ]`;
  }

  public escribir(texto: string): string {
    return `[${this.tema}] Teclado en pantalla escribió: "${texto}"`;
  }
}

export abstract class FactoriaElementosUI {
  public abstract crearBoton(): BotonUI;
  public abstract crearCampoTexto(): CampoTextoUI;

  public construirPantallaBasica(textoPrueba: string): string[] {
    const boton = this.crearBoton();
    const input = this.crearCampoTexto();
    return [
      input.renderizar(),
      input.escribir(textoPrueba),
      boton.renderizar(),
      boton.pulsar(),
    ];
  }
}

export class FactoriaUIEscritorioOscuro extends FactoriaElementosUI {
  public crearBoton(): BotonUI {
    return new BotonEscritorioOscuro();
  }

  public crearCampoTexto(): CampoTextoUI {
    return new CampoTextoEscritorioOscuro();
  }
}

export class FactoriaUIMovilMinimalista extends FactoriaElementosUI {
  public crearBoton(): BotonUI {
    return new BotonMovilMinimalista();
  }

  public crearCampoTexto(): CampoTextoUI {
    return new CampoTextoMovilMinimalista();
  }
}
