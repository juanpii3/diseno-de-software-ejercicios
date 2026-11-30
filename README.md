Ejercicios de Patrones de Diseño en TypeScript
​Repositorio con la resolución práctica de 60 ejercicios de Patrones de Diseño implementados en TypeScript, organizados en tres bloques de 20 ejercicios cada uno (Singleton, Factory Method y Observer).
​1. Explicación del Proyecto y Lógica de Diseño
​Idea de la aplicación y objetivo
​El proyecto reúne una colección progresiva de casos prácticos orientados a objetos (desde ejemplos base hasta escenarios de concurrencia, refactorización de código acoplado y auditoría empresarial) para aplicar los principios de diseño limpio, bajo acoplamiento y alta cohesión.
​Lenguaje elegido: TypeScript
​Se eligió TypeScript porque aporta tipado estático fuerte sobre JavaScript, permitiendo definir de forma explícita interfaces, clases abstractas, modificadores de acceso (private, protected, readonly) y tipos estrictos que hacen visible y verificable en tiempo de compilación la estructura de cada patrón de diseño.
​Estructura del repositorio
diseno-de-software-ejercicios/
├── 01-singleton/        # 20 ejercicios (Parte 1 y Parte 2)
├── 02-factory-method/   # 20 ejercicios (Parte 1 y Parte 2)
├── 03-observer/         # 20 ejercicios (Parte 1 y Parte 2)
└── README.md
Justificación lógica de los patrones implementados
1. Singleton (01-singleton/):
Por qué: Resuelve la necesidad de garantizar que exista una única instancia global de un recurso compartido (configuración, conexión a base de datos, logger, cola de impresión o gestor hospitalario) evitando inconsistencias de estado.
Cómo: Se implementa encapsulando un atributo estático privado (private static instancia), un constructor privado (private constructor()) que impide instanciaciones externas con new, y un punto de acceso estático público (getInstance()).
2. Factory Method (02-factory-method/):
Por qué: Desacopla el código cliente de las clases concretas que necesita instanciar (documentos, métodos de pago, notificaciones, comprobantes fiscales o transportes logísticos), facilitando la extensión del sistema sin modificar la lógica existente (principio Abierto/Cerrado).
Cómo: Se define una interfaz común para los productos y una clase creadora abstracta que declara el método fábrica (crearProducto()), delegando en subclases concretas la decisión de qué objeto instanciar.
3. Observer (03-observer/):
Por qué: Permite establecer una dependencia uno-a-muchos donde múltiples componentes (pantallas, canales de alerta, registros de auditoría o actuadores) reaccionan automáticamente ante los cambios de estado de un sujeto observable sin que este conozca sus implementaciones concretas.
Cómo: Se desacopla mediante una interfaz común de observador (onNotificacion / actualizar) y métodos de suscripción dinámica (suscribir, desuscribir) en el sujeto observable, realizando copias defensivas al notificar para evitar fallos en tiempo de ejecución.
2. Diseño Arquitectónico (Diagramas de Clases UML)
Patrón Singleton
classDiagram
    class GestorSingleton {
        -static instancia: GestorSingleton
        -estado: Datos
        -constructor()
        +static getInstance() GestorSingleton
        +operacionNegocio() void
    }
Patrón Factory Method
classDiagram
    class Creador {
        <<abstract>>
        +crearProducto()* Producto
        +procesarOperacion() void
    }
    class CreadorConcretoA {
        +crearProducto() Producto
    }
    class CreadorConcretoB {
        +crearProducto() Producto
    }
    class Producto {
        <<interface>>
        +ejecutar() void
    }
    class ProductoConcretoA {
        +ejecutar() void
    }
    class ProductoConcretoB {
        +ejecutar() void
    }

    Creador <|-- CreadorConcretoA
    Creador <|-- CreadorConcretoB
    Producto <|.. ProductoConcretoA
    Producto <|.. ProductoConcretoB
    CreadorConcretoA ..> ProductoConcretoA : crea
    CreadorConcretoB ..> ProductoConcretoB : crea
Patrón Observer
classDiagram
    class SujetoObservable {
        -observadores: Set~Observador~
        +suscribir(obs: Observador) void
        +desuscribir(obs: Observador) void
        +notificar(evento: Evento) void
    }
    class Observador {
        <<interface>>
        +actualizar(evento: Evento) void
    }
    class ObservadorConcretoA {
        +actualizar(evento: Evento) void
    }
    class ObservadorConcretoB {
        +actualizar(evento: Evento) void
    }

    SujetoObservable o--> Observador : notifica a
    Observador <|.. ObservadorConcretoA
    Observador <|.. ObservadorConcretoB

3. Fragmentos de Código Clave
​A. Singleton (01-singleton/ejercicio-01-configuracion.ts)
​Garantiza una única instancia compartida mediante constructor privado y método estático de acceso:

export class ConfiguracionApp {
  private static instancia: ConfiguracionApp | null = null;
  private entorno: string = "produccion";

  private constructor() {}

  public static getInstance(): ConfiguracionApp {
    if (!ConfiguracionApp.instancia) {
      ConfiguracionApp.instancia = new ConfiguracionApp();
    }
    return ConfiguracionApp.instancia;
  }
}

