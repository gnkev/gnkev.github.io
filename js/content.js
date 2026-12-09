/* Site content: edit ME, PROJECTS, SKILLS and EXPERIENCE here. */

/* ---------- edit your content here ---------- */
const ME = {
  name: "Kevin Guzman",
  email: "kevinguzman.dev@gmail.com",
  linkedin: "https://www.linkedin.com/in/kevin-guzman-12ab32v/",
  github: "https://github.com/gnkev",
  resume: "resume.pdf",
  photo: "img/headshot.jpg",   /* About Me picture (the boot screen uses the pixelated img/boot-headshot.png) */
  grad: "December 2026"
};

const PROJECTS = [
  /* group: "personal" or "class". Personal projects lead with why I built them; class projects say what they taught me.
     shots (optional): 1-3 screenshots in img/projects/<id>/, each { src, alt }. They open in a picture viewer window. */
  { id:"sysmon", group:"personal", name:"System Monitor", status:"done", icon:"sysmonLogo",
    blurb:"I like tinkering with my PC while I game, and I wanted to see what my hardware was actually doing. It started as a Task Manager clone and grew into a real monitoring tool: live usage and temperatures, history graphs and an in-game overlay.",
    points:["Click-through in-game overlay toggled with a global hotkey (Ctrl + Shift + O): FPS and frame times, CPU and GPU load and temps, RAM and VRAM, snapped to any corner with adjustable opacity","Works on Intel (including P-core / E-core hybrids) and AMD CPUs; finds the dedicated GPU through DXGI and reads temperatures through NVIDIA NVML and WMI","Rolling history graphs with hover tooltips, per-monitor DPI scaling and five color themes that restyle the window, taskbar and tray icons live","Saves settings between runs, can launch with Windows and runs quietly from the system tray"],
    stack:["C++17","Win32","DirectX 11","Dear ImGui","DXGI","PDH / WMI","NVML"], repo:"https://github.com/gnkev/System-Monitor",
    shots:[
      { src:"img/projects/sysmon/dashboard-overview.png", alt:"System Overview tab: CPU, memory and GPU usage bars with model names and temperatures, above live history graphs for CPU, RAM and GPU load" },
      { src:"img/projects/sysmon/osd-overlay.png", alt:"The in-game overlay: FPS and frame time, CPU and GPU load with temperatures, RAM and VRAM usage" },
      { src:"img/projects/sysmon/per-core-cpu.png", alt:"Per-Core CPU Load tab: a grid of 16 logical cores, each with a usage bar and a small history graph" }
    ] },
  { id:"oled", group:"personal", name:"OLED Split Taskbar", status:"beta", icon:"monitor",
    blurb:"This one started as my own problem. I wanted the taskbar hidden on my OLED to avoid burn-in, but Windows' auto-hide applies to every monitor at once. On my second screen, the taskbar kept sliding up over my apps and covering whatever sat at the bottom of the window, like message boxes and buttons I actually needed. I couldn't find a tool that handled it the way I wanted, so I built one.",
    points:["Hides the taskbar only on the monitors you pick, while every other monitor keeps a normal taskbar that maximized windows never slide under","Expands the work area on hidden monitors so apps use the full screen, and reveals the taskbar as an overlay when the cursor reaches the bottom edge","Fixed flicker caused by Explorer's work-area broadcasts by hiding the taskbar with layered-window transparency","Keeps the taskbar up while Start, search, jump lists, thumbnails or the tray are open","Survives Explorer restarts, monitor hot-plugging, resolution changes and sleep, and restores everything after a crash from a recovery file","No admin rights needed; Windows' own auto-hide setting is restored on exit"],
    stack:["C#",".NET 8","Windows Forms","Win32 interop"], repo:"https://github.com/gnkev/oledSplitTaskbar" },
  { id:"glance", group:"personal", name:"ScreenGlance", status:"beta", icon:"glanceLogo",
    blurb:"ScreenGlance keeps me mindful of how long I'm on my computer: where my time goes, when I've been at it too long, and when it's time to step away and take a break.",
    points:["Tracks time in each app and how often it's opened, with idle, lock and sleep detection; fullscreen games and videos never count as idle","Shows real game names pulled from Steam, Epic, GOG and Xbox libraries, sorted into categories","Daily limits per app, category or the whole PC: a heads-up at 90%, a friendly popup at 100%, and an optional strict mode","A resizable desktop widget with a daily message picked from about 100 templates, plus OLED care so it never burns in","Today, Week and Apps dashboards that update live; everything stays on my PC with no accounts and no network connections","A local SQLite database with versioned schema migrations, backed by 110+ Rust unit tests and lint, format and Clippy checks"],
    stack:["Rust","Tauri 2","React","TypeScript","SQLite","Win32"], repo:"https://github.com/gnkev/ScreenGlance",
    shots:[
      { src:"img/projects/glance/today.png", alt:"The Today dashboard: 4h 55m of screen time split by category, and top apps with their time and launch counts" },
      { src:"img/projects/glance/widget.png", alt:"The desktop widget: a greeting, a daily message, today's total and the top three apps" },
      { src:"img/projects/glance/limit-popup.png", alt:"The time's-up popup with buttons for 5 more minutes, add 30 minutes, or OK, I'm done" }
    ] },
  { id:"hera", group:"class", name:"HeraHealth", status:"done", icon:"heart", course:"CS 490 · team project",
    blurb:"A full-stack fitness coaching platform where clients find coaches, subscribe, chat and track progress. I worked on both sides: most of the Flask API, plus Next.js screens on the front end.",
    learned:"A team class project that taught me how to work on a real codebase with other people: splitting work across a shared database schema, keeping Git history sane with several people pushing, and taking a backend from my laptop to production, including the problems that never show up locally (environment variables, CORS, JWT identity).",
    points:["Built a REST API with 40+ Flask endpoints: registration and login, coaching requests, subscriptions, saved-card payments, billing history, chat, progress photos, reviews and admin reporting","JWT authentication with Flask-JWT-Extended, Google OAuth sign-in, and Socket.IO for real-time chat, on a MySQL schema shared with the rest of the team","Built responsive Next.js and React screens for client dashboards, coach scheduling and billing","Set up CI/CD with GitHub Actions and deployed the API on Railway and the front end on Vercel, including fixing CORS issues that only showed up in production"],
    stack:["Python","Flask","SQLAlchemy","MySQL","JWT","Socket.IO","Next.js","React","TypeScript","GitHub Actions","Railway","Vercel"], repo:"",
    links:[{ label:"Backend code", url:"https://github.com/mtriana14/Herahealth_BackEnd" }, { label:"Front-end code", url:"https://github.com/mtriana14/Herahealth_FrontEnd" }], linksNote:"Team repositories" },
  { id:"sakila", group:"class", name:"Film Rental Manager", status:"done", icon:"film", course:"CS 490 · individual project, built in a pair",
    blurb:"A video-store management app built on the Sakila sample database: browse films and actors, see the top rented titles, and manage customers, rentals and returns. CS 490 allowed pairs for this project, so I built it with a partner. We split the work evenly, and both of us worked on the Flask backend and the React front end.",
    learned:"A class project that taught me how to design a REST API end to end, and how to split full-stack work fairly with a partner: about 15 Flask endpoints backed by hand-written SQL against a real relational schema (films, actors, customers, rentals), consumed by a React front end.",
    points:["Film and actor search with a top-5 films and actors view","Customer search, add, edit and delete, with each customer's rental history","Renting a film to a customer and processing returns","Work split evenly with my partner across both the backend and the front end"],
    stack:["Python","Flask","MySQL","SQL","React"], repo:"https://github.com/gnkev/IndividualProject" },
  { id:"capstone", group:"class", name:"Senior Capstone App", status:"done", icon:"people", course:"CS 491 · senior capstone · team project", nda:true,
    blurb:"A mobile app my team built for our senior capstone and took to a TestFlight beta on iOS within 3 months. The project is under an NDA, so I can't share the code or details about the app itself.",
    learned:"A team capstone that taught me what it takes to ship a real mobile product: building a backend from an empty project, agreeing on a data model as a team, and getting an app through to a TestFlight release.",
    points:["Went from a UI design prototype to a TestFlight beta on iOS in 3 months","Worked mainly on the backend, built on Supabase with a PostgreSQL database","Cross-platform app built with React Native and Expo"],
    stack:["React Native","Expo","Supabase","PostgreSQL"], repo:"" }
];

