export type HelpTabId = 'acceso' | 'atletas' | 'admin' | 'coach' | 'faq'
export type ManualGuideId = Exclude<HelpTabId, 'faq'>
export type FaqCategoryId = 'acceso' | 'membresias' | 'reservas' | 'admin'
export type FaqFilterCategory = FaqCategoryId | 'todas'

export interface HelpTabDefinition {
  id: HelpTabId
  label: string
  shortDescription: string
}

export interface ManualStep {
  title: string
  description: string
}

export interface ManualCallout {
  tone: 'info' | 'tip' | 'warning'
  title: string
  body: string
}

export interface ManualBlock {
  id: string
  title: string
  route?: string
  summary: string
  steps?: ManualStep[]
  rules?: string[]
  callout?: ManualCallout
}

export interface ManualGuide {
  id: ManualGuideId
  label: string
  eyebrow: string
  title: string
  subtitle: string
  blocks: ManualBlock[]
}

export interface FaqCategoryDefinition {
  id: FaqFilterCategory
  label: string
}

export interface FaqItem {
  id: string
  category: FaqCategoryId
  question: string
  answer: string
  keywords?: string[]
  relatedCode?: string
}

export const HELP_TABS: HelpTabDefinition[] = [
  {
    id: 'acceso',
    label: 'Primer ingreso',
    shortDescription: 'Activación por WhatsApp, contraseña e inicio de sesión.',
  },
  {
    id: 'atletas',
    label: 'Atletas',
    shortDescription: 'Planes, membresía, clases, reservas y lista de espera.',
  },
  {
    id: 'admin',
    label: 'Administración',
    shortDescription: 'Usuarios, planes, cobros, solicitudes y agenda de turnos.',
  },
  {
    id: 'coach',
    label: 'Entrenadores',
    shortDescription: 'Operación de turnos asignados y control de asistencia.',
  },
  {
    id: 'faq',
    label: 'Preguntas frecuentes',
    shortDescription: 'Respuestas rápidas y solución de mensajes habituales.',
  },
]

export const FAQ_CATEGORIES: FaqCategoryDefinition[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'acceso', label: 'Acceso y cuenta' },
  { id: 'membresias', label: 'Membresías y pagos' },
  { id: 'reservas', label: 'Clases y reservas' },
  { id: 'admin', label: 'Administración' },
]

