export interface DatosDestinoEnvio {
  readonly pais: string;
  readonly ciudad: string;
  readonly codigoPostal: string;
  readonly pesoKg: number;
  readonly distanciaKm: number;
}

export interface CotizacionEnvio {
  readonly transportista: string;
  readonly costoTotal: number;
  readonly tiempoEstimado: string;
}

export interface ServicioEnvioLogistico {
  calcularEnvio(destino: DatosDestinoEnvio): CotizacionEnvio;
}

export class EnvioCorreoPostal implements ServicioEnvioLogistico {
  public calcularEnvio(destino: DatosDestinoEnvio): CotizacionEnvio {
    const tarifaBase = 800;
    const costo = Number((tarifaBase + destino.pesoKg * 120 + destino.distanciaKm * 2.5).toFixed(2));
    return {
      transportista: "Correo Postal Tradicional",
      costoTotal: costo,
      tiempoEstimado: "5 a 8 días hábiles",
    };
  }
}

export class EnvioExpresoPrivado implements ServicioEnvioLogistico {
  public calcularEnvio(destino: DatosDestinoEnvio): CotizacionEnvio {
    const tarifaBase = 2200;
    const recargoExpress = 950;
    const costo = Number(
      (tarifaBase + recargoExpress + destino.pesoKg * 210 + destino.distanciaKm * 6).toFixed(2)
    );
    return {
      transportista: "Envío Expreso Privado",
      costoTotal: costo,
      tiempoEstimado: "24 a 48 horas",
    };
  }
}

export class RetiroSucursal implements ServicioEnvioLogistico {
  public calcularEnvio(destino: DatosDestinoEnvio): CotizacionEnvio {
    const costo = Number((300 + destino.pesoKg * 20).toFixed(2));
    return {
      transportista: "Retiro en Sucursal",
      costoTotal: costo,
      tiempoEstimado: "2 a 3 días hábiles",
    };
  }
}

export abstract class FactoriaEnvioLogistico {
  protected abstract validarDestino(destino: DatosDestinoEnvio): void;
  protected abstract crearServicioEnvio(): ServicioEnvioLogistico;

  public cotizarEnvio(destino: DatosDestinoEnvio): CotizacionEnvio {
    if (!destino.pais.trim() || !destino.ciudad.trim() || !destino.codigoPostal.trim()) {
      throw new Error("País, ciudad y código postal son obligatorios.");
    }
    if (!Number.isFinite(destino.pesoKg) || destino.pesoKg <= 0) {
      throw new Error("El peso del paquete debe ser mayor que cero.");
    }
    if (!Number.isFinite(destino.distanciaKm) || destino.distanciaKm < 0) {
      throw new Error("La distancia no puede ser negativa.");
    }

    this.validarDestino(destino);
    const servicio = this.crearServicioEnvio();
    return servicio.calcularEnvio(destino);
  }
}

export class FactoriaCorreoPostal extends FactoriaEnvioLogistico {
  protected validarDestino(destino: DatosDestinoEnvio): void {
    if (destino.pesoKg > 30) {
      throw new Error("Correo Postal Tradicional admite paquetes de hasta 30 kg.");
    }
  }

  protected crearServicioEnvio(): ServicioEnvioLogistico {
    return new EnvioCorreoPostal();
  }
}

export class FactoriaEnvioExpreso extends FactoriaEnvioLogistico {
  protected validarDestino(destino: DatosDestinoEnvio): void {
    if (destino.distanciaKm > 2500) {
      throw new Error("Envío Expreso Privado cubre rutas de hasta 2500 km.");
    }
  }

  protected crearServicioEnvio(): ServicioEnvioLogistico {
    return new EnvioExpresoPrivado();
  }
}

export class FactoriaRetiroSucursal extends FactoriaEnvioLogistico {
  protected validarDestino(destino: DatosDestinoEnvio): void {
    if (destino.pais.trim().toUpperCase() !== "AR") {
      throw new Error("Retiro en Sucursal solo está disponible para envíos dentro de AR.");
    }
  }

  protected crearServicioEnvio(): ServicioEnvioLogistico {
    return new RetiroSucursal();
  }
}