/* Same groups as the résumé; keep them in sync. */
const SKILLS = {
  "Languages":"C++, Rust, C#, Python, Java, TypeScript, JavaScript, SQL, HTML, CSS",
  "Frameworks & Libraries":"React, Next.js, Tauri, .NET, Flask, SQLAlchemy, Socket.IO, Dear ImGui",
  "Systems & Databases":"Win32 API, DirectX 11, WMI, Windows PDH, MySQL, SQLite",
  "Tools & Deployment":"Git, GitHub Actions, Vercel, Railway, Gunicorn, Postman, DBeaver, VS Code, Figma, Wix"
};

/* Work experience, newest first. Shown in About Me. */
const EXPERIENCE = [
  { role:"Web Development Intern", org:"Clifton Historic Botany Village Special Improvement District", place:"Clifton, NJ", dates:"Sep 2026 – present",
    summary:"I help design and maintain the district's website: UI redesign proposals in Figma and Wix, page speed and SEO work, and content updates guided by traffic analytics and the marketing team." },
  { role:"Assistant Superintendent of Building", org:"Stonegate Buildings", place:"Clifton, NJ", dates:"Dec 2021 – present",
    summary:"I troubleshoot building systems and tenant issues, coordinate contractors and state inspections, and run daily operations when the head superintendent is out." }
];
/* ---------- end of content ---------- */
