import type { IconName } from './ui/icon';

export type Lang = 'es' | 'en';
type L<T = string> = Record<Lang, T>;

export const PROFILE = {
  name: 'Carlos Arenas',
  fullName: 'Carlos Yamil Arenas Garro',
  handle: 'carenas',
  role: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' } as L,
  focus: 'Backend · Frontend · Bases de datos · Móvil',
  base: { es: 'Lima, Perú · Remoto', en: 'Lima, Peru · Remote' } as L,
  status: { es: 'Programador I en Hiper S.A. y abierto a nuevas oportunidades.', en: 'Developer I at Hiper S.A. and open to new opportunities.' } as L,
  bio: {
    es: [
      'No me bastaba con jugar: quería cambiar los juegos para que fueran mejores. Intentándolo **descubrí la programación**. Hice cursos gratuitos en internet y seguí por mi cuenta, sobre todo con Java.',
      'Al terminar el colegio ya no tenía dudas. Entré a Computación e Informática en Cibertec y, a la vez, a estudiar inglés en WeTALK. Mucho de lo que veíamos en clase ya lo había practicado, así que busqué prácticas y **las conseguí en el segundo ciclo**.',
      'Desde entonces he pasado por empresas de rubros muy distintos y también he trabajado por mi cuenta. **No me quedo en una sola parte**: he levantado requerimientos, programado, desplegado y dado soporte cuando algo fallaba.',
      'También uso IA todos los días. Me ahorra tiempo, pero reviso lo que entrega: **quien responde por el código soy yo**.',
    ],
    en: [
      "Playing wasn't enough for me: I wanted to change the games to make them better. That's how **I discovered programming**. I took free online courses and kept going on my own, mostly with Java.",
      'By the time I finished high school I had no doubts. I enrolled in Computer Science & IT at Cibertec and started studying English at WeTALK. I had already practised much of what we covered in class, so I looked for an internship and **got one in my second term**.',
      "Since then I've worked at companies in very different industries, and on my own as well. **I don't stick to just one part**: I've gathered requirements, coded, deployed and provided support when something broke.",
      'I also use AI every day. It saves me time, but I review what it gives me: **I am the one who answers for the code**.',
    ],
  } as L<string[]>,
  email: 'arenasgarrocarlos@gmail.com',
  github: 'https://github.com/carlosarenas-dev',
  linkedin: '',
  cv: 'cv.pdf',
};

export const EXPERIENCE: {
  period: L;
  company: string;
  role: L;
  points: L<string[]>;
}[] = [
  {
    period: { es: 'Jun 2025 — hoy', en: 'Jun 2025 — now' },
    company: 'Hiper S.A',
    role: { es: 'Programador I, equipo Autonomía', en: 'Developer I, Autonomy team' },
    points: {
      es: [
        'Llevo de principio a fin los desarrollos que me asignan en un sistema transaccional: análisis, código, pruebas y despliegue, con Scrum.',
        'Rehíce un flujo de pagos en una app Android, con un menú nuevo, subcategorías y buscador. Ya está en producción.',
        'Cola de desarrollos con estimación de esfuerzo; todas las entregas a tiempo, con pases a certificación y producción.',
        'Etapa inicial en Mantenimiento: tickets críticos bajo SLA y microservicios Spring Boot + Angular.',
      ],
      en: [
        "I take the developments assigned to me on a transaction system from start to finish: analysis, code, testing and deployment, using Scrum.",
        'Reworked a payment flow in an Android app, with a new menu, subcategories and search. It is now in production.',
        'Effort-estimated development queue; every delivery on time, including certification and production releases.',
        'Started in the Maintenance team: critical tickets within SLA and Spring Boot + Angular microservices.',
      ],
    },
  },
  {
    period: { es: 'Feb 2025 — Jun 2025', en: 'Feb 2025 — Jun 2025' },
    company: 'Telco Contact',
    role: { es: 'Jefe de Sistemas', en: 'Head of IT' },
    points: {
      es: [
        'Único responsable de sistemas en 2 sedes, con un asistente a cargo.',
        'Evolución del CRM (PHP + SQL Server) que usaba toda la operación: reclutamiento, ventas, contratos y jefaturas.',
        'Por iniciativa propia, sistema de reportería e incentivos para asesores, reconocido con un aumento de sueldo.',
        'Ampliación del CRM a un sistema integral de sede: RRHH, cobranzas y operaciones.',
      ],
      en: [
        'Sole IT lead for 2 sites, supervising one assistant.',
        'Evolved the CRM (PHP + SQL Server) used by the whole operation: recruiting, sales, contracts and management.',
        'On my own initiative, built a reporting and incentives system for agents, rewarded with a raise.',
        'Grew the CRM into a full site management system: HR, collections and operations.',
      ],
    },
  },
  {
    period: { es: 'Oct 2024 — Ene 2025', en: 'Oct 2024 — Jan 2025' },
    company: 'Freelance',
    role: { es: 'Desarrollador Full Stack', en: 'Full Stack developer' },
    points: {
      es: [
        'Inventario y planificación para eventos de gran escala (Spring Boot + Angular), con mapa visual en Canvas y control de mermas.',
        'Sistema para restaurante: reservas de mesas, pedidos y reportes de ventas.',
      ],
      en: [
        'Inventory and planning for large-scale events (Spring Boot + Angular), with a Canvas visual map and loss tracking.',
        'Restaurant system: table bookings, orders and sales reports.',
      ],
    },
  },
  {
    period: { es: 'Nov 2023 — Sep 2024', en: 'Nov 2023 — Sep 2024' },
    company: 'BC Digital Services',
    role: { es: 'Practicante de desarrollo', en: 'Developer intern' },
    points: {
      es: [
        'Funcionalidades para una aplicación web en ASP.NET con patrón CQRS y SQL Server.',
        'Analista funcional: sesiones con el área de negocio para levantar requerimientos.',
        'Diseño de interfaces UI/UX en Figma.',
      ],
      en: [
        'Features for a web app in ASP.NET with CQRS and SQL Server.',
        'Functional analyst: sessions with the business side to gather requirements.',
        'UI/UX design in Figma.',
      ],
    },
  },
];

