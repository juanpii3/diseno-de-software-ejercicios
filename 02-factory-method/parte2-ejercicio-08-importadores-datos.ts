export interface ImportadorDatos {
  readonly formato: "CSV" | "XML" | "JSON";
  importar(rawData: string): ReadonlyArray<Record<string, string>>;
}

export class ImportadorCSV implements ImportadorDatos {
  public readonly formato = "CSV";

  public importar(rawData: string): ReadonlyArray<Record<string, string>> {
    const lineas = rawData
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lineas.length < 2) {
      return [];
    }
    const headers = lineas[0].split(",").map((h) => h.trim());
    return lineas.slice(1).map((linea) => {
      const valores = linea.split(",").map((v) => v.trim());
      const registro: Record<string, string> = {};
      headers.forEach((h, idx) => {
        registro[h] = valores[idx] ?? "";
      });
      return registro;
    });
  }
}

export class ImportadorXML implements ImportadorDatos {
  public readonly formato = "XML";

  public importar(rawData: string): ReadonlyArray<Record<string, string>> {
    const coincidencias = [...rawData.matchAll(/<item>([\s\S]*?)<\/item>/g)];
    return coincidencias.map((match) => {
      const bloque = match[1];
      const campos = [...bloque.matchAll(/<([a-zA-Z0-9_-]+)>([\s\S]*?)<\/\1>/g)];
      const registro: Record<string, string> = {};
      for (const campo of campos) {
        registro[campo[1]] = campo[2].trim();
      }
      return registro;
    });
  }
}

export class ImportadorJSON implements ImportadorDatos {
  public readonly formato = "JSON";

  public importar(rawData: string): ReadonlyArray<Record<string, string>> {
    const parsed = JSON.parse(rawData);
    if (!Array.isArray(parsed)) {
      throw new Error("El JSON importado debe ser un arreglo de registros.");
    }
    return parsed.map((item) => {
      const registro: Record<string, string> = {};
      for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
        registro[k] = String(v ?? "");
      }
      return registro;
    });
  }
}

export abstract class FactoriaImportadorDatos {
  public abstract crearImportador(): ImportadorDatos;
}

export class FactoriaImportadorCSV extends FactoriaImportadorDatos {
  public crearImportador(): ImportadorDatos {
    return new ImportadorCSV();
  }
}

export class FactoriaImportadorXML extends FactoriaImportadorDatos {
  public crearImportador(): ImportadorDatos {
    return new ImportadorXML();
  }
}

export class FactoriaImportadorJSON extends FactoriaImportadorDatos {
  public crearImportador(): ImportadorDatos {
    return new ImportadorJSON();
  }
}

export class ProcesadorImportacion {
  constructor(private readonly factoria: FactoriaImportadorDatos) {}

  public ejecutar(contenido: string): ReadonlyArray<Record<string, string>> {
    if (!contenido.trim()) {
      throw new Error("No se recibieron datos para importar.");
    }
    const importador = this.factoria.crearImportador();
    return importador.importar(contenido);
  }
}
