export interface ArmaInicial {
  readonly nombre: string;
  readonly bonusAtaque: number;
}

export interface PersonajeRPG {
  readonly clase: string;
  readonly vida: number;
  readonly ataqueBase: number;
  readonly defensa: number;
  readonly arma: ArmaInicial;
  describir(): string;
}

export class Guerrero implements PersonajeRPG {
  public readonly clase = "Guerrero";
  public readonly vida = 150;
  public readonly ataqueBase = 25;
  public readonly defensa = 20;
  public readonly arma: ArmaInicial = { nombre: "Espada Larga de Acero", bonusAtaque: 10 };

  public describir(): string {
    return `${this.clase} | Vida: ${this.vida} | Ataque: ${this.ataqueBase + this.arma.bonusAtaque} | Defensa: ${this.defensa} | Arma: ${this.arma.nombre}`;
  }
}

export class Mago implements PersonajeRPG {
  public readonly clase = "Mago";
  public readonly vida = 90;
  public readonly ataqueBase = 35;
  public readonly defensa = 8;
  public readonly arma: ArmaInicial = { nombre: "Bastón Rúnico", bonusAtaque: 15 };

  public describir(): string {
    return `${this.clase} | Vida: ${this.vida} | Ataque: ${this.ataqueBase + this.arma.bonusAtaque} | Defensa: ${this.defensa} | Arma: ${this.arma.nombre}`;
  }
}

export class Arquero implements PersonajeRPG {
  public readonly clase = "Arquero";
  public readonly vida = 115;
  public readonly ataqueBase = 30;
  public readonly defensa = 13;
  public readonly arma: ArmaInicial = { nombre: "Arco Compuesto de Fresno", bonusAtaque: 12 };

  public describir(): string {
    return `${this.clase} | Vida: ${this.vida} | Ataque: ${this.ataqueBase + this.arma.bonusAtaque} | Defensa: ${this.defensa} | Arma: ${this.arma.nombre}`;
  }
}

export abstract class GeneradorPersonaje {
  public abstract crearPersonaje(): PersonajeRPG;

  public invocarPersonaje(): string {
    const personaje = this.crearPersonaje();
    return personaje.describir();
  }
}

export class GeneradorGuerrero extends GeneradorPersonaje {
  public crearPersonaje(): PersonajeRPG {
    return new Guerrero();
  }
}

export class GeneradorMago extends GeneradorPersonaje {
  public crearPersonaje(): PersonajeRPG {
    return new Mago();
  }
}

export class GeneradorArquero extends GeneradorPersonaje {
  public crearPersonaje(): PersonajeRPG {
    return new Arquero();
  }
}
