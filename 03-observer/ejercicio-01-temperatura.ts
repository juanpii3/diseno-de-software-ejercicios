export interface ObservadorTemperatura {
  readonly idPantalla: string;
  actualizarTemperatura(temperaturaCelsius: number, estacion: string): void;
}

export class EstacionMeteorologica {
  private readonly observadores: Set<ObservadorTemperatura> = new Set();
  private temperaturaActual: number;

  constructor(
    public readonly nombreEstacion: string,
    temperaturaInicial: number = 20
  ) {
    this.temperaturaActual = temperaturaInicial;
  }

  public suscribir(observador: ObservadorTemperatura): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorTemperatura): void {
    this.observadores.delete(observador);
  }

  public actualizarTemperatura(nuevaTemperatura: number): void {
    if (!Number.isFinite(nuevaTemperatura)) {
      throw new Error("La temperatura debe ser un valor numérico válido.");
    }
    this.temperaturaActual = nuevaTemperatura;
    this.notificarObservadores();
  }

  public obtenerTemperatura(): number {
    return this.temperaturaActual;
  }

  private notificarObservadores(): void {
    for (const observador of this.observadores) {
      observador.actualizarTemperatura(this.temperaturaActual, this.nombreEstacion);
    }
  }
}

export class PantallaInformativa implements ObservadorTemperatura {
  public ultimoMensaje: string = "";

  constructor(
    public readonly idPantalla: string,
    private readonly sector: string
  ) {}

  public actualizarTemperatura(temperaturaCelsius: number, estacion: string): void {
    this.ultimoMensaje = `[Pantalla ${this.idPantalla} - ${this.sector}] ${estacion}: ${temperaturaCelsius.toFixed(1)} °C`;
    console.log(this.ultimoMensaje);
  }
}