export const PROJECTS: {
  id: string;
  name: string;
  stack: string[];
  summary: L;
  details: L<string[]>;
  url?: string;
  /** sitio publicado (demo en vivo) */
  demo?: string;
  /** usuario y contraseña de la demo */
  demoLogin?: string;
  /** captura real (en public/); si no hay, se dibuja una portada con canvas */
  shot?: string;
  /** qué es, en pocas palabras (tarjetas) */
  kind: L;
}[] = [
  {
    id: 'aurora',
    demo: 'https://carlosarenas.dev/proyectos/aurora/',
    demoLogin: 'admin / admin',
    name: 'Clínica Aurora',
    kind: { es: 'Gestión para clínica dental', en: 'Dental clinic management' },
    stack: ['Angular', 'NestJS', 'PostgreSQL', 'Docker'],
    shot: 'projects/aurora.webp',
    summary: {
      es: 'Sistema completo para una clínica dental: web pública, agenda, historias clínicas, caja con comprobantes electrónicos y WhatsApp, todo en un mismo panel. Es un proyecto propio, con un negocio y pacientes ficticios.',
      en: 'Complete system for a dental clinic: public website, schedule, medical records, billing with electronic receipts and WhatsApp, all in one panel. It is a personal project, with a fictional business and patients.',
    },
    details: {
      es: [
        'Agenda por odontólogo en vista de día, semana y mes. Solo ofrece horas libres y evita que dos personas reserven el mismo horario a la vez.',
        'Ficha del paciente con historia clínica, odontograma y carpeta de archivos para radiografías y documentos.',
        'Boletas, facturas y notas de crédito electrónicas firmadas y enviadas directamente a SUNAT, sin intermediarios. Probado en su entorno de pruebas (beta).',
        'Bandeja de WhatsApp con asistente automático, confirmaciones y recordatorios de citas, sobre la API oficial de Meta. Incluye un modo de prueba.',
        'Permisos configurables para administración, odontología, recepción y asistencia.',
        '36 pruebas automatizadas, unitarias y de punta a punta, con integración continua en GitHub Actions.',
      ],
      en: [
        'Schedule per dentist with day, week and month views. It only offers free slots and prevents two people from booking the same time at once.',
        'Patient record with medical history, dental chart and a file folder for X-rays and documents.',
        'Electronic receipts, invoices and credit notes, signed and sent directly to SUNAT (the Peruvian tax authority) with no intermediaries. Tested in its beta environment.',
        'WhatsApp inbox with an automatic assistant, appointment confirmations and reminders, built on the official Meta API. Includes a test mode.',
        'Configurable permissions for administrators, dentists, front desk and assistants.',
        '36 automated tests, unit and end-to-end, with continuous integration on GitHub Actions.',
      ],
    },
    url: 'https://github.com/carlosarenas-dev/clinica-aurora',
  },
  {
    id: 'stocktrace',
    demo: 'https://carlosarenas.dev/proyectos/stocktrace/',
    demoLogin: 'admin / admin',
    name: 'StockTrace',
    kind: { es: 'Inventario y trazabilidad', en: 'Inventory and traceability' },
    stack: ['Spring Boot', 'Angular', 'PostgreSQL', 'Docker'],
    shot: 'projects/stocktrace.webp',
    summary: {
      es: 'Sistema web de control de inventario y trazabilidad con tablero de indicadores para una pyme comercial. Proyecto académico de Cibertec (EFSRT) en equipo de tres, que coordiné.',
      en: 'Web system for inventory control and traceability with a KPI dashboard for a small retail business. Academic project at Cibertec (EFSRT), built by a team of three that I coordinated.',
    },
    details: {
      es: [
        'Kardex valorizado por costo promedio, transferencias entre almacenes con bloqueos en base de datos para evitar inconsistencias y auditoría de cada movimiento.',
        'Tablero de indicadores: valor del inventario, exactitud por conteos cíclicos (IRA), rotación, alertas de stock y clasificación ABC.',
        'Pronóstico de demanda por suavizado exponencial con stock de seguridad, y módulo de calidad de datos.',
        'Seguridad con JWT y roles, reportes en PDF y Excel, 24 pruebas automatizadas y prueba de carga con 50 usuarios (p95 de 59 ms, sin errores).',
        'Despliegue con Docker Compose, integración continua y respaldos; gestionado con Scrum.',
      ],
      en: [
        'Weighted-average-cost stock ledger, transfers between warehouses with database locking to prevent inconsistencies, and an audit trail for every movement.',
        'KPI dashboard: inventory value, cycle-count accuracy (IRA), turnover, stock alerts and ABC classification.',
        'Demand forecasting with exponential smoothing and safety stock, plus a data-quality module.',
        'JWT security with roles, PDF and Excel reports, 24 automated tests and a 50-user load test (p95 of 59 ms, no errors).',
        'Deployed with Docker Compose, continuous integration and backups; managed with Scrum.',
      ],
    },
  },
  {
    id: 'lafesta',
    name: 'La Festa Perú',
    kind: { es: 'Web con escenario 3D', en: 'Website on a 3D stage' },
    stack: ['Three.js', 'GLSL', 'GSAP', 'JavaScript'],
    shot: 'projects/lafesta.webp',
    summary: {
      es: 'Sitio web para una productora de eventos de Lima. Toda la página está sobre un escenario 3D en tiempo real que la cámara recorre al hacer scroll: luces, sonido, pantalla LED y toldo cambian según cada servicio.',
      en: 'Website for an event production company in Lima. The whole page sits on a real-time 3D stage that the camera travels through as you scroll: lights, sound, LED screen and tent change for each service.',
    },
    details: {
      es: [
        'Escenario 100% hecho por código: cabezas móviles con haces volumétricos, pantalla LED con shader propio, truss, parlantes y toldo, con instanciado para dibujar todo en pocas llamadas.',
        'Cada servicio resalta en el escenario el equipo del que habla, y el portafolio de eventos se proyecta en la pantalla LED con una transición por bloques.',
        'Post-proceso propio: bloom dual Kawase, MSAA + FXAA y un final de cuadro reescrito que ahorra 3–4 ms por cuadro sin cambiar la imagen; calidad adaptativa según los fps reales.',
        'Cotizador por WhatsApp de una pregunta a la vez con calendario propio, y versión móvil donde cada sección cabe en una pantalla.',
      ],
      en: [
        'Stage built entirely in code: moving heads with volumetric beams, an LED wall with a custom shader, truss, speakers and tent, using instancing to draw everything in a few calls.',
        'Each service highlights its own equipment on stage, and the event portfolio is projected on the LED wall with a block-by-block transition.',
        'Custom post-processing: dual Kawase bloom, MSAA + FXAA and a rewritten end of frame that saves 3–4 ms per frame with an identical image; adaptive quality based on real frame times.',
        'One-question-at-a-time WhatsApp quote builder with a custom calendar, and a mobile version where every section fits one screen.',
      ],
    },
  },
  {
    id: 'custodio',
    demo: 'https://carlosarenas.dev/proyectos/custodio/',
    demoLogin: 'admin / admin',
    name: 'Custodio',
    kind: { es: 'App Android, web y servidor', en: 'Android app, web and server' },
    stack: ['Kotlin', 'Jetpack Compose', 'Python', 'WebAuthn'],
    shot: 'projects/custodio.webp',
    summary: {
      es: 'Sistema de gestión de ahorro entre dos personas: una custodia el dinero de la otra y ambas consultan la misma información en tiempo real. Incluye app Android para el custodio, web móvil con Face ID para el titular y servidor propio.',
      en: 'Savings management system for two people: one holds the other’s money and both see the same information in real time. It includes an Android app for the custodian, a mobile web app with Face ID for the account holder and a self-hosted server.',
    },
    details: {
      es: [
        'Los pedidos llegan como notificación y se responden sin abrir la app: «Ya envié», «Otro monto» (escrito en la propia notificación) o «Rechazar»; al tocarla se abre la app del banco que elija cada usuario.',
        'Avisos en vivo sin Firebase: un servicio en primer plano conectado por Server-Sent Events, con reconexión y sin perder ni repetir avisos.',
        'Web protegida con passkeys (WebAuthn): verificación de firmas ES256 y CBOR implementada en el servidor, con activación por enlace de un solo uso.',
        'Gráficos propios sobre Canvas, sin bibliotecas externas (evolución del ahorro, flujo por día, gasto por categoría), reportes semanales y mensuales, y resúmenes automáticos en Discord.',
        'Servidor en Python sin frameworks (SQLite, systemd, respaldos diarios) con instalador de un solo comando.',
      ],
      en: [
        'Requests arrive as notifications and can be answered without opening the app: confirm the transfer, enter a different amount in the notification itself, or reject; tapping opens whichever banking app the user picked.',
        'Live alerts without Firebase: a foreground service connected through Server-Sent Events, reconnecting without losing or repeating alerts.',
        'Web app protected with passkeys (WebAuthn): ES256 signature and CBOR verification implemented on the server, enrolled through a one-time link.',
        'Custom Canvas charts with no external libraries (savings over time, daily flow, spending by category), weekly and monthly reports, and automatic Discord summaries.',
        'Framework-free Python server (SQLite, systemd, daily backups) with a one-command installer.',
      ],
    },
  },
  {
    id: 'devcomponents',
    name: 'DevComponents',
    kind: { es: 'Biblioteca de componentes UI', en: 'UI component library' },
    stack: ['Angular', 'TypeScript'],
    summary: {
      es: 'Biblioteca de componentes de interfaz reutilizables para proyectos Angular.',
      en: 'Library of reusable interface components for Angular projects.',
    },
    details: {
      es: ['Tabla avanzada con exportación a Excel, orden, filtros y paginación.', 'Evita reescribir la misma tabla en cada proyecto y mantiene un comportamiento uniforme.'],
      en: ['Advanced table with Excel export, sorting, filters and pagination.', 'Avoids rewriting the same table in every project and keeps its behaviour consistent.'],
    },
  },
  {
    id: 'mediaflip',
    name: 'MediaFlip',
    kind: { es: 'App de escritorio para un cliente', en: 'Desktop app for a client' },
    stack: ['C#', 'WinForms', 'FFmpeg'],
    shot: 'projects/mediaflip.webp',
    summary: {
      es: 'Aplicación de escritorio para Windows desarrollada por encargo de un cliente: convierte animaciones Flash a GIF, WebP o APNG sin pérdida y videos a MP4 sin alterar sus colores.',
      en: 'Windows desktop application commissioned by a client: it converts Flash animations to lossless GIF, WebP or APNG and videos to MP4 without altering their colours.',
    },
    details: {
      es: [
        'Desarrollo a medida, con mejoras en cada versión a partir de las pruebas reales del cliente.',
        'Codificador GIF propio sin pérdida: colores exactos y tramado solo donde hace falta, sin bandas ni parpadeo.',
        'Conversión de video que conserva los colores originales y se reproduce bien en navegador, con modo de peso exacto.',
        'Portable: un solo .exe con interfaz por pestañas y también línea de comandos.',
      ],
      en: [
        'Custom development, with every version refined through the client’s real-world tests.',
        'Custom lossless GIF encoder: exact colours and dithering only where needed, with no banding or flicker.',
        'Video conversion that keeps the original colours and plays well in browsers, with an exact-size mode.',
        'Portable: a single .exe with a tabbed UI and a command line.',
      ],
    },
    url: 'https://github.com/carlosarenas-dev/mediaflip',
  },
  {
    id: 'helpcore',
    name: 'HelpCore',
    kind: { es: 'Tickets sobre microservicios', en: 'Ticketing on microservices' },
    stack: ['Spring Boot', 'Microservicios', 'Redis'],
    summary: {
      es: 'Gestión de tickets para un instituto sobre 6 microservicios.',
      en: 'Ticketing system for an institute built on 6 microservices.',
    },
    details: {
      es: [
        'API Gateway, Auth, Config Server, Service Registry, Tickets y Notificaciones (Redis).',
        'Diseño orientado a escalabilidad y desacoplamiento entre servicios.',
      ],
      en: [
        'API Gateway, Auth, Config Server, Service Registry, Tickets and Notifications (Redis).',
        'Designed for scalability and loose coupling between services.',
      ],
    },
  },
];

