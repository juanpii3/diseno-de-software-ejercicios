export interface VideoPublicado {
  readonly idVideo: string;
  readonly canalId: string;
  readonly titulo: string;
  readonly duracionSegundos: number;
  readonly publicadoEn: string;
}

export interface SuscriptorCanalStreaming {
  readonly nombreUsuario: string;
  onNuevoVideo(video: VideoPublicado): void;
}

export class PlataformaCanalesStreaming {
  private readonly seguidoresPorCanal: Map<string, Set<SuscriptorCanalStreaming>> = new Map();

  public suscribirACanal(canalId: string, suscriptor: SuscriptorCanalStreaming): void {
    const clave = canalId.trim();
    if (!clave) {
      throw new Error("El identificador del canal es obligatorio.");
    }
    const seguidores = this.seguidoresPorCanal.get(clave) ?? new Set<SuscriptorCanalStreaming>();
    seguidores.add(suscriptor);
    this.seguidoresPorCanal.set(clave, seguidores);
  }

  public desuscribirDeCanal(canalId: string, suscriptor: SuscriptorCanalStreaming): void {
    this.seguidoresPorCanal.get(canalId.trim())?.delete(suscriptor);
  }

  public subirVideo(
    canalId: string,
    idVideo: string,
    titulo: string,
    duracionSegundos: number
  ): VideoPublicado {
    const claveCanal = canalId.trim();
    if (!claveCanal || !titulo.trim()) {
      throw new Error("El canal y el título del video son obligatorios.");
    }
    if (!Number.isFinite(duracionSegundos) || duracionSegundos <= 0) {
      throw new Error("La duración del video debe ser mayor que cero.");
    }

    const video: VideoPublicado = Object.freeze({
      idVideo: idVideo.trim(),
      canalId: claveCanal,
      titulo: titulo.trim(),
      duracionSegundos,
      publicadoEn: new Date().toISOString(),
    });

    const seguidores = this.seguidoresPorCanal.get(claveCanal);
    if (seguidores) {
      for (const seguidor of seguidores) {
        seguidor.onNuevoVideo(video);
      }
    }

    return video;
  }
}

export class SeguidorStreaming implements SuscriptorCanalStreaming {
  public readonly alertasRecibidas: VideoPublicado[] = [];

  constructor(public readonly nombreUsuario: string) {}

  public onNuevoVideo(video: VideoPublicado): void {
    this.alertasRecibidas.push(video);
    console.log(
      `[ALERTA ${this.nombreUsuario}] Canal "${video.canalId}" subió "${video.titulo}" (${video.duracionSegundos}s)`
    );
  }
}