B. Factory Method (02-factory-method/ejercicio-03-notificaciones.ts)
​Delega la creación de cada canal de envío a sus fábricas concretas sin acoplar al cliente:
export interface Notificacion {
  enviar(destinatario: string, mensaje: string): void;
}

export abstract class CreadorNotificacion {
  public abstract crearNotificacion(): Notificacion;

  public notificarUsuario(destinatario: string, mensaje: string): void {
    const canal = this.crearNotificacion();
    canal.enviar(destinatario, mensaje);
  }
}
C. Observer (03-observer/parte2-ejercicio-04-alerta-precio.ts)
Propaga cambios de estado de forma desacoplada a múltiples canales suscriptos:
export interface ObservadorPrecioDeseos {
  onPrecioRebajado(aviso: NotificacionRebajaPrecio): void;
}

export class ProductoListaDeseos {
  private readonly observadores: Set<ObservadorPrecioDeseos> = new Set();

  public suscribir(observador: ObservadorPrecioDeseos): void {
    this.observadores.add(observador);
  }

  public actualizarPrecio(nuevoPrecio: number): void {
    for (const obs of this.observadores) {
      obs.onPrecioRebajado(aviso);
    }
  }
}
4. Evidencia de Ejecución y Avances
Cómo ejecutar los ejercicios localmente
npm install -D typescript tsx
npx tsx 03-observer/parte2-ejercicio-04-alerta-precio.ts
Capturas de pantalla de ejecución y estructura
Avance 1 — Estructura del repositorio y bloque Singleton (01-singleton/):
![Evidencia Singleton](./docs/evidencia-singleton.png)
Avance 2 — Implementación Factory Method (02-factory-method/):
![Evidencia Factory Method](./docs/evidencia-factory.png)
Avance 3 — Ejecución en consola y bloque Observer (03-observer/):
![Evidencia Observer](./docs/evidencia-observer.png)
5. Índice Completo de Ejercicios (60 archivos)

01 - Singleton (01-singleton/)
Parte 1: ejercicio-01-configuracion.ts, ejercicio-02-conexion-bd.ts, ejercicio-03-logger.ts, ejercicio-04-cache-memoria.ts, ejercicio-05-puerto-serial.ts, ejercicio-06-gestor-temas.ts, ejercicio-07-cola-impresion.ts, ejercicio-08-inyeccion-dependencias.ts, ejercicio-09-monitor-metricas.ts, ejercicio-10-auditoria-seguridad.ts

Parte 2: parte2-ejercicio-01-biblioteca-config.ts, parte2-ejercicio-02-biblioteca-actividades.ts, parte2-ejercicio-03-biblioteca-catalogo.ts, parte2-ejercicio-04-biblioteca-prestamos.ts, parte2-ejercicio-05-sala-lectura-concurrente.ts, parte2-ejercicio-06-hospital-config.ts, parte2-ejercicio-07-hospital-turnos-atencion.ts, parte2-ejercicio-08-hospital-insumos.ts, parte2-ejercicio-09-hospital-impresion.ts, parte2-ejercicio-10-hospital-turnos.ts

02 - Factory Method (02-factory-method/)
Parte 1: ejercicio-01-documentos.ts, ejercicio-02-conexion-bd.ts, ejercicio-03-notificaciones.ts, ejercicio-04-reportes-financieros.ts, ejercicio-05-personajes-rpg.ts, ejercicio-06-metodos-pago.ts, ejercicio-07-ui-adaptativa.ts, ejercicio-08-compresores.ts, ejercicio-09-conectores-iot.ts, ejercicio-10-comprobantes-fiscales.ts

Parte 2: parte2-ejercicio-01-perfiles-usuario.ts, parte2-ejercicio-02-repositorios-archivos.ts, parte2-ejercicio-03-alertas-canal.ts, parte2-ejercicio-04-facturas-comerciales.ts, parte2-ejercicio-05-enemigos-fps.ts, parte2-ejercicio-06-envios-logistico.ts, parte2-ejercicio-07-ui-minimalista.ts, parte2-ejercicio-08-importadores-datos.ts, parte2-ejercicio-09-sensores-iot.ts, parte2-ejercicio-10-titulos-propiedad.ts

03 - Observer (03-observer/)
Parte 1: ejercicio-01-temperatura.ts, ejercicio-02-reproductor-multimedia.ts, ejercicio-03-auditoria-empleados.ts, ejercicio-04-alertas-stock.ts, ejercicio-05-sensores-humo.ts, ejercicio-06-cotizaciones-bursatiles.ts, ejercicio-07-noticias-canales.ts, ejercicio-08-tareas-refactorizado.ts, ejercicio-09-bus-eventos-microservicios.ts, ejercicio-10-cumplimiento-riesgos.ts

Parte 2: parte2-ejercicio-01-clic-boton.ts, parte2-ejercicio-02-estado-red.ts, parte2-ejercicio-03-marcador-arcade.ts, parte2-ejercicio-04-alerta-precio.ts, parte2-ejercicio-05-sensor-luz.ts, parte2-ejercicio-06-panel-divisas.ts, parte2-ejercicio-07-canales-streaming.ts, parte2-ejercicio-08-inventario-refactorizado.ts, parte2-ejercicio-09-bus-monitoreo-servidores.ts, parte2-ejercicio-10-auditoria-cuentas-riesgo.ts
