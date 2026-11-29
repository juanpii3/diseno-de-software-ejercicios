export interface NotificacionRebajaPrecio {
  readonly idProducto: string;
  readonly nombreProducto: string;
  readonly precioAnterior: number;
  readonly precioNuevo: number;
  readonly porcentajeRebaja: number;
}

export interface ObservadorPrecioDeseos {
  onPrecioRebajado(aviso: NotificacionRebajaPrecio): void;
}

export class ProductoListaDeseos {
  private readonly observadores: Set<ObservadorPrecioDeseos> = new Set();
  private precioActual: number;

  constructor(
    public readonly idProducto: string,
    public readonly nombreProducto: string,
    precioInicial: number
  ) {
    if (!Number.isFinite(precioInicial) || precioInicial <= 0) {
      throw new Error("El precio inicial debe ser mayor que cero.");
    }
    this.precioActual = precioInicial;
  }

  public suscribir(observador: ObservadorPrecioDeseos): void {
    this.observadores.add(observador);
  }

  public desuscribir(observador: ObservadorPrecioDeseos): void {
    this.observadores.delete(observador);
  }

  public actualizarPrecio(nuevoPrecio: number): NotificacionRebajaPrecio | null {
    if (!Number.isFinite(nuevoPrecio) || nuevoPrecio <= 0) {
      throw new Error("El nuevo precio debe ser mayor que cero.");
    }

    const precioAnterior = this.precioActual;
    this.precioActual = nuevoPrecio;

    if (nuevoPrecio < precioAnterior) {
      const porcentajeRebaja = Number(
        (((precioAnterior - nuevoPrecio) / precioAnterior) * 100).toFixed(2)
      );
      const aviso: NotificacionRebajaPrecio = Object.freeze({
        idProducto: this.idProducto,
        nombreProducto: this.nombreProducto,
        precioAnterior,
        precioNuevo: nuevoPrecio,
        porcentajeRebaja,
      });

      for (const obs of this.observadores) {
        obs.onPrecioRebajado(aviso);
      }

      return aviso;
    }

    return null;
  }

  public obtenerPrecio(): number {
    return this.precioActual;
  }
}

export class NotificadorEmailDeseos implements ObservadorPrecioDeseos {
  public readonly correosEnviados: string[] = [];

  constructor(private readonly emailUsuario: string) {}

  public onPrecioRebajado(aviso: NotificacionRebajaPrecio): void {
    const msg = `[EMAIL -> ${this.emailUsuario}] "${aviso.nombreProducto}" bajó ${aviso.porcentajeRebaja}% ($${aviso.precioAnterior} -> $${aviso.precioNuevo}).`;
    this.correosEnviados.push(msg);
    console.log(msg);
  }
}

export class AvisoPanelWebDeseos implements ObservadorPrecioDeseos {
  public readonly banners: string[] = [];

  public onPrecioRebajado(aviso: NotificacionRebajaPrecio): void {
    const banner = `[PANEL WEB] ¡Oferta! ${aviso.nombreProducto} ahora a $${aviso.precioNuevo} (-${aviso.porcentajeRebaja}%).`;
    this.banners.push(banner);
    console.log(banner);
  }
}