export type Level = 'advanced' | 'intermediate' | 'basic';
export type Area = 'backend' | 'frontend' | 'data' | 'mobile' | 'quality' | 'tools';

export const LEVELS: { id: Level; score: number; name: L; desc: L }[] = [
  { id: 'advanced', score: 3, name: { es: 'Avanzado', en: 'Advanced' }, desc: { es: 'Uso diario en producción.', en: 'Daily use in production.' } },
  { id: 'intermediate', score: 2, name: { es: 'Intermedio', en: 'Intermediate' }, desc: { es: 'Experiencia real en proyectos y equipos.', en: 'Hands-on experience in real projects and teams.' } },
  { id: 'basic', score: 1, name: { es: 'Básico', en: 'Basic' }, desc: { es: 'Aplicado en tareas concretas; en crecimiento.', en: 'Applied to specific tasks; still growing.' } },
];

export const AREAS: Record<Area, L> = {
  backend: { es: 'Backend', en: 'Backend' },
  frontend: { es: 'Frontend', en: 'Frontend' },
  data: { es: 'Datos', en: 'Data' },
  mobile: { es: 'Móvil', en: 'Mobile' },
  quality: { es: 'Calidad', en: 'Quality' },
  tools: { es: 'Herramientas', en: 'Tooling' },
};

