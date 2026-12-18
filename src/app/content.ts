export type Lang = 'es' | 'en';
type L<T = string> = Record<Lang, T>;

export const PROFILE = {
  name: 'Carlos Arenas',
  fullName: 'Carlos Yamil Arenas Garro',
  handle: 'carenas',
  role: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' } as L,
  focus: 'Backend · Frontend · Bases de datos · Móvil',
  base: { es: 'Lima, Perú · Remoto', en: 'Lima, Peru · Remote' } as L,
  status: { es: 'Programador I en Hiper S.A · abierto a nuevas oportunidades', en: 'Developer I at Hiper S.A · open to new opportunities' } as L,
  bio: {
    es: [
      'Me apasiona la tecnología y estar en constante movimiento: me gusta crear cosas, aprender algo nuevo cada día y entender cómo funciona todo por dentro.',
      'Estoy terminando Ingeniería de Sistemas en Cibertec y llevo casi 3 años trabajando como desarrollador, sobre todo en proyectos para banca en varios países.',
      'Me adapto a cualquier ambiente, equipo o tecnología, y los desafíos son justo lo que me motiva a seguir mejorando.',
    ],
    en: [
      'I am passionate about technology and about always being on the move: I love building things, learning something new every day and understanding how everything works under the hood.',
      'I am finishing my Systems Engineering degree at Cibertec and have been working as a developer for almost 3 years, mostly on banking projects across several countries.',
      'I adapt to any environment, team or technology, and challenges are exactly what keeps me motivated to keep improving.',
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
  clients: string;
  points: L<string[]>;
}[] = [
  {
    period: { es: 'Jun 2025 — hoy', en: 'Jun 2025 — now' },
    company: 'Hiper S.A',
    role: { es: 'Programador I · Equipo Autonomía', en: 'Developer I · Autonomy team' },
    clients: 'BAC (6 países) · Bancard',
    points: {
      es: [
        'Responsable único de los desarrollos de BAC en 6 países de Centroamérica, con trato directo con el cliente bajo Scrum.',
        'Mejora end-to-end del pago de servicios en el POS Android: menú rediseñado, subcategorías y buscador, desplegada en los 6 países.',
        'Nuevas funcionalidades en hipercenter, el motor que procesa las transacciones entre los POS y el banco (Java 8/11).',
        'Ajuste del flujo de Remesas entre POS y servidor para que el banco pueda editar los datos de clientes.',
        'Cola de desarrollos con estimación de esfuerzo; todas las entregas a tiempo, con pases a certificación y producción.',
        'Calidad con SonarQube y OWASP; consultas SQL Server para otros equipos; plantilla para más de 10 manuales en Confluence.',
        'Etapa inicial en Mantenimiento: tickets críticos bajo SLA y microservicios Spring Boot + Angular de BAC y Bancard.',
      ],
      en: [
        'Sole developer owning BAC deliverables across 6 Central American countries, working directly with the client in Scrum.',
        'End-to-end improvement of bill payments on the Android POS: redesigned menu, subcategories and search, rolled out in all 6 countries.',
        'New features in hipercenter, the engine that processes transactions between POS terminals and the bank (Java 8/11).',
        'Adjusted the Remittances flow between POS and server so the bank can edit customer data.',
        'Effort-estimated development queue; every delivery on time, including certification and production releases.',
        'Quality with SonarQube and OWASP; SQL Server queries for other bank teams; template for 10+ Confluence manuals.',
        'Started in the Maintenance team: critical tickets within SLA and Spring Boot + Angular microservices for BAC and Bancard.',
      ],
    },
  },
  {
    period: { es: 'Feb 2025 — Jun 2025', en: 'Feb 2025 — Jun 2025' },
    company: 'Telco Contact',
    role: { es: 'Jefe de Sistemas', en: 'Head of IT' },
    clients: 'Win · Claro',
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
    clients: 'La Festa · Restaurante Pinedo',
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
    clients: 'Banco de Chile',
    points: {
      es: [
        'Funcionalidades para una web bancaria en ASP.NET con patrón CQRS y SQL Server.',
        'Analista funcional: sesiones con el Business Partner del banco para levantar requerimientos.',
        'Diseño de interfaces UI/UX en Figma.',
      ],
      en: [
        'Features for a banking web app in ASP.NET with CQRS and SQL Server.',
        'Functional analyst: sessions with the bank\'s Business Partner to gather requirements.',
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
  /** captura real (en public/); si no hay, se dibuja una portada con canvas */
  shot?: string;
}[] = [
  {
    id: 'lafesta',
    name: 'La Festa Perú',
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
    name: 'Custodio',
    stack: ['Kotlin', 'Jetpack Compose', 'Python', 'WebAuthn'],
    shot: 'projects/custodio.webp',
    summary: {
      es: 'Sistema de ahorro acompañado: una persona de confianza guarda el dinero de otra y ambas ven lo mismo en tiempo real. App Android para quien guarda, web móvil con Face ID para el dueño y un servidor propio.',
      en: 'Accompanied savings system: a trusted person keeps someone else’s money and both see the same numbers in real time. Android app for the keeper, a Face ID–locked mobile web app for the owner and a self-hosted server.',
    },
    details: {
      es: [
        'Los pedidos llegan como notificación y se responden sin abrir la app: «Ya envié», otra cantidad escrita en la propia notificación o «No»; al tocarla se abre la app del banco que elija cada usuario.',
        'Avisos en vivo sin Firebase: un servicio en primer plano conectado por Server-Sent Events, con reconexión y sin perder ni repetir avisos.',
        'Web protegida con passkeys (WebAuthn): verificación de firmas ES256 y CBOR implementada en el servidor, con activación por enlace de un solo uso.',
        'Gráficos dibujados a mano (evolución del ahorro, flujo por día, gasto por categoría), reportes semanales y mensuales, y resúmenes automáticos en Discord.',
        'Servidor en Python sin frameworks (SQLite, systemd, respaldos diarios) con instalador de un solo comando.',
      ],
      en: [
        'Requests arrive as notifications and can be answered without opening the app: “Sent”, a different amount typed into the notification itself, or “No”; tapping opens whichever banking app the user picked.',
        'Live alerts without Firebase: a foreground service connected through Server-Sent Events, reconnecting without losing or repeating alerts.',
        'Web app protected with passkeys (WebAuthn): ES256 signature and CBOR verification implemented on the server, enrolled through a one-time link.',
        'Hand-drawn charts (savings over time, daily flow, spending by category), weekly and monthly reports, and automatic Discord summaries.',
        'Framework-free Python server (SQLite, systemd, daily backups) with a one-command installer.',
      ],
    },
  },
  {
    id: 'stocktrace',
    name: 'StockTrace',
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
    id: 'devcomponents',
    name: 'DevComponents',
    stack: ['Angular', 'TypeScript'],
    summary: {
      es: 'Biblioteca para guardar y reutilizar componentes UI entre proyectos.',
      en: 'Library to store and reuse UI components across projects.',
    },
    details: {
      es: ['Tabla avanzada con exportación a Excel, orden, filtros y paginación.', 'Pensada para productividad y reutilización de código.'],
      en: ['Advanced table with Excel export, sorting, filters and pagination.', 'Built for productivity and code reuse.'],
    },
  },
  {
    id: 'mediaflip',
    name: 'MediaFlip',
    stack: ['C#', 'WinForms', 'FFmpeg'],
    shot: 'projects/mediaflip.webp',
    summary: {
      es: 'App de escritorio para Windows hecha a pedido de un cliente que conocí por Discord: convierte animaciones Flash a GIF, WebP o APNG sin pérdida y videos a MP4 sin alterar sus colores.',
      en: 'Windows desktop app built for a client I met on Discord: it converts Flash animations to lossless GIF, WebP or APNG and videos to MP4 without altering their colours.',
    },
    details: {
      es: [
        'Hecha a medida para un cliente de Discord, mejorando cada versión a partir de sus pruebas reales.',
        'Codificador GIF propio sin pérdida: colores exactos y tramado solo donde hace falta, sin bandas ni parpadeo.',
        'Conversión de video que conserva los colores originales y se reproduce bien en navegador, con modo de peso exacto.',
        'Portable: un solo .exe con interfaz por pestañas y también línea de comandos.',
      ],
      en: [
        'Tailor-made for a client from Discord, iterating every version together based on their real-world tests.',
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
  { id: 'advanced', score: 3, name: { es: 'Avanzado', en: 'Advanced' }, desc: { es: 'Uso diario en producción, en sistemas bancarios.', en: 'Daily use in production banking systems.' } },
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
  { name: 'Java', area: 'backend', level: 'advanced', note: { es: 'Web Services sobre el motor transaccional', en: 'Web Services on the transaction engine' }, icon: 'java' },
  { name: 'Spring Boot', area: 'backend', level: 'advanced', note: { es: 'Microservicios para BAC y Bancard', en: 'Microservices for BAC and Bancard' }, icon: 'spring' },
  { name: 'Angular', area: 'frontend', level: 'advanced', note: { es: 'Frontends bancarios y DevComponents', en: 'Banking frontends and DevComponents' }, icon: 'angular' },
  { name: 'SQL Server', area: 'data', level: 'advanced', note: { es: 'Optimización de consultas en SQL Server 2022', en: 'Query tuning on SQL Server 2022' }, icon: 'sqlserver' },
  { name: 'TypeScript', area: 'frontend', level: 'advanced', icon: 'typescript' },
  { name: 'Microservicios', area: 'backend', level: 'intermediate', note: { es: 'Gateway, Config, Registry (HelpCore)', en: 'Gateway, Config, Registry (HelpCore)' }, glyph: '{ }' },
  { name: 'C# · ASP.NET', area: 'backend', level: 'intermediate', note: { es: 'Patrón CQRS para Banco de Chile', en: 'CQRS pattern for Banco de Chile' }, icon: 'csharp' },
  { name: 'PHP', area: 'backend', level: 'intermediate', note: { es: 'Evolución de un CRM en producción', en: 'Evolved a production CRM' }, icon: 'php' },
  { name: 'JavaScript', area: 'frontend', level: 'intermediate', icon: 'javascript' },
  { name: 'HTML · CSS', area: 'frontend', level: 'intermediate', icon: 'html5' },
  { name: 'Canvas API', area: 'frontend', level: 'intermediate', note: { es: 'Inventario visual por coordenadas', en: 'Coordinate-based visual inventory' }, glyph: '◩' },
  { name: 'Android', area: 'mobile', level: 'intermediate', note: { es: 'Mejora desplegada en 6 países', en: 'Feature rolled out in 6 countries' }, icon: 'android' },
  { name: 'SonarQube', area: 'quality', level: 'intermediate', icon: 'sonarqube' },
  { name: 'OWASP', area: 'quality', level: 'intermediate', note: { es: 'Dependency-Check en los pases a producción', en: 'Dependency-Check before production releases' }, glyph: '⛨' },
  { name: 'Git · Bitbucket', area: 'tools', level: 'intermediate', icon: 'git' },
  { name: 'Jira · Confluence', area: 'tools', level: 'intermediate', icon: 'jira' },
  { name: 'Redis', area: 'data', level: 'basic', note: { es: 'Servicio de notificaciones', en: 'Notification service' }, icon: 'redis' },
  { name: 'Apache Ant', area: 'tools', level: 'basic', icon: 'apache' },
  { name: 'Windows Server', area: 'tools', level: 'basic', note: { es: 'Despliegues', en: 'Deployments' }, icon: 'windows' },
  { name: 'Figma', area: 'tools', level: 'basic', note: { es: 'Diseño UI/UX', en: 'UI/UX design' }, icon: 'figma' },
  { name: 'Postman', area: 'tools', level: 'intermediate', icon: 'postman' },
  { name: 'Docker', area: 'tools', level: 'basic', icon: 'docker' },
  { name: 'Scrum', area: 'tools', level: 'intermediate', note: { es: 'Ceremonias con el cliente', en: 'Ceremonies with the client' }, glyph: '↻' },
  { name: 'Lua · Jasonelle', area: 'mobile', level: 'basic', note: { es: 'Pantallas del POS Android', en: 'Android POS screens' }, icon: 'lua' },
  { name: 'Linux', area: 'tools', level: 'intermediate', icon: 'linux' },
];

export const SOFT_SKILLS: { glyph: string; name: L; desc: L }[] = [
  {
    glyph: '⇄',
    name: { es: 'Adaptabilidad', en: 'Adaptability' },
    desc: { es: 'Aprendo rápido nuevas tecnologías y me adapto a distintos roles: desarrollo, soporte, análisis o liderazgo.', en: 'I learn new technologies fast and adapt to different roles: development, support, analysis or leadership.' },
  },
  {
    glyph: '✓',
    name: { es: 'Autonomía y responsabilidad', en: 'Ownership' },
    desc: { es: 'Cuando se me encarga algo, lo asumo de principio a fin y tomo decisiones con criterio y bien medidas.', en: 'When something is assigned to me I own it end to end, making sound, well-measured decisions.' },
  },
  {
    glyph: '“ ”',
    name: { es: 'Comunicación', en: 'Communication' },
    desc: { es: 'Priorizo una comunicación clara para aterrizar las ideas en puntos concretos y que todos sepan qué sigue.', en: 'I value clear communication to turn ideas into concrete points so everyone knows what comes next.' },
  },
  {
    glyph: '↗',
    name: { es: 'Proactividad', en: 'Initiative' },
    desc: { es: 'Si veo algo que se puede mejorar, no espero a que me lo pidan: propongo la solución y la llevo a cabo.', en: "If I see something that can be improved, I don't wait to be asked: I propose a fix and make it happen." },
  },
  {
    glyph: '⚙',
    name: { es: 'Resolución de problemas', en: 'Problem solving' },
    desc: { es: 'Analizo cada problema con calma, incluso bajo presión, hasta dar con la causa real y resolverlo de raíz.', en: 'I analyse every problem calmly, even under pressure, until I find the real cause and fix it at the root.' },
  },
  {
    glyph: '⁂',
    name: { es: 'Trabajo en equipo y liderazgo', en: 'Teamwork & leadership' },
    desc: { es: 'Me gusta compartir lo que sé, apoyar al equipo y coordinar a otros para llegar juntos al objetivo.', en: 'I like sharing what I know, supporting the team and coordinating others to reach the goal together.' },
  },
];

export const STATS: { value: string; label: L }[] = [
  { value: '1500+', label: { es: 'Commits enviados', en: 'Commits pushed' } },
  { value: '2', label: { es: 'Clientes', en: 'Clients' } },
  { value: '+8', label: { es: 'Aplicaciones creadas', en: 'Applications built' } },
  { value: '∞', label: { es: 'Caricias a mi perro', en: 'Belly rubs for my dog' } },
];

export const EDUCATION: { title: L; place: string; period?: string }[] = [
  { title: { es: 'Bachiller en Ingeniería de Sistemas (en curso)', en: 'Bachelor in Systems Engineering (in progress)' }, place: 'Cibertec', period: '— 2027' },
  { title: { es: 'Técnico en Computación e Informática · tercio superior', en: 'Computer Science & IT technician · top third' }, place: 'Cibertec', period: '2023 — 2025' },
  { title: { es: 'Inglés intermedio · Nivel 5', en: 'Intermediate English · Level 5' }, place: 'WeTALK' },
];

export const STATEMENT: L = {
  es: 'Soy Carlos Arenas, tengo 21 años y vivo la tecnología: me gusta crear, aprender y no quedarme quieto.',
  en: "I'm Carlos Arenas, I'm 21 and I live technology: I love to build, to learn and to keep moving.",
};

export const UI = {
  es: {
    nav: { about: 'Sobre mí', exp: 'Experiencia', projects: 'Proyectos', stack: 'Habilidades', contact: 'Contacto' },
    available: 'Disponible para nuevos proyectos',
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
    softTitle: 'Blandas',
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
    demo: 'Ver en vivo',
    private: 'Privado',
    highlights: 'Lo más destacado',
    next: 'Siguiente proyecto',
  },
  en: {
    nav: { about: 'About', exp: 'Experience', projects: 'Projects', stack: 'Skills', contact: 'Contact' },
    available: 'Available for new projects',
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
    softTitle: 'Soft',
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
    demo: 'Live site',
    private: 'Private',
    highlights: 'Highlights',
    next: 'Next project',
  },
};
