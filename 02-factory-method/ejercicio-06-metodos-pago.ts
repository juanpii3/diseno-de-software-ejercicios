export interface OrdenCompra {
  readonly idOrden: string;
  readonly monto: number;
  readonly moneda: string;
}

export interface ComprobanteTransaccion {
  readonly idTransaccion: string;
  readonly metodo: string;
  readonly montoOriginal: number;
  readonly montoFinal: number;
  readonly estado: "APROBADO";
}

export interface PasarelaPago {
  cobrar(orden: OrdenCompra): ComprobanteTransaccion;
}

export class PagoTarjetaCredito implements PasarelaPago {
  private readonly recargoPorcentaje = 0.03;

  public cobrar(orden: OrdenCompra): ComprobanteTransaccion {
    const montoFinal = Number((orden.monto * (1 + this.recargoPorcentaje)).toFixed(2));
    return {
      idTransaccion: `TC-${orden.idOrden}`,
      metodo: "Tarjeta de Crédito",
      montoOriginal: orden.monto,
      montoFinal,
      estado: "APROBADO",
    };
  }
}

export class PagoTransferenciaBancaria implements PasarelaPago {
  private readonly comisionFija = 150;

  public cobrar(orden: OrdenCompra): ComprobanteTransaccion {
    const montoFinal = Number((orden.monto + this.comisionFija).toFixed(2));
    return {
      idTransaccion: `TRF-${orden.idOrden}`,
      metodo: "Transferencia Bancaria",
      montoOriginal: orden.monto,
      montoFinal,
      estado: "APROBADO",
    };
  }
}

export class PagoMonederoDigital implements PasarelaPago {
  private readonly descuentoPorcentaje = 0.02;

  public cobrar(orden: OrdenCompra): ComprobanteTransaccion {
    const montoFinal = Number((orden.monto * (1 - this.descuentoPorcentaje)).toFixed(2));
    return {
      idTransaccion: `WAL-${orden.idOrden}`,
      metodo: "Monedero Digital",
      montoOriginal: orden.monto,
      montoFinal,
      estado: "APROBADO",
    };
  }
}

export abstract class FactoriaMetodoPago {
  protected abstract getMontoMinimo(): number;
  protected abstract crearPasarela(): PasarelaPago;

  public procesarOrden(orden: OrdenCompra): ComprobanteTransaccion {
    if (!orden.idOrden.trim()) {
      throw new Error("El identificador de la orden es obligatorio.");
    }
    if (!Number.isFinite(orden.monto) || orden.monto < this.getMontoMinimo()) {
      throw new Error(
        `El monto (${orden.monto}) no cumple con el mínimo requerido (${this.getMontoMinimo()}) para este medio de pago.`
      );
    }
    const pasarela = this.crearPasarela();
    return pasarela.cobrar(orden);
  }
}

export class FactoriaTarjetaCredito extends FactoriaMetodoPago {
  protected getMontoMinimo(): number {
    return 1000;
  }

  protected crearPasarela(): PasarelaPago {
    return new PagoTarjetaCredito();
  }
}

export class FactoriaTransferenciaBancaria extends FactoriaMetodoPago {
  protected getMontoMinimo(): number {
    return 500;
  }

  protected crearPasarela(): PasarelaPago {
    return new PagoTransferenciaBancaria();
  }
}

export class FactoriaMonederoDigital extends FactoriaMetodoPago {
  protected getMontoMinimo(): number {
    return 100;
  }

  protected crearPasarela(): PasarelaPago {
    return new PagoMonederoDigital();
  }
}
