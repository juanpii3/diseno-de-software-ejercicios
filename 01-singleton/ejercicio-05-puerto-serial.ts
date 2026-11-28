export type EstadoDispositivo = "LISTO" | "OCUPADO" | "ERROR";

export class ControladorPuertoSerial {
  private static instancia: ControladorPuertoSerial;
  private readonly puerto: string;
  private estado: EstadoDispositivo = "LISTO";

  private constructor(puerto: string = "/dev/ttyUSB0") {
    this.puerto = puerto;
  }

  public static obtenerInstancia(): ControladorPuertoSerial {
    if (!ControladorPuertoSerial.instancia) {
      ControladorPuertoSerial.instancia = new ControladorPuertoSerial();
    }
    return ControladorPuertoSerial.instancia;
  }

  public obtenerEstado(): EstadoDispositivo {
    return this.estado;
  }

  public estaDisponible(): boolean {
    return this.estado === "LISTO";
  }

  public enviarComando(comando: string): string {
    if (!this.estaDisponible()) {
      throw new Error(
        `Puerto ${this.puerto} no disponible. Estado actual: ${this.estado}`
      );
    }

    this.estado = "OCUPADO";
    try {
      const respuesta = `ACK [${this.puerto}] <- "${comando}"`;
      this.estado = "LISTO";
      return respuesta;
    } catch (error) {
      this.estado = "ERROR";
      throw error;
    }
  }
}
