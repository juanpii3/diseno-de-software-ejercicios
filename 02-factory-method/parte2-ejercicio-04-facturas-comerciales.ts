export interface ItemVenta {
  readonly descripcion: string;
  readonly cantidad: number;
  readonly precioUnitario: number;
}

export interface DatosVenta {
  readonly numeroOperacion: string;
  readonly cliente: string;
  readonly items: readonly ItemVenta[];
}

export interface GeneradorComprobante {
  emitir(datos: DatosVenta, subtotal: number, impuestos: number, total: number): string;
}

export class GeneradorFacturaPDF implements GeneradorComprobante {
  public emitir(datos: DatosVenta, subtotal: number, impuestos: number, total: number): string {
    const detalle = datos.items
      .map((i) => `- ${i.descripcion} x${i.cantidad}: $${(i.cantidad * i.precioUnitario).toFixed(2)}`)
      .join("\n");
    return `[FACTURA ESTÁNDAR PDF #${datos.numeroOperacion}]\nCliente: ${datos.cliente}\n${detalle}\nSubtotal: $${subtotal.toFixed(2)} | IVA (21%): $${impuestos.toFixed(2)} | Total: $${total.toFixed(2)}`;
  }
}

export class GeneradorTicketCaja implements GeneradorComprobante {
  public emitir(datos: DatosVenta, subtotal: number, impuestos: number, total: number): string {
    return `[TICKET CAJA #${datos.numeroOperacion}] Items: ${datos.items.length} | Sub: $${subtotal.toFixed(2)} | Imp: $${impuestos.toFixed(2)} | TOTAL: $${total.toFixed(2)}`;
  }
}

export abstract class FabricaComprobanteComercial {
  protected abstract crearGenerador(): GeneradorComprobante;
  protected abstract getAlicuotaImpuesto(): number;

  protected validarDatosMonetarios(datos: DatosVenta): void {
    if (!datos.numeroOperacion.trim() || !datos.cliente.trim()) {
      throw new Error("Número de operación y cliente son obligatorios.");
    }
    if (!Array.isArray(datos.items) || datos.items.length === 0) {
      throw new Error("La venta debe contener al menos un ítem.");
    }
    for (const item of datos.items) {
      if (!Number.isFinite(item.cantidad) || item.cantidad <= 0) {
        throw new Error(`Cantidad inválida en el ítem "${item.descripcion}".`);
      }
      if (!Number.isFinite(item.precioUnitario) || item.precioUnitario <= 0) {
        throw new Error(`Precio unitario inválido en el ítem "${item.descripcion}".`);
      }
    }
  }

  public procesarComprobante(datos: DatosVenta): string {
    this.validarDatosMonetarios(datos);
    const subtotal = datos.items.reduce(
      (acc, item) => acc + item.cantidad * item.precioUnitario,
      0
    );
    const impuestos = subtotal * this.getAlicuotaImpuesto();
    const total = subtotal + impuestos;

    const generador = this.crearGenerador();
    return generador.emitir(datos, subtotal, impuestos, total);
  }
}

export class FabricaFacturaPDF extends FabricaComprobanteComercial {
  protected getAlicuotaImpuesto(): number {
    return 0.21;
  }

  protected crearGenerador(): GeneradorComprobante {
    return new GeneradorFacturaPDF();
  }
}

export class FabricaTicketCaja extends FabricaComprobanteComercial {
  protected getAlicuotaImpuesto(): number {
    return 0.105;
  }

  protected crearGenerador(): GeneradorComprobante {
    return new GeneradorTicketCaja();
  }
}
