export interface IPasarelaPago {
  procesarPago(monto: number, moneda: string): { aprobado: boolean; referencia: string };
}

export class PasarelaPagoSingleton implements IPasarelaPago {
  private static instancia: PasarelaPagoSingleton;

  private constructor() {}

  public static obtenerInstancia(): PasarelaPagoSingleton {
    if (!PasarelaPagoSingleton.instancia) {
      PasarelaPagoSingleton.instancia = new PasarelaPagoSingleton();
    }
    return PasarelaPagoSingleton.instancia;
  }

  public procesarPago(monto: number, moneda: string): { aprobado: boolean; referencia: string } {
    return {
      aprobado: monto > 0,
      referencia: `PAY-${Date.now()}-${moneda}`,
    };
  }
}

// Clase consumidora desacoplada: recibe IPasarelaPago por constructor
export class ServicioCheckout {
  constructor(private readonly pasarela: IPasarelaPago) {}

  public cobrarOrden(total: number, moneda: string): string {
    const resultado = this.pasarela.procesarPago(total, moneda);
    return resultado.aprobado
      ? `Pago confirmado (${resultado.referencia})`
      : "Pago rechazado";
  }
}