export const MANUAL_GUIDES: Record<ManualGuideId, ManualGuide> = {
  acceso: {
    id: 'acceso',
    label: 'Primer ingreso',
    eyebrow: 'BOX · Guía de acceso',
    title: 'Activación de cuenta e inicio de sesión',
    subtitle:
      'Todo lo que necesitás para crear tu contraseña desde la invitación de WhatsApp e ingresar al portal por primera vez.',
    blocks: [
      {
        id: 'activar-cuenta',
        title: 'Activar tu cuenta por WhatsApp',
        route: '/activar-cuenta/[token]',
        summary:
          'Cuando el equipo del box te da de alta, recibís un mensaje de WhatsApp con un enlace personal para definir tu contraseña.',
        steps: [
          {
            title: 'Abrí el enlace recibido',
            description:
              'Tocá el link enviado por WhatsApp. El sistema valida tu invitación y muestra tu nombre junto con la fecha de vencimiento del enlace.',
          },
          {
            title: 'Creá y repetí tu contraseña',
            description:
              'Elegí una contraseña segura que cumpla con la política del portal y confirmala en el segundo campo.',
          },
          {
            title: 'Ingresá automáticamente',
            description:
              'Al presionar «Crear contraseña e ingresar», tu cuenta queda activa y el portal inicia sesión de inmediato.',
          },
        ],
        rules: [
          'Entre 10 y 72 caracteres, con al menos una letra y un número.',
          'No puede coincidir con tu email ni con tu nombre completo.',
          'No se aceptan contraseñas comunes o fáciles de adivinar.',
        ],
        callout: {
          tone: 'info',
          title: 'Enlace de un solo uso',
          body: 'La invitación vence automáticamente a los 7 días de emitida. Si ya caducó o fue usada, pedile al administrador que genere una invitación nueva.',
        },
      },
      {
        id: 'iniciar-sesion',
        title: 'Iniciar y cerrar sesión',
        route: '/login',
        summary:
          'Una vez activada tu cuenta, ingresás siempre con tu email y contraseña. El portal te redirige según tu rol.',
        steps: [
          {
            title: 'Ingresá tus credenciales',
            description:
              'Escribí tu correo y contraseña en /login y presioná «Ingresar».',
          },
          {
            title: 'Redirección automática por rol',
            description:
              'Los atletas acceden a Inicio (/inicio), los entrenadores a Agenda de turnos (/admin/schedule) y los administradores al Panel general (/).',
          },
          {
            title: 'Cerrar sesión',
            description:
              'Abrí el menú de tu usuario en la esquina superior derecha y elegí «Cerrar sesión».',
          },
        ],
        callout: {
          tone: 'tip',
          title: 'Límite de seguridad en el acceso',
          body: 'El inicio de sesión permite hasta 5 intentos por minuto por correo. Si superás ese límite, esperá los segundos indicados en el aviso antes de volver a probar.',
        },
      },
      {
        id: 'instalar-iphone',
        title: 'Agregar BOX al escritorio en iPhone (iOS)',
        summary:
          'Podés dejar el ícono de BOX en la pantalla de inicio de tu iPhone para entrar en un toque y a pantalla completa, sin descargar nada de la App Store.',
        steps: [
          {
            title: 'Abrí el portal en Safari',
            description:
              'Ingresá a BOX desde Safari. Si abriste el link desde WhatsApp, tocá el ícono de la brújula (Safari) abajo a la derecha para salir del navegador interno.',
          },
          {
            title: 'Tocá el botón Compartir',
            description:
              'Presioná el ícono del cuadrado con la flecha hacia arriba en la barra inferior de Safari.',
          },
          {
            title: 'Elegí «Agregar a inicio»',
            description:
              'Deslizá hacia abajo en el menú de opciones y tocá «Agregar a inicio» (o «Add to Home Screen»).',
          },
          {
            title: 'Confirmá con «Agregar»',
            description:
              'Dejá el nombre «BOX» y tocá «Agregar» arriba a la derecha. El ícono aparecerá en tu pantalla de inicio listo para usar.',
          },
        ],
        callout: {
          tone: 'tip',
          title: '¿No ves la opción «Agregar a inicio»?',
          body: 'En iPhone esta opción funciona desde Safari (no desde el navegador interno de WhatsApp). Si estás en Safari y no aparece de entrada, deslizá el menú hacia abajo.',
        },
      },
      {
        id: 'instalar-android',
        title: 'Agregar BOX al escritorio en Android',
        summary:
          'En Android podés instalar el acceso directo de BOX desde Google Chrome para abrir el portal como una aplicación.',
        steps: [
          {
            title: 'Abrí el portal en Google Chrome',
            description:
              'Si entraste desde un enlace en WhatsApp, tocá los tres puntos arriba a la derecha y seleccioná «Abrir en Chrome».',
          },
          {
            title: 'Abrí el menú de Chrome (⋮)',
            description:
              'Tocá el ícono de los tres puntos verticales en la esquina superior derecha del navegador.',
          },
          {
            title: 'Tocá «Instalar aplicación» o «Agregar a la pantalla principal»',
            description:
              'Según la versión de Android y Chrome, la opción puede aparecer con uno de esos dos nombres.',
          },
          {
            title: 'Confirmá con «Instalar» o «Agregar»',
            description:
              'Aceptá el aviso y el ícono de BOX quedará en el escritorio de tu celular para ingresar directamente.',
          },
        ],
        callout: {
          tone: 'info',
          title: 'Siempre actualizado y sin ocupar espacio',
          body: 'No necesitás descargar nada desde Google Play ni App Store: el acceso directo abre siempre la última versión de BOX.',
        },
      },
      {
        id: 'zona-horaria',
        title: 'Horarios y zona horaria del box',
        summary:
          'Todas las clases, reservas y fechas de vencimiento se calculan en horario oficial de Paraguay (America/Asuncion), sin importar dónde te encuentres.',
        rules: [
          'Las membresías se evalúan por fecha calendario inclusiva hasta el final del día de vencimiento.',
          'Los horarios de turnos se muestran en formato 24 horas en horario local del box.',
        ],
      },
    ],
  },
  atletas: {
    id: 'atletas',
    label: 'Atletas',
    eyebrow: 'BOX · Portal del atleta',
    title: 'Guía para atletas',
    subtitle:
      'Consultá planes vigentes, revisá tu membresía, reservá tus clases y administrá tu lista de espera desde cualquier dispositivo.',
    blocks: [
      {
        id: 'inicio-planes',
        title: 'Inicio y solicitud de planes',
        route: '/inicio',
        summary:
          'Desde Inicio ves el estado actual de tu cuota y el catálogo de planes activos con sus beneficios, duración y promociones vigentes.',
        steps: [
          {
            title: 'Explorá los planes activos',
            description:
              'Cada tarjeta muestra el precio final vigente. Si el plan tiene una promoción activa, verás también el porcentaje de descuento y el precio base.',
          },
          {
            title: 'Solicitá el plan que quieras',
            description:
              'Presioná «Solicitar plan» y confirmá en el cuadro emergente. No se realiza ningún cobro online.',
          },
          {
            title: 'Esperá la confirmación del pago',
            description:
              'Tu solicitud queda en estado Pendiente hasta que abones en el box o por transferencia y el administrador confirme el pago.',
          },
        ],
        callout: {
          tone: 'info',
          title: 'Sin solicitudes duplicadas',
          body: 'Mientras tengas una solicitud pendiente para un mismo plan, la tarjeta muestra «Solicitud pendiente» para evitar duplicados.',
        },
      },
      {
        id: 'mi-membresia',
        title: 'Membresías, vigencia y recordatorios',
        route: '/memberships',
        summary:
          'Consultá tu plan vigente, fechas de inicio y vencimiento, días restantes, importe abonado y método de pago registrado.',
        rules: [
          'Necesitás una membresía Activa y vigente para poder reservar turnos.',
          'Si tu cuota está Vencida, Congelada o Cancelada, el sistema te avisará antes de reservar.',
          'Recibís recordatorios automáticos por correo 5 días antes, 2 días antes y el mismo día del vencimiento, con los datos de transferencia, alias y link a WhatsApp del box.',
        ],
      },
      {
        id: 'explorar-clases',
        title: 'Explorar y reservar clases',
        route: '/classes',
        summary:
          'Elegí el día de entrenamiento, revisá la descripción del WOD, los horarios y el aforo disponible en tiempo real.',
        steps: [
          {
            title: 'Seleccioná una fecha',
            description:
              'Usá el selector de días para ver las franjas horarias disponibles de cada jornada.',
          },
          {
            title: 'Revisá el cupo de la clase',
            description:
              'Cada tarjeta indica el título del WOD, horario y lugares libres restantes.',
          },
          {
            title: 'Confirmá tu lugar',
            description:
              'Si hay cupo libre quedás Confirmado al instante; si el turno está lleno entrás automáticamente a la Lista de espera con tu posición (#1, #2, etc.).',
          },
        ],
        rules: [
          'No se pueden reservar turnos que ya comenzaron.',
          'Solo podés tener una reserva activa (confirmada o en espera) por turno.',
        ],
      },
      {
        id: 'mis-reservas',
        title: 'Mis reservas y lista de espera',
        route: '/bookings',
        summary:
          'Visualizá tus próximos turnos confirmados y en espera, y cancelá con anticipación si no podés asistir.',
        steps: [
          {
            title: 'Ubicá la clase a cancelar',
            description:
              'En Mis reservas verás tus turnos ordenados cronológicamente con su estado y posición en espera.',
          },
          {
            title: 'Cancelá con confirmación',
            description:
              'Presioná «Cancelar reserva» y confirmá en el diálogo.',
          },
          {
            title: 'Promoción automática',
            description:
              'Si liberás un lugar Confirmado, el sistema promueve automáticamente a la primera persona elegible de la lista de espera.',
          },
        ],
        callout: {
          tone: 'warning',
          title: 'Ventana mínima de cancelación',
          body: 'Si el box configuró un tiempo límite previo al inicio de la clase, una vez cerrada la ventana no podrás cancelar desde el portal.',
        },
      },
    ],
  },
  admin: {
    id: 'admin',
    label: 'Administración',
    eyebrow: 'BOX · Gestión administrativa',
    title: 'Guía para administradores',
    subtitle:
      'Operación diaria del box: altas de socios por WhatsApp, catálogo de planes, registro de cobros y programación de turnos.',
    blocks: [
      {
        id: 'panel-general',
        title: 'Panel general administrativo',
        route: '/',
        summary:
          'Vista rápida con el total de atletas, membresías registradas y el listado de próximos turnos programados para los siguientes 7 días.',
      },
      {
        id: 'gestion-usuarios',
        title: 'Usuarios e invitaciones por WhatsApp',
        route: '/admin/users',
        summary:
          'Consultá métricas de usuarios activos por rol, buscá por nombre o email, invitá nuevos socios, editá datos y gestioná bajas lógicas.',
        steps: [
          {
            title: 'Dar de alta un usuario',
            description:
              'Presioná «+ Nuevo», completá nombre, email, teléfono (obligatorio), contacto de emergencia opcional y rol. Al guardar se habilita el ícono de WhatsApp con el mensaje y enlace personal listo para enviar.',
          },
          {
            title: 'Editar datos o rol',
            description:
              'Desde las acciones de cada fila podés actualizar nombre, teléfono, contacto de emergencia y rol. El correo y la contraseña no se modifican desde acá.',
          },
          {
            title: 'Dar de baja (baja lógica)',
            description:
              'Al dar de baja un usuario se desactiva su acceso al portal conservando todo su historial de pagos y reservas.',
          },
        ],
        rules: [
          'Un administrador no puede cambiar su propio rol ni darse de baja a sí mismo.',
          'El sistema impide desactivar o quitarle el rol al último administrador activo del box.',
        ],
      },
      {
        id: 'planes-promociones',
        title: 'Planes y promociones',
        route: '/admin/plans',
        summary:
          'Administrá el catálogo oficial que ven los atletas en Inicio y que define el precio al registrar pagos.',
        steps: [
          {
            title: 'Crear o editar un plan',
            description:
              'Definí nombre único, beneficios opcionales, duración (Diario 1 día, Semanal 7 días, Quincenal 15 días o Mensual 30 días) y precio base.',
          },
          {
            title: 'Configurar promoción temporal',
            description:
              'Si querés aplicar un descuento, completá juntos los tres campos: nombre de la promoción, porcentaje de descuento y fecha límite.',
          },
          {
            title: 'Activar, desactivar o eliminar',
            description:
              'Desactivá un plan si ya no se ofrece. Solo podés eliminarlo si nunca tuvo membresías asociadas.',
          },
        ],
      },
      {
        id: 'membresias-pagos',
        title: 'Membresías, pagos y solicitudes pendientes',
        route: '/admin/memberships',
        summary:
          'Controlá vigentes, vencidas, pagos registrados y total cobrado, filtrá por atleta, estado o fechas y gestioná cobros.',
        steps: [
          {
            title: 'Confirmar una solicitud pendiente',
            description:
              'Ubicá la fila con estado Pendiente y presioná «Registrar pago». El atleta, plan e importe vienen precargados y el vencimiento se calcula automáticamente según la duración del plan.',
          },
          {
            title: 'Registrar un pago manual',
            description:
              'Usá el botón «Registrar pago» superior, buscá al atleta, elegí un plan activo, definí las fechas, el método (Efectivo, Transferencia o Tarjeta de crédito) y notas opcionales.',
          },
          {
            title: 'Cambiar estado de una membresía',
            description:
              'Desde la tabla podés Congelar una cuota activa, Reactivar una congelada dentro de su vigencia o Cancelarla.',
          },
        ],
      },
      {
        id: 'agenda-turnos',
        title: 'Agenda de turnos y control de asistencia',
        route: '/admin/schedule',
        summary:
          'Programá las clases de la semana, editá horarios o aforos y administrá el listado de asistentes y lista de espera.',
        steps: [
          {
            title: 'Crear o editar un turno',
            description:
              'Ingresá título (3 a 150 caracteres), descripción del WOD, inicio/fin (duración entre 15 minutos y 6 horas, en el futuro), aforo (1 a 100) y entrenador asignado.',
          },
          {
            title: 'Revisar roster y lista de espera',
            description:
              'Abrí el detalle de un turno (/admin/schedule/[wodId]) para ver confirmados, lista de espera ordenada y cancelar reservas individuales con promoción automática.',
          },
          {
            title: 'Cancelar un turno completo',
            description:
              'Para turnos futuros, cancelar el WOD marca automáticamente como canceladas todas sus reservas activas.',
          },
        ],
        callout: {
          tone: 'warning',
          title: 'Límite al reducir aforo',
          body: 'Al editar un turno, el nuevo aforo máximo no puede quedar por debajo de la cantidad de atletas que ya tienen reserva confirmada.',
        },
      },
    ],
  },
  coach: {
    id: 'coach',
    label: 'Entrenadores',
    eyebrow: 'BOX · Rol entrenador',
    title: 'Guía para entrenadores (Coach)',
    subtitle:
      'Operación enfocada en las clases del día, control de asistencia y reservas personales.',
    blocks: [
      {
        id: 'operacion-coach',
        title: 'Gestión de turnos asignados',
        route: '/admin/schedule',
        summary:
          'Los entrenadores acceden directamente a la agenda para consultar sus clases, actualizar la descripción del WOD y revisar quiénes asisten.',
        rules: [
          'Podés crear turnos y editar los turnos que tenés asignados mientras todavía no hayan comenzado.',
          'En el detalle del turno consultás la lista de atletas confirmados y el orden de la lista de espera.',
          'La reasignación de entrenador y la cancelación total de un turno están reservadas para administradores.',
        ],
      },
      {
        id: 'reservas-coach',
        title: 'Entrenar como atleta',
        summary:
          'Si un entrenador desea reservar un cupo para entrenar en una clase, se aplica la misma regla que a cualquier atleta: debe contar con una membresía activa vigente.',
        callout: {
          tone: 'info',
          title: 'Permisos de administración',
          body: 'La gestión de pagos, cobros, altas/bajas de usuarios y configuración del catálogo de planes corresponde al rol Administrador.',
        },
      },
    ],
  },
}

