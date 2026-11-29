export interface EventoClicBoton {
  readonly idBoton: string;
  readonly etiqueta: string;
  readonly timestamp: string;
}

export interface OyenteClicBoton {
  onClic(evento: EventoClicBoton): void;
}

export class BotonObservable {
  private readonly oyentes: Set<OyenteClicBoton> = new Set();

  constructor(
    public readonly idBoton: string,
    public readonly etiqueta: string
  ) {}

  public suscribir(oyente: OyenteClicBoton): void {
    this.oyentes.add(oyente);
  }

  public desuscribir(oyente: OyenteClicBoton): void {
    this.oyentes.delete(oyente);
  }

  public simularClic(): EventoClicBoton {
    const evento: EventoClicBoton = Object.freeze({
      idBoton: this.idBoton,
      etiqueta: this.etiqueta,
      timestamp: new Date().toISOString(),
    });

    for (const oyente of this.oyentes) {
      oyente.onClic(evento);
    }

    return evento;
  }
}

export class ManejadorVentanaPrincipal implements OyenteClicBoton {
  public readonly historialClics: string[] = [];

  constructor(private readonly tituloVentana: string) {}

  public onClic(evento: EventoClicBoton): void {
    const registro = `[Ventana "${this.tituloVentana}"] Pulsado botón "${evento.etiqueta}" (${evento.idBoton}) a las ${evento.timestamp}`;
    this.historialClics.push(registro);
    console.log(registro);
  }
}