/** icon: archivo en public/icons (devicon); glyph: símbolo cuando no hay logo. */
export const SKILLS: { name: string; area: Area; level: Level; note?: L; icon?: string; glyph?: string }[] = [
  { name: 'Java', area: 'backend', level: 'advanced', note: { es: 'Sistemas de inventario y gestión de tickets', en: 'Inventory and ticketing systems' }, icon: 'java' },
  { name: 'Spring Boot', area: 'backend', level: 'advanced', note: { es: 'APIs y microservicios', en: 'APIs and microservices' }, icon: 'spring' },
  { name: 'Angular', area: 'frontend', level: 'advanced', note: { es: 'Tableros, paneles y componentes reutilizables', en: 'Dashboards, panels and reusable components' }, icon: 'angular' },
  { name: 'SQL Server', area: 'data', level: 'advanced', note: { es: 'Sistemas de gestión y reportes', en: 'Management systems and reports' }, icon: 'sqlserver' },
  { name: 'TypeScript', area: 'frontend', level: 'advanced', note: { es: 'Aplicaciones web y bibliotecas de componentes', en: 'Web apps and component libraries' }, icon: 'typescript' },
  { name: 'Node.js / NestJS', area: 'backend', level: 'intermediate', glyph: '⬡' },
  { name: 'PostgreSQL', area: 'data', level: 'intermediate', glyph: '◫' },
  { name: 'Microservicios', area: 'backend', level: 'intermediate', glyph: '{ }' },
  { name: 'C# / ASP.NET', area: 'backend', level: 'intermediate', icon: 'csharp' },
  { name: 'PHP', area: 'backend', level: 'intermediate', icon: 'php' },
  { name: 'JavaScript', area: 'frontend', level: 'intermediate', icon: 'javascript' },
  { name: 'HTML / CSS', area: 'frontend', level: 'intermediate', icon: 'html5' },
  { name: 'Canvas API', area: 'frontend', level: 'intermediate', glyph: '◩' },
  { name: 'Android', area: 'mobile', level: 'intermediate', icon: 'android' },
  { name: 'SonarQube', area: 'quality', level: 'intermediate', icon: 'sonarqube' },
  { name: 'OWASP', area: 'quality', level: 'intermediate', glyph: '⛨' },
  { name: 'Git / Bitbucket', area: 'tools', level: 'intermediate', icon: 'git' },
  { name: 'Jira / Confluence', area: 'tools', level: 'intermediate', icon: 'jira' },
  { name: 'Redis', area: 'data', level: 'basic', icon: 'redis' },
  { name: 'Apache Ant', area: 'tools', level: 'basic', icon: 'apache' },
  { name: 'Windows Server', area: 'tools', level: 'basic', icon: 'windows' },
  { name: 'Figma', area: 'tools', level: 'basic', icon: 'figma' },
  { name: 'Postman', area: 'tools', level: 'intermediate', icon: 'postman' },
  { name: 'Docker', area: 'tools', level: 'basic', icon: 'docker' },
  { name: 'Scrum', area: 'tools', level: 'intermediate', glyph: '↻' },
  { name: 'Lua / Jasonelle', area: 'mobile', level: 'basic', icon: 'lua' },
  { name: 'Linux', area: 'tools', level: 'intermediate', icon: 'linux' },
  { name: 'Claude', area: 'tools', level: 'advanced', note: { es: 'Webs, apps y sistemas a medida', en: 'Custom websites, apps and systems' }, glyph: '✳' },
];

