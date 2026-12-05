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
      'Desarrollador Full Stack con más de 3 años creando, manteniendo y mejorando sistemas para empresas de distintos sectores, principalmente banca.',
      'Me adapto rápido a cualquier entorno, equipo o tecnología, y puedo encargarme de cualquier tarea del ciclo de desarrollo: análisis con el cliente, desarrollo, despliegue, documentación y soporte.',
      'Trabajo con autonomía, cumplo plazos y propongo mejoras por iniciativa propia. Me apoyo en herramientas de IA como Claude Code para trabajar más rápido y mejor.',
    ],
    en: [
      'Full Stack developer with 3+ years building, maintaining and improving systems for companies across industries, mainly banking.',
      'I adapt quickly to any environment, team or technology, and can take on any part of the development cycle: client analysis, development, deployment, documentation and support.',
      'I work autonomously, meet deadlines and propose improvements on my own initiative. I use AI tools like Claude Code to work faster and better.',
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
}[] = [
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
    stack: ['C#', '.NET', 'FFmpeg'],
    summary: {
      es: 'App portable para Windows que convierte Flash a GIF/WebP/APNG sin pérdida y MOV a MP4 idéntico.',
      en: 'Portable Windows app that converts Flash to lossless GIF/WebP/APNG and MOV to identical MP4.',
    },
    details: {
      es: [
        'Codificador GIF propio sin pérdida: colores exactos, sin bandas ni parpadeo.',
        'Conversión MOV → MP4 con verificación fotograma a fotograma; interfaz con pestañas y línea de comandos.',
      ],
      en: [
        'Custom lossless GIF encoder: exact colours, no banding or flicker.',
        'MOV → MP4 conversion with frame-by-frame verification; tabbed UI and command line.',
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

export const SKILLS: { name: string; area: Area; level: Level; note?: L }[] = [
  { name: 'Java', area: 'backend', level: 'advanced', note: { es: 'Web Services sobre el motor transaccional', en: 'Web Services on the transaction engine' } },
  { name: 'Spring Boot', area: 'backend', level: 'advanced', note: { es: 'Microservicios para BAC y Bancard', en: 'Microservices for BAC and Bancard' } },
  { name: 'Angular', area: 'frontend', level: 'advanced', note: { es: 'Frontends bancarios y DevComponents', en: 'Banking frontends and DevComponents' } },
  { name: 'SQL Server', area: 'data', level: 'advanced', note: { es: 'Optimización de consultas en SQL Server 2022', en: 'Query tuning on SQL Server 2022' } },
  { name: 'TypeScript', area: 'frontend', level: 'advanced' },
  { name: 'Microservicios', area: 'backend', level: 'intermediate', note: { es: 'Gateway, Config, Registry (HelpCore)', en: 'Gateway, Config, Registry (HelpCore)' } },
  { name: 'C# · ASP.NET', area: 'backend', level: 'intermediate', note: { es: 'Patrón CQRS para Banco de Chile', en: 'CQRS pattern for Banco de Chile' } },
  { name: 'PHP', area: 'backend', level: 'intermediate', note: { es: 'Evolución de un CRM en producción', en: 'Evolved a production CRM' } },
  { name: 'JavaScript', area: 'frontend', level: 'intermediate' },
  { name: 'HTML · CSS', area: 'frontend', level: 'intermediate' },
  { name: 'Canvas API', area: 'frontend', level: 'intermediate', note: { es: 'Inventario visual por coordenadas', en: 'Coordinate-based visual inventory' } },
  { name: 'Android', area: 'mobile', level: 'intermediate', note: { es: 'Mejora desplegada en 6 países', en: 'Feature rolled out in 6 countries' } },
  { name: 'SonarQube', area: 'quality', level: 'intermediate' },
  { name: 'OWASP Dependency-Check', area: 'quality', level: 'intermediate' },
  { name: 'Git · Bitbucket', area: 'tools', level: 'intermediate' },
  { name: 'Jira · Confluence', area: 'tools', level: 'intermediate' },
  { name: 'Redis', area: 'data', level: 'basic', note: { es: 'Servicio de notificaciones', en: 'Notification service' } },
  { name: 'Apache Ant', area: 'tools', level: 'basic' },
  { name: 'Windows Server', area: 'tools', level: 'basic', note: { es: 'Despliegues', en: 'Deployments' } },
  { name: 'Figma', area: 'tools', level: 'basic', note: { es: 'Diseño UI/UX', en: 'UI/UX design' } },
  { name: 'Claude Code', area: 'tools', level: 'intermediate', note: { es: 'Desarrollo asistido por IA', en: 'AI-assisted development' } },
  { name: 'Postman', area: 'tools', level: 'intermediate' },
  { name: 'Docker', area: 'tools', level: 'basic' },
  { name: 'Scrum', area: 'tools', level: 'intermediate', note: { es: 'Ceremonias con el cliente', en: 'Ceremonies with the client' } },
  { name: 'Lua · Jasonelle', area: 'mobile', level: 'basic', note: { es: 'Pantallas del POS Android', en: 'Android POS screens' } },
  { name: 'Linux', area: 'tools', level: 'intermediate' },
];

export const STATS: { value: string; label: L }[] = [
  { value: '2023', label: { es: 'Desarrollando profesionalmente desde', en: 'Building software professionally since' } },
  { value: '6', label: { es: 'Países donde corre mi código (BAC)', en: 'Countries running my code (BAC)' } },
  { value: '4', label: { es: 'Empresas y equipos', en: 'Companies and teams' } },
  { value: '3', label: { es: 'Proyectos destacados', en: 'Featured projects' } },
];

export const EDUCATION: { title: L; place: string; period?: string }[] = [
  { title: { es: 'Bachiller en Ingeniería de Sistemas (en curso)', en: 'Bachelor in Systems Engineering (in progress)' }, place: 'Cibertec', period: '— 2027' },
  { title: { es: 'Técnico en Computación e Informática · tercio superior', en: 'Computer Science & IT technician · top third' }, place: 'Cibertec', period: '2023 — 2025' },
  { title: { es: 'Inglés intermedio · Nivel 5', en: 'Intermediate English · Level 5' }, place: 'WeTALK' },
];

export const UI = {
  es: {
    langTitle: 'Elige idioma',
    exit: 'Salir',
    back: 'Volver',
    m: {
      whoami: 'Quién soy',
      exp: 'Experiencia',
      projects: 'Proyectos',
      stack: 'Stack técnico',
      edu: 'Formación',
      contact: 'Contacto',
      cv: 'Descargar CV',
      lang: 'English',
    },
    labels: { base: 'Base', status: 'Estado', email: 'Email', clients: 'Clientes', now: 'Actual', overview: 'Resumen', highlights: 'Puntos clave', stack: 'Tecnologías', skills: 'tecnologías', jobs: 'puestos', items: 'proyectos' },
    desc: {
      whoami: 'Quién está detrás del código y qué me mueve.',
      exp: 'Trayectoria en banca, telecomunicaciones y proyectos freelance.',
      projects: 'Productos que he diseñado y construido de principio a fin.',
      stack: 'Tecnologías organizadas por nivel de dominio.',
      edu: 'Formación académica e idiomas.',
      contact: 'Hablemos sobre tu próximo proyecto.',
    },
    next: 'Siguiente proyecto',
    open: 'Ver repositorio',
    copy: 'Copiar email',
    copied: 'Copiado',
    write: 'Escribir un correo',
  },
  en: {
    langTitle: 'Choose language',
    exit: 'Exit',
    back: 'Back',
    m: {
      whoami: 'About me',
      exp: 'Experience',
      projects: 'Projects',
      stack: 'Tech stack',
      edu: 'Education',
      contact: 'Contact',
      cv: 'Download CV',
      lang: 'Español',
    },
    labels: { base: 'Based in', status: 'Status', email: 'Email', clients: 'Clients', now: 'Current', overview: 'Overview', highlights: 'Highlights', stack: 'Technologies', skills: 'technologies', jobs: 'roles', items: 'projects' },
    desc: {
      whoami: 'Who is behind the code and what drives me.',
      exp: 'A track record across banking, telecom and freelance work.',
      projects: 'Products I designed and built end to end.',
      stack: 'Technologies grouped by level of mastery.',
      edu: 'Education and languages.',
      contact: "Let's talk about your next project.",
    },
    next: 'Next project',
    open: 'View repository',
    copy: 'Copy email',
    copied: 'Copied',
    write: 'Send an email',
  },
};
