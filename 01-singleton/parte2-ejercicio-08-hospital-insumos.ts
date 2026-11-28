export type TipoMovimientoInsumo = "ENTRADA" | "SALIDA";
export type SectorHospitalInsumo = "DEPOSITO" | "CONSULTORIOS" | "LABORATORIO";

export interface MovimientoInsumo {
  readonly codigoInsumo: string;
  readonly tipo: TipoMovimientoInsumo;
  readonly cantidad: number;
  readonly sector: SectorHospitalInsumo;
  readonly fecha: string;
}

export class RegistroMovimientosInsumos {
  private static instancia: RegistroMovimientosInsumos;
  private readonly movimientos: MovimientoInsumo[] = [];

  private constructor() {}

  public static obtenerInstancia(): RegistroMovimientosInsumos {
    if (!RegistroMovimientosInsumos.instancia) {
      RegistroMovimientosInsumos.instancia = new RegistroMovimientosInsumos();
    }
    return RegistroMovimientosInsumos.instancia;
  }

  public calcularSaldo(codigoInsumo: string): number {
    const codigo = codigoInsumo.trim();
    return this.movimientos
      .filter((m) => m.codigoInsumo === codigo)
      .reduce((saldo, mov) => (mov.tipo === "ENTRADA" ? saldo + mov.cantidad : saldo - mov.cantidad), 0);
  }

  public registrarMovimiento(
    codigoInsumo: string,
    tipo: TipoMovimientoInsumo,
    cantidad: number,
    sector: SectorHospitalInsumo,
    fecha: string = new Date().toISOString()
  ): MovimientoInsumo {
    const codigo = codigoInsumo.trim();
    if (!codigo) {
      throw new Error("El código de insumo es obligatorio.");
    }
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      throw new Error("La cantidad debe ser positiva.");
    }
    if (tipo === "SALIDA") {
      const saldoActual = this.calcularSaldo(codigo);
      if (cantidad > saldoActual) {
        throw new Error(
          `Saldo insuficiente para ${codigo}. Disponible: ${saldoActual}, solicitado: ${cantidad}.`
        );
      }
    }

    const registro: MovimientoInsumo = Object.freeze({
      codigoInsumo: codigo,
      tipo,
      cantidad,
      sector,
      fecha,
    });
    this.movimientos.push(registro);
    return registro;
  }

  public obtenerHistorial(filtros?: {
    codigoInsumo?: string;
    sector?: SectorHospitalInsumo;
  }): readonly MovimientoInsumo[] {
    return this.movimientos
      .filter((m) => {
        if (filtros?.codigoInsumo && m.codigoInsumo !== filtros.codigoInsumo.trim()) {
          return false;
        }
        if (filtros?.sector && m.sector !== filtros.sector) {
          return false;
        }
        return true;
      })
      .map((m) => Object.freeze({ ...m }));
  }
}