export const SOFT_SKILLS: { icon: IconName; name: L; desc: L }[] = [
  {
    icon: 'globe',
    name: { es: 'Adaptabilidad', en: 'Adaptability' },
    desc: { es: "He sido desarrollador, analista funcional y jefe de sistemas. Cambiar de rol no me complica.", en: "I've been a developer, a functional analyst and a head of IT. Switching roles doesn't throw me off." },
  },
  {
    icon: 'case',
    name: { es: 'Autonomía y responsabilidad', en: 'Ownership' },
    desc: { es: "Estimo mis desarrollos, los programo y los acompaño hasta producción.", en: "I estimate my developments, code them and see them through to production." },
  },
  {
    icon: 'mail',
    name: { es: 'Comunicación', en: 'Communication' },
    desc: { es: "Hablo directamente con quien va a usar el sistema. Prefiero preguntar de más que entregar algo que no necesitaba.", en: "I talk directly to the people who will use the system. I'd rather ask one question too many than deliver something they didn't need." },
  },
  {
    icon: 'star',
    name: { es: 'Proactividad', en: 'Initiative' },
    desc: { es: "En un call center hice un sistema para que los asesores vieran su puntaje y sus bonos. Nadie me lo había pedido.", en: "At a call center I built a system so agents could check their scores and bonuses. Nobody had asked me to." },
  },
  {
    icon: 'tools',
    name: { es: 'Resolución de problemas', en: 'Problem solving' },
    desc: { es: "He resuelto incidencias críticas en producción. Busco la causa antes de tocar el código.", en: "I've solved critical incidents in production. I look for the cause before touching the code." },
  },
  {
    icon: 'user',
    name: { es: 'Trabajo en equipo y liderazgo', en: 'Teamwork & leadership' },
    desc: { es: "Coordiné un equipo de tres para crear StockTrace y tuve un asistente a cargo como jefe de sistemas.", en: "I coordinated a team of three to build StockTrace and supervised an assistant as head of IT." },
  },
];

