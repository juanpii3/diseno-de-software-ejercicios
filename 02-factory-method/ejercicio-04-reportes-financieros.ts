export interface DatosReporteFinanciero {
  readonly titulo: string;
  readonly filas: ReadonlyArray<Record<string, string | number>>;
}

export interface ExportadorReporte {
  exportar(datos: DatosReporteFinanciero): string;
}

export class ExportadorPDF implements ExportadorReporte {
  public exportar(datos: DatosReporteFinanciero): string {
    const detalleFilas = datos.filas
      .map((fila) => Object.values(fila).join(" | "))
      .join("\n");
    return `[PDF] === ${datos.titulo.toUpperCase()} ===\n${detalleFilas}\n[Fin PDF]`;
  }
}

export class ExportadorCSV implements ExportadorReporte {
  public exportar(datos: DatosReporteFinanciero): string {
    const primeraFila = datos.filas[0];
    const encabezados = primeraFila ? Object.keys(primeraFila).join(",") : "";
    const lineas = datos.filas.map((fila) =>
      Object.values(fila)
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    );
    return `[CSV:${datos.titulo}]\n${encabezados}\n${lineas.join("\n")}`;
  }
}

export abstract class FabricaExportadorFinanciero {
  protected abstract crearExportador(): ExportadorReporte;

  protected validarDatos(datos: DatosReporteFinanciero): void {
    if (!datos.titulo || datos.titulo.trim().length === 0) {
      throw new Error("El reporte financiero debe tener un título.");
    }
    if (!Array.isArray(datos.filas) || datos.filas.length === 0) {
      throw new Error("El reporte financiero debe incluir al menos una fila de datos.");
    }
  }

  public generarReporte(datos: DatosReporteFinanciero): string {
    this.validarDatos(datos);
    const exportador = this.crearExportador();
    return exportador.exportar(datos);
  }
}

export class FabricaReportePDF extends FabricaExportadorFinanciero {
  protected crearExportador(): ExportadorReporte {
    return new ExportadorPDF();
  }
}

export class FabricaReporteCSV extends FabricaExportadorFinanciero {
  protected crearExportador(): ExportadorReporte {
    return new ExportadorCSV();
  }
}
