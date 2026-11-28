export interface Notificador {
  enviar(mensaje: string): string;
}

export class NotificadorEmail implements Notificador {
  constructor(private readonly destinatarioEmail: string) {}

  public enviar(mensaje: string): string {
    return `[Email -> ${this.destinatarioEmail}] Enviado: "${mensaje}"`;
  }
}

export class NotificadorSMS implements Notificador {
  constructor(private readonly numeroTelefono: string) {}

  public enviar(mensaje: string): string {
    return `[SMS -> ${this.numeroTelefono}] Enviado: "${mensaje}"`;
  }
}

export abstract class FactoriaNotificacion {
  public abstract crearNotificador(): Notificador;

  public notificarUsuario(mensaje: string): string {
    const notificador = this.crearNotificador();
    return notificador.enviar(mensaje);
  }
}

export class FactoriaEmail extends FactoriaNotificacion {
  constructor(private readonly destinatarioEmail: string) {
    super();
  }

  public crearNotificador(): Notificador {
    return new NotificadorEmail(this.destinatarioEmail);
  }
}

export class FactoriaSMS extends FactoriaNotificacion {
  constructor(private readonly numeroTelefono: string) {
    super();
  }

  public crearNotificador(): Notificador {
    return new NotificadorSMS(this.numeroTelefono);
  }
}
