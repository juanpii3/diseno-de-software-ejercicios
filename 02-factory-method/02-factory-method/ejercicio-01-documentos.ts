export interface DocumentoEditable {
  abrir(): string;
}

export class DocumentoTextoPlano implements DocumentoEditable {
  constructor(private readonly contenido: string) {}

  public abrir(): string {
    return `[TXT] Abriendo texto plano: ${this.contenido}`;
  }
}

export class DocumentoEnriquecido implements DocumentoEditable {
  constructor(
    private readonly titulo: string,
    private readonly cuerpo: string
  ) {}

  public abrir(): string {
    return `[RTF/DOCX] Renderizando "${this.titulo}" -> ${this.cuerpo}`;
  }
}

export abstract class CreadorDocumento {
  public abstract crearDocumento(): DocumentoEditable;

  public renderizarDocumento(): string {
    const documento = this.crearDocumento();
    return documento.abrir();
  }
}

export class CreadorDocumentoTextoPlano extends CreadorDocumento {
  constructor(private readonly contenido: string) {
    super();
  }

  public crearDocumento(): DocumentoEditable {
    return new DocumentoTextoPlano(this.contenido);
  }
}

export class CreadorDocumentoEnriquecido extends CreadorDocumento {
  constructor(
    private readonly titulo: string,
    private readonly cuerpo: string
  ) {
    super();
  }

  public crearDocumento(): DocumentoEditable {
    return new DocumentoEnriquecido(this.titulo, this.cuerpo);
  }
}