/** Hitos de «Sobre mí» (sustituye a las cifras). */
export const PATH: { year: string; icon: IconName; title: L; place?: string }[] = [
  { year: '2022', icon: 'code', title: { es: 'Primeras líneas de código, con cursos gratuitos', en: 'First lines of code, with free courses' } },
  { year: '2023', icon: 'book', title: { es: 'Computación e Informática + inglés', en: 'Computer Science & IT + English' }, place: 'Cibertec, WeTALK' },
  { year: '2023', icon: 'case', title: { es: 'Primeras prácticas, en el 2.º ciclo', en: 'First internship, in my 2nd term' }, place: 'BC Digital Services' },
  { year: '2025', icon: 'star', title: { es: 'Técnico titulado, tercio superior', en: 'Graduated technician, top third' }, place: 'Cibertec' },
  { year: '2027', icon: 'book', title: { es: 'Bachiller en Ingeniería de Sistemas (en curso)', en: 'Bachelor in Systems Engineering (in progress)' }, place: 'Cibertec' },
];


/** Lo que ofrezco a un negocio. `see` es el proyecto que lo demuestra. */
export const SERVICES: { icon: IconName; name: L; desc: L; see?: string }[] = [
  {
    icon: 'globe',
    name: { es: 'Páginas web', en: 'Websites' },
    desc: { es: 'Para presentar tu negocio y recibir consultas. Rápidas, claras y pensadas para el celular.', en: 'To present your business and receive enquiries. Fast, clear and designed for phones.' },
    see: 'lafesta',
  },
  {
    icon: 'building',
    name: { es: 'Sistemas a medida', en: 'Custom systems' },
    desc: { es: 'Citas, inventario, ventas o reportes en un solo lugar, según cómo trabaja tu equipo.', en: 'Appointments, inventory, sales or reports in one place, built around how your team works.' },
    see: 'aurora',
  },
  {
    icon: 'link',
    name: { es: 'Integraciones', en: 'Integrations' },
    desc: { es: 'Conecto tu sistema con WhatsApp, facturación electrónica u otros servicios.', en: 'I connect your system to WhatsApp, electronic invoicing or other services.' },
    see: 'aurora',
  },
  {
    icon: 'tools',
    name: { es: 'Mejoras y arreglos', en: 'Fixes and improvements' },
    desc: { es: 'Corrijo errores y agrego funciones a sistemas que ya usas, sin empezar de cero.', en: 'I fix bugs and add features to systems you already use, without starting over.' },
  },
];
export const STEPS: L[] = [
  { es: 'Me cuentas qué necesitas y qué te está dando problemas.', en: 'You tell me what you need and what is giving you trouble.' },
  { es: 'Te envío una propuesta escrita con alcance, precio y fecha.', en: 'I send you a written proposal with scope, price and date.' },
  { es: 'Ves avances mientras lo construyo y opinas a tiempo.', en: 'You see progress as I build it, so you can give feedback in time.' },
  { es: 'Lo entrego funcionando y te enseño a usarlo.', en: 'I deliver it working and show you how to use it.' },
];

export const STATEMENT: L = {
  es: 'Todo empezó por querer cambiar un videojuego.',
  en: 'It all started with wanting to change a video game.',
};

