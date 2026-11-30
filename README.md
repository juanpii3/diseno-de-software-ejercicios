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