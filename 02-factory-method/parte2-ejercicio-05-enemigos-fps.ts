export interface EnemigoFPS {
  readonly tipo: string;
  readonly salud: number;
  readonly danoAtaque: number;
  readonly velocidad: number;
  readonly tacticaInicial: string;
  presentar(): string;
}

export class SoldadoRaso implements EnemigoFPS {
  public readonly tipo = "Soldado Raso";
  public readonly salud = 100;
  public readonly danoAtaque = 18;
  public readonly velocidad = 5;
  public readonly tacticaInicial = "Cobertura y avance por flancos";

  public presentar(): string {
    return `[${this.tipo}] Salud: ${this.salud} | Daño: ${this.danoAtaque} | Vel: ${this.velocidad} | Táctica: ${this.tacticaInicial}`;
  }
}

export class DronCombate implements EnemigoFPS {
  public readonly tipo = "Dron de Combate";
  public readonly salud = 65;
  public readonly danoAtaque = 26;
  public readonly velocidad = 12;
  public readonly tacticaInicial = "Reconocimiento aéreo y hostigamiento rápido";

  public presentar(): string {
    return `[${this.tipo}] Salud: ${this.salud} | Daño: ${this.danoAtaque} | Vel: ${this.velocidad} | Táctica: ${this.tacticaInicial}`;
  }
}

export abstract class GeneradorEnemigo {
  public abstract crearEnemigo(): EnemigoFPS;

  public desplegarEnemigo(): string {
    const enemigo = this.crearEnemigo();
    return enemigo.presentar();
  }
}

export class GeneradorSoldadoRaso extends GeneradorEnemigo {
  public crearEnemigo(): EnemigoFPS {
    return new SoldadoRaso();
  }
}

export class GeneradorDronCombate extends GeneradorEnemigo {
  public crearEnemigo(): EnemigoFPS {
    return new DronCombate();
  }
}