/** Portada: saludo, rol, presentación y lo que hago ahora. */
export const HERO = {
  title: { es: 'Hola, soy Carlos', en: "Hi, I'm Carlos" } as L,
  role: { es: 'Desarrollador full stack en Lima, Perú', en: 'Full stack developer in Lima, Peru' } as L,
  /** [antes, lo destacado, después] */
  lede: {
    es: [
      'Empecé queriendo modificar videojuegos y hoy hago sistemas, webs y apps que otras personas usan en su trabajo. ',
      'Me gusta hablar con quien tiene el problema, entenderlo y quedarme hasta que funcione',
      '. Y si algo no lo sé, lo aprendo.',
    ],
    en: [
      'I started out wanting to mod video games, and today I build systems, websites and apps that other people use at work. ',
      'I like talking to whoever has the problem, understanding it and staying until it works',
      ". And if I don't know something, I learn it.",
    ],
  } as L<string[]>,
};

/** La caja «perfil»: lo que un reclutador quiere saber de un vistazo. Los dos primeros datos van en grande. */
export const KEY_FACTS: { label: L; value: L; sub?: L }[] = [
  { label: { es: 'Último puesto', en: 'Latest role' }, value: { es: 'Programador I', en: 'Developer I' }, sub: { es: 'Hiper S.A.', en: 'Hiper S.A.' } },
  { label: { es: 'Modalidad', en: 'Work mode' }, value: { es: 'Remoto', en: 'Remote' } },
];
export const NOW: { icon: IconName; label: L; value?: L; chips?: string[] }[] = [
  { icon: 'clock', label: { es: 'Experiencia', en: 'Experience' }, value: { es: 'Más de 3 años', en: 'More than 3 years' } },
  { icon: 'keys', label: { es: 'Uso a diario', en: 'Daily stack' }, chips: ['Java', 'Spring Boot', 'Angular', 'SQL Server', 'Android', 'Claude'] },
  { icon: 'book', label: { es: 'Estudios', en: 'Studies' }, value: { es: 'Ingeniería de Sistemas en Cibertec (2027)', en: 'Systems Engineering at Cibertec (2027)' } },
  { icon: 'globe', label: { es: 'Idiomas', en: 'Languages' }, value: { es: 'Español nativo, inglés intermedio', en: 'Native Spanish, intermediate English' } },
];