export const FAQ_ITEMS: FaqItem[] = [
  // Acceso y cuenta
  {
    id: 'faq-activar-contrasena',
    category: 'acceso',
    question: '¿Cómo creo mi contraseña por primera vez?',
    answer:
      'Cuando el administrador del box te da de alta, te envía un mensaje de WhatsApp con un enlace personal de activación (/activar-cuenta/...). Al abrirlo, solo tenés que elegir tu contraseña, confirmarla y el portal te inicia sesión automáticamente.',
    keywords: ['whatsapp', 'invitacion', 'activar', 'primera vez', 'clave'],
  },
  {
    id: 'faq-requisitos-contrasena',
    category: 'acceso',
    question: '¿Qué requisitos debe cumplir mi contraseña?',
    answer:
      'Debe tener entre 10 y 72 caracteres, incluir al menos una letra y un número, ser distinta a tu correo electrónico y a tu nombre completo, y no ser una contraseña común o fácil de adivinar (como crossfit123 o password123).',
    keywords: ['password', 'clave', 'seguridad', 'minimo', 'caracteres'],
  },
  {
    id: 'faq-link-vencido',
    category: 'acceso',
    question: 'El enlace de WhatsApp dice que venció o no es válido, ¿qué hago?',
    answer:
      'Cada enlace de activación es de un solo uso y vence automáticamente a los 7 días de haberse emitido. Si ya habías creado tu contraseña, ingresá directamente en /login. Si nunca pudiste activarla, pedile al administrador que genere una invitación nueva.',
    keywords: ['expirado', 'invalido', 'token', 'whatsapp', 'link'],
    relatedCode: 'AUTH_INVITATION_EXPIRED',
  },
  {
    id: 'faq-demasiados-intentos',
    category: 'acceso',
    question: 'Me aparece «Demasiados intentos» al iniciar sesión, ¿se bloqueó mi cuenta?',
    answer:
      'No se bloquea de forma permanente. Por seguridad, el login permite hasta 5 intentos por minuto por correo. Esperá el tiempo indicado en pantalla y volvé a intentar con tus credenciales.',
    keywords: ['bloqueo', 'rate limit', 'esperar', 'login'],
    relatedCode: 'RATE_LIMITED',
  },
  {
    id: 'faq-sesion-expirada',
    category: 'acceso',
    question: '¿Por qué se cerró mi sesión sola?',
    answer:
      'Por seguridad, tu sesión tiene una duración limitada (1 hora por defecto). Cuando vence el token, el sistema te lleva nuevamente a /login para que vuelvas a ingresar.',
    keywords: ['vencida', 'deslogueo', 'token', 'salio'],
    relatedCode: 'AUTH_TOKEN_EXPIRED',
  },
  {
    id: 'faq-instalar-en-celular',
    category: 'acceso',
    question: '¿Cómo agrego BOX a la pantalla de inicio de mi celular (iPhone o Android)?',
    answer:
      'En iPhone: abrí BOX en Safari (salí del navegador interno de WhatsApp), tocá Compartir (cuadrado con flecha hacia arriba), elegí «Agregar a inicio» y confirmá con «Agregar». En Android: abrí BOX en Google Chrome, tocá el menú de tres puntos (⋮) arriba a la derecha, elegí «Instalar aplicación» o «Agregar a la pantalla principal» y confirmá.',
    keywords: [
      'iphone',
      'ios',
      'safari',
      'android',
      'chrome',
      'instalar',
      'app',
      'escritorio',
      'pantalla de inicio',
      'acceso directo',
      'celular',
      'telefono',
    ],
  },

  // Membresías y pagos
  {
    id: 'faq-sin-membresia-activa',
    category: 'membresias',
    question: '¿Por qué no puedo reservar una clase si ya tengo cuenta?',
    answer:
      'Para reservar turnos necesitás tener una membresía Activa y vigente. Podés revisar el estado de tu cuota en Membresías y pagos (/memberships) o solicitar un plan nuevo desde Inicio (/inicio).',
    keywords: ['cuota', 'reservar', 'bloqueado', 'vigente'],
    relatedCode: 'MEMBERSHIP_REQUIRED',
  },
  {
    id: 'faq-solicitar-plan',
    category: 'membresias',
    question: '¿Cómo solicito un plan nuevo o una renovación?',
    answer:
      'Entrá a Inicio (/inicio), elegí cualquiera de los planes activos (incluidos los que tienen promoción vigente) y confirmá en el modal «Solicitar plan». La solicitud quedará en estado Pendiente hasta que abones y el administrador confirme el pago.',
    keywords: ['pendiente', 'renovar', 'promocion', 'descuento'],
  },
  {
    id: 'faq-hora-vencimiento',
    category: 'membresias',
    question: '¿Hasta qué hora del día de vencimiento puedo entrenar?',
    answer:
      'Las vigencias son inclusivas y se calculan según la fecha oficial de Paraguay (America/Asuncion). Si tu membresía vence hoy, sigue activa durante todo el día de hoy y expira al pasar la medianoche.',
    keywords: ['fecha', 'medianoche', 'asuncion', 'paraguay', 'vigencia'],
  },
  {
    id: 'faq-pago-online',
    category: 'membresias',
    question: '¿Los pagos se realizan con tarjeta dentro de la web?',
    answer:
      'No. El portal no procesa cobros con pasarela online: abonás directamente en el box o por transferencia bancaria, y el administrador registra tu pago indicando el método (Efectivo, Transferencia o Tarjeta de crédito).',
    keywords: ['transferencia', 'efectivo', 'tarjeta', 'cobro', 'pasarela'],
  },
  {
    id: 'faq-recordatorios-email',
    category: 'membresias',
    question: '¿Cuándo llegan los correos de recordatorio de vencimiento?',
    answer:
      'Los atletas con cuota activa reciben avisos automáticos por correo 5 días antes, 2 días antes y el mismo día del vencimiento. Cada mensaje incluye el detalle del plan, los datos bancarios y alias para transferir, y un acceso directo al WhatsApp del box.',
    keywords: ['correo', 'mail', 'notificacion', 'alias', 'banco', 'aviso'],
  },

  // Clases y reservas
  {
    id: 'faq-confirmada-vs-espera',
    category: 'reservas',
    question: '¿Cuál es la diferencia entre «Confirmada» y «Lista de espera»?',
    answer:
      'Cuando el turno tiene lugares libres, tu reserva queda Confirmada de inmediato. Si el aforo máximo ya se completó, el sistema te anota automáticamente en Lista de espera con un número de posición (#1, #2, etc.) por orden de llegada.',
    keywords: ['waitlist', 'cupo', 'aforo', 'posicion', 'lleno'],
  },
  {
    id: 'faq-promocion-waitlist',
    category: 'reservas',
    question: '¿Cómo funciona la promoción desde la lista de espera?',
    answer:
      'Cada vez que un atleta con lugar confirmado cancela su reserva, el sistema promueve automáticamente a la primera persona en lista de espera que tenga cuenta y membresía activas. Si el primer candidato ya no es elegible, pasa automáticamente al siguiente.',
    keywords: ['subir', 'automatico', 'cupo liberado', 'siguiente'],
  },
  {
    id: 'faq-limite-cancelacion',
    category: 'reservas',
    question: '¿Hasta cuándo puedo cancelar una reserva?',
    answer:
      'Podés cancelar desde Mis reservas (/bookings) siempre que la clase no haya comenzado y esté abierta la ventana mínima de cancelación configurada por el box. Si la ventana ya cerró, contactá al administrador.',
    keywords: ['ventana', 'anular', 'tiempo', 'antes'],
    relatedCode: 'BOOKING_CANCELLATION_CLOSED',
  },
  {
    id: 'faq-reservar-de-nuevo',
    category: 'reservas',
    question: '¿Puedo reservar dos veces en la misma clase o volver a reservar si cancelé?',
    answer:
      'Solo podés mantener una reserva activa por turno. Sin embargo, si cancelaste tu reserva y todavía falta para que empiece la clase, podés volver a reservar sin inconvenientes.',
    keywords: ['duplicada', 'repetir', 'volver'],
    relatedCode: 'BOOKING_ALREADY_EXISTS',
  },
  {
    id: 'faq-turno-cancelado',
    category: 'reservas',
    question: '¿Qué pasa si el box cancela un turno en el que yo tenía reserva?',
    answer:
      'Cuando un administrador cancela un turno futuro desde la agenda, todas las reservas confirmadas y en lista de espera asociadas a esa clase pasan automáticamente a estado Cancelada.',
    keywords: ['wod', 'clase cancelada', 'suspendida'],
  },

  // Administración
  {
    id: 'faq-alta-sin-password',
    category: 'admin',
    question: '¿Cómo doy de alta a un atleta nuevo sin crearle una contraseña?',
    answer:
      'Desde Administración → Usuarios → + Nuevo, completá nombre, email, teléfono obligatorio y rol. Al guardar se crea la cuenta sin contraseña y aparece el botón de WhatsApp con el mensaje y enlace de activación listos para enviar.',
    keywords: ['invitar', 'nuevo usuario', 'whatsapp', 'onboarding'],
  },
  {
    id: 'faq-eliminar-plan',
    category: 'admin',
    question: '¿Por qué no puedo eliminar un plan que ya no ofrecemos?',
    answer:
      'Un plan solo puede eliminarse si nunca tuvo membresías asociadas, para preservar el historial de pagos. Si ya fue usado, desactivalo: dejará de ofrecerse a los atletas y en nuevos cobros sin borrar registros históricos.',
    keywords: ['borrar plan', 'desactivar', 'en uso'],
    relatedCode: 'PLAN_IN_USE',
  },
  {
    id: 'faq-promocion-campos',
    category: 'admin',
    question: '¿Qué necesito completar para cargar una promoción en un plan?',
    answer:
      'Debés completar los tres campos de promoción juntos: nombre de la promoción, porcentaje de descuento y fecha límite de vigencia. Una vez pasada esa fecha, el plan vuelve automáticamente a cobrar el precio base.',
    keywords: ['descuento', 'oferta', 'promo', 'fecha'],
    relatedCode: 'PLAN_INVALID_PROMOTION',
  },
  {
    id: 'faq-baja-logica-usuario',
    category: 'admin',
    question: '¿Qué diferencia hay entre dar de baja un usuario y eliminarlo?',
    answer:
      'En BOX la baja es lógica (el usuario queda inactivo): pierde el acceso al portal de inmediato, pero se conservan sus historiales de membresías y reservas. Además, el sistema nunca permite desactivar ni quitarle el rol al último administrador activo.',
    keywords: ['inactivo', 'desactivar', 'ultimo admin', 'historial'],
    relatedCode: 'USER_LAST_ADMIN',
  },
  {
    id: 'faq-congelar-membresia',
    category: 'admin',
    question: '¿Cuándo conviene congelar una membresía?',
    answer:
      'Conviene pasar una membresía Activa a Congelada cuando un atleta pausa temporalmente (por lesión o viaje). Mientras está congelada no puede reservar clases, y podés reactivarla cuando vuelva si todavía está dentro de su vigencia.',
    keywords: ['frozen', 'pausar', 'reactivar', 'estado'],
  },
]

/** Normaliza texto eliminando diacríticos y pasando a minúsculas para búsqueda flexible. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function normalizeHelpTab(value: string | null | undefined): HelpTabId {
  if (
    value === 'acceso' ||
    value === 'atletas' ||
    value === 'admin' ||
    value === 'coach' ||
    value === 'faq'
  ) {
    return value
  }
  return 'acceso'
}

export function normalizeFaqCategory(value: string | null | undefined): FaqFilterCategory {
  if (
    value === 'todas' ||
    value === 'acceso' ||
    value === 'membresias' ||
    value === 'reservas' ||
    value === 'admin'
  ) {
    return value
  }
  return 'todas'
}

export function filterFaqs(
  items: readonly FaqItem[],
  options: { category?: FaqFilterCategory; query?: string } = {},
): FaqItem[] {
  const category = options.category ?? 'todas'
  const query = normalizeSearchText(options.query ?? '')

  return items.filter((item) => {
    if (category !== 'todas' && item.category !== category) {
      return false
    }
    if (!query) {
      return true
    }

    const haystack = normalizeSearchText(
      [item.question, item.answer, item.relatedCode ?? '', ...(item.keywords ?? [])].join(' '),
    )
    return haystack.includes(query)
  })
}
