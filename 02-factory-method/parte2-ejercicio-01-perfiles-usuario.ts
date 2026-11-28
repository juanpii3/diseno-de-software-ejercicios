export interface PerfilUsuario {
  readonly nombreUsuario: string;
  obtenerRol(): string;
  obtenerPermisos(): readonly string[];
}

export class PerfilEstudiante implements PerfilUsuario {
  constructor(public readonly nombreUsuario: string) {}

  public obtenerRol(): string {
    return "ESTUDIANTE";
  }

  public obtenerPermisos(): readonly string[] {
    return Object.freeze(["VER_CURSOS", "ENTREGAR_TAREAS", "PARTICIPAR_FOROS"]);
  }
}

export class PerfilDocente implements PerfilUsuario {
  constructor(public readonly nombreUsuario: string) {}

  public obtenerRol(): string {
    return "DOCENTE";
  }

  public obtenerPermisos(): readonly string[] {
    return Object.freeze([
      "VER_CURSOS",
      "CREAR_CONTENIDO",
      "CALIFICAR_TAREAS",
      "MODERAR_FOROS",
    ]);
  }
}

export abstract class CreadorPerfilUsuario {
  public abstract crearPerfil(nombreUsuario: string): PerfilUsuario;

  public registrarUsuario(nombreUsuario: string): string {
    if (!nombreUsuario.trim()) {
      throw new Error("El nombre de usuario es obligatorio.");
    }
    const perfil = this.crearPerfil(nombreUsuario.trim());
    return `Usuario "${perfil.nombreUsuario}" registrado con rol ${perfil.obtenerRol()} y permisos: ${perfil.obtenerPermisos().join(", ")}`;
  }
}

export class CreadorPerfilEstudiante extends CreadorPerfilUsuario {
  public crearPerfil(nombreUsuario: string): PerfilUsuario {
    return new PerfilEstudiante(nombreUsuario);
  }
}

export class CreadorPerfilDocente extends CreadorPerfilUsuario {
  public crearPerfil(nombreUsuario: string): PerfilUsuario {
    return new PerfilDocente(nombreUsuario);
  }
}