export const UI = {
  es: {
    tabs: { hello: 'hola.txt', now: 'perfil.txt', work: 'proyectos/', about: 'sobre-mi.txt', exp: 'experiencia.txt', services: 'servicios.txt', skills: 'habilidades.txt', contact: 'contacto.txt' },
    toDark: 'Cambiar a modo oscuro',
    toLight: 'Cambiar a modo claro',
    menu: 'Menú',
    seeAll: 'ver todos',
    nav: { about: 'Sobre mí', exp: 'Experiencia', projects: 'Proyectos', services: 'Servicios', stack: 'Habilidades', contact: 'Contacto' },
    available: 'Abierto a nuevas oportunidades',
    write2: 'Escríbeme',
    cvMine: 'Descargar mi CV',
    hint: 'Arrastra las hojas para barajarlas o haz clic en una para verla.',
    folder: 'Proyectos',
    aboutKicker: 'Sobre mí',
    cv: 'Descargar CV',
    expKicker: 'Trayectoria',
    expTitle: 'Dónde he trabajado',
    projKicker: 'Trabajo seleccionado',
    projTitle: 'Proyectos',
    view: 'Ver',
    stackKicker: 'Lo que sé hacer',
    skillsTitle: 'Habilidades',
    hardTitle: 'Técnicas',
    softTitle: 'Cómo trabajo',
    all: 'Todas',
    contactKicker: 'Contacto',
    contactTitle: '¿Hablamos?',
    write: 'Escríbeme',
    copy: 'Copiar email',
    copied: '¡Copiado!',
    back: 'Volver',
    projectsBack: 'Todos los proyectos',
    stackLabel: 'Tecnologías',
    linkLabel: 'Enlace',
    repo: 'Repositorio',
    demo: 'Ver demo',
    demoLogin: 'Usuario y contraseña:',
    private: 'Privado',
    highlights: 'Lo más destacado',
    next: 'Siguiente proyecto',
    daily: 'Uso diario',
    alsoUsed: 'También he trabajado con',
    blog: {
      title: 'Blog',
      pageTitle: 'Blog · Carlos Arenas',
      intro: 'Lo que pasa en mi vida: trabajo, proyectos, aventuras, lo que aprendo y lo que vivo fuera de la pantalla.',
      min: 'min de lectura',
      all: 'Todo el blog',
      topics: { trabajo: 'Trabajo', vida: 'Vida', todo: 'Todo' },
      topicsLabel: 'Filtrar por tema',
      newer: 'Más reciente',
      older: 'Anterior',
      onlyEs: 'Esta publicación solo está en español.',
      soonTab: 'pronto.txt',
      soon: 'Todavía no hay publicaciones. La primera llega pronto.',
      timeline: 'linea-de-tiempo/',
      timelineTitle: 'Todas las publicaciones',
      recentTab: 'recientes.txt',
      recent: 'Publicaciones recientes',
      archiveTab: 'archivo/',
      archive: 'Archivo por año y mes',
      showing: 'Mostrando',
      clear: 'Ver todo',
      tocTab: 'En esta publicación',
      tocTitle: 'En esta publicación',
    },
    skip: 'Saltar al contenido',
    expTitle2: 'Experiencia',
    projTitle2: 'Proyectos',
    skillsTitle2: 'Habilidades',
    servicesTitle: '¿Qué puedo hacer por tu negocio?',
    stepsTitle: 'Cómo es trabajar conmigo',
    example: 'Ejemplo:',
    quote: 'Cuéntame tu proyecto',
    quoteSubject: 'Tengo un proyecto',
    more: 'Ver más',
    less: 'Ver menos',
    pathTitle: 'El camino',
    pet: 'Acariciar al perro',
    pageTitle: 'Carlos Arenas · Desarrollador Full Stack',
    pageDesc: 'Carlos Arenas, desarrollador full stack en Lima, Perú. Desarrollo sistemas, webs y apps de principio a fin, en equipo o a medida para cada negocio.',
    lost: { tab: '404.txt', title: 'Esta página no existe', text: 'El enlace está roto o la página cambió de sitio. Desde la portada puedes ver todo.', home: 'Ir a la portada' },
  },
  en: {
    tabs: { hello: 'hello.txt', now: 'profile.txt', work: 'projects/', about: 'about-me.txt', exp: 'experience.txt', services: 'services.txt', skills: 'skills.txt', contact: 'contact.txt' },
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
    menu: 'Menu',
    seeAll: 'see all',
    nav: { about: 'About', exp: 'Experience', projects: 'Projects', services: 'Services', stack: 'Skills', contact: 'Contact' },
    available: 'Open to new opportunities',
    write2: 'Write to me',
    cvMine: 'Download my CV',
    hint: 'Drag the sheets to shuffle them, or click one to open it.',
    folder: 'Projects',
    aboutKicker: 'About',
    cv: 'Download CV',
    expKicker: 'Career',
    expTitle: 'Where I have worked',
    projKicker: 'Selected work',
    projTitle: 'Projects',
    view: 'View',
    stackKicker: 'What I bring',
    skillsTitle: 'Skills',
    hardTitle: 'Technical',
    softTitle: 'How I work',
    all: 'All',
    contactKicker: 'Contact',
    contactTitle: "Let's talk",
    write: 'Write to me',
    copy: 'Copy email',
    copied: 'Copied!',
    back: 'Back',
    projectsBack: 'All projects',
    stackLabel: 'Technologies',
    linkLabel: 'Link',
    repo: 'Repository',
    demo: 'Open demo',
    demoLogin: 'User and password:',
    private: 'Private',
    highlights: 'Highlights',
    next: 'Next project',
    daily: 'Daily use',
    alsoUsed: 'I have also worked with',
    blog: {
      title: 'Blog',
      pageTitle: 'Blog · Carlos Arenas',
      intro: 'What happens in my life: work, projects, adventures, what I learn and what I live away from the screen.',
      min: 'min read',
      all: 'All posts',
      topics: { trabajo: 'Work', vida: 'Life', todo: 'All' },
      topicsLabel: 'Filter by topic',
      newer: 'Newer',
      older: 'Older',
      onlyEs: 'This post is only available in Spanish.',
      soonTab: 'soon.txt',
      soon: 'No posts yet. The first one is coming soon.',
      timeline: 'timeline/',
      timelineTitle: 'All posts',
      recentTab: 'recent.txt',
      recent: 'Recent posts',
      archiveTab: 'archive/',
      archive: 'Archive by year and month',
      showing: 'Showing',
      clear: 'Show all',
      tocTab: 'In this post',
      tocTitle: 'In this post',
    },
    skip: 'Skip to content',
    expTitle2: 'Experience',
    projTitle2: 'Projects',
    skillsTitle2: 'Skills',
    servicesTitle: 'What can I do for your business?',
    stepsTitle: 'What working with me is like',
    example: 'Example:',
    quote: 'Tell me about your project',
    quoteSubject: 'I have a project',
    more: 'Show more',
    less: 'Show less',
    pathTitle: 'The path',
    pet: 'Pet the dog',
    pageTitle: 'Carlos Arenas · Full Stack Developer',
    pageDesc: 'Carlos Arenas, full stack developer in Lima, Peru. I build systems, websites and apps end to end, as part of a team or tailored to each business.',
    lost: { tab: '404.txt', title: "This page doesn't exist", text: 'The link is broken or the page has moved. You can find everything from the home page.', home: 'Go to the home page' },
  },
};
