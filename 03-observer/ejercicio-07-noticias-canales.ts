export type CategoriaNoticia = "TECNOLOGIA" | "DEPORTES" | "ECONOMIA";

export interface NoticiaPublicada {
  readonly id: string;
  readonly categoria: CategoriaNoticia;
  readonly titulo: string;
  readonly publicadaEn: string;
}

export interface SuscriptorNoticias {
  readonly nombreLector: string;
  recibirNoticia(noticia: NoticiaPublicada): void;
}

export class PortalNoticias {
  private readonly suscripcionesPorCategoria: Map<CategoriaNoticia, Set<SuscriptorNoticias>> = new Map([
    ["TECNOLOGIA", new Set()],
    ["DEPORTES", new Set()],
    ["ECONOMIA", new Set()],
  ]);

  public suscribir(categoria: CategoriaNoticia, suscriptor: SuscriptorNoticias): void {
    this.suscripcionesPorCategoria.get(categoria)?.add(suscriptor);
  }

  public desuscribir(categoria: CategoriaNoticia, suscriptor: SuscriptorNoticias): void {
    this.suscripcionesPorCategoria.get(categoria)?.delete(suscriptor);
  }

  public publicarNoticia(id: string, categoria: CategoriaNoticia, titulo: string): NoticiaPublicada {
    if (!titulo.trim()) {
      throw new Error("El título de la noticia es obligatorio.");
    }
    const noticia: NoticiaPublicada = Object.freeze({
      id: id.trim(),
      categoria,
      titulo: titulo.trim(),
      publicadaEn: new Date().toISOString(),
    });

    const interesados = this.suscripcionesPorCategoria.get(categoria);
    if (interesados) {
      for (const lector of interesados) {
        lector.recibirNoticia(noticia);
      }
    }

    return noticia;
  }
}

export class LectorPortal implements SuscriptorNoticias {
  public readonly bandeja: NoticiaPublicada[] = [];

  constructor(public readonly nombreLector: string) {}

  public recibirNoticia(noticia: NoticiaPublicada): void {
    this.bandeja.push(noticia);
    console.log(
      `[BANDEJA ${this.nombreLector}] [${noticia.categoria}] ${noticia.titulo}`
    );
  }
}
