/* ==========================================================================
   config.js — ALL faculty-specific information lives here.

   To personalise this portal for another faculty member, edit this file and
   the files inside the "materials" folder. You never need to touch the HTML,
   CSS or app.js files.

   Rules of thumb
   - Leave a text value as ""  (or a list as [])  to HIDE that item on the site.
   - Items marked SAMPLE are demonstration data. Replace them with verified
     information, then set  demoMode: false  to remove the demo banner.
   ========================================================================== */

window.FACULTY_CONFIG = {

  /* Shows a "demonstration content" banner on every page. Set to false when
     all SAMPLE details below have been replaced with verified information. */
  demoMode: true,

  /* ---- Website ---------------------------------------------------------- */
  siteTitle: "Riya Mary Thomas | Faculty Learning Portal",
  welcomeMessage:
    "Welcome to the Faculty Learning Portal. Explore subject-wise notes, presentations, " +
    "assignments, programming resources and other learning materials.",

  /* Current academic year. Any academic year that starts BEFORE this one is
     shown on the Academic Archive page automatically. Format: YYYY-YYYY */
  currentAcademicYear: "2026-2027",

  /* ---- Institution ------------------------------------------------------ */
  college: {
    name: "Viswajyothi College of Engineering and Technology",
    shortName: "VJCET",
    website: "https://vjcet.org/",
    /* Placeholder image. Replace the file with the official logo (keep the name,
       or change the path here). */
    logo: "assets/college-logo.png"
  },

  /* ---- Faculty ---------------------------------------------------------- */
  faculty: {
    name: "Riya Mary Thomas",                                   // SAMPLE personalisation
    designation: "Assistant Professor",                         // SAMPLE personalisation
    department: "Computer Science and Engineering (CSE)",       // SAMPLE personalisation

    qualifications: "M.Tech in Computer Science and Engineering", // SAMPLE — replace with actual qualification
    experience: "5 years",                                      // SAMPLE — replace with actual experience

    /* Placeholder image. Replace the file with the real photograph. */
    photo: "assets/faculty-photo.jpg",

    /* Short line shown on the home page. If left empty, the first sentences
       of the biography are used instead. */
    shortIntro:
      "Assistant Professor in Computer Science and Engineering, teaching programming, " +
      "object-oriented concepts, database systems and software engineering.",

    bio:                                                        // SAMPLE BIO — edit to reflect actual experience
      "I am an Assistant Professor in the Department of Computer Science and Engineering. " +
      "I am interested in teaching programming, object-oriented concepts, database systems " +
      "and software engineering. I aim to provide students with clear explanations, " +
      "practical examples and hands-on learning activities.",

    expertise: [                                                // SAMPLE
      "C Programming",
      "Java Programming",
      "Object-Oriented Programming",
      "Database Management Systems",
      "Software Engineering"
    ],

    researchInterests: [                                        // SAMPLE — replace with actual interests
      "Artificial Intelligence in Education",
      "Programming Education",
      "Educational Technology and Data Analytics"
    ],

    /* Publications: leave as [] to hide the section.
       Each entry can be plain text, e.g.  "Author, Title, Journal, 2025"
       or an object:
       { title: "...", authors: "...", venue: "...", year: "2025", link: "https://..." } */
    publications: [],

    achievements: [                                             // SAMPLE — verify and edit before publishing
      "Participated in a Faculty Development Programme (FDP) on Python",
      "Participated in a Faculty Development Programme (FDP) on Artificial Intelligence in Higher Education",
      "Participated in a Faculty Development Programme (FDP) on Future-Ready Educators"
    ],

    /* Contact. Empty values are hidden. */
    contact: {
      email: "faculty.demo@example.com",                        // DEMO ONLY — replace with the institutional email
      phone: ""                                                 // Optional — add only an approved public number
    },

    /* Professional profile links. Empty values are hidden. Use full https:// URLs. */
    links: {
      linkedin: "",
      googleScholar: "",
      orcid: "",
      personalWebsite: ""
    }
  },

  /* ---- Theme ------------------------------------------------------------ */
  theme: {
    primary: "#142B4A",   // Navy blue
    accent: "#16A6A1",    // Teal
    defaultMode: "light"  // "light" or "dark" (visitors can still toggle; their choice is remembered)
  },

  /* Text shown in the footer of every page. */
  footerNote:
    "Learning materials on this site are shared by the faculty member for educational use. " +
    "They are not official college or university documents unless stated otherwise."
};
