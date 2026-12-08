// Knowledge base for the portfolio chatbot.
// Each entry is one small, self-contained piece of information about Alexis.
// On every question, the search function picks the best entries and only those
// are sent to the AI model.
//
// id:    a unique name for the entry
// title: a short label (also searched)
// tags:  words a visitor might type (searched, and counted more than the text)
// text:  the facts, written so the entry makes sense on its own
// section: the part of the page where a visitor can read more about this entry (one of the
//         ids in src/lib/sections.js), or null when the entry has no part of its own. The chat
//         shows it as a clickable chip under the answer.
// project: (optional) 'each-r' or 'drivewise', for entries that belong to ONE project.
//         When a question names one project, the search leaves out the other project's
//         entries, so facts of one project never mix into the other.

export const knowledge = [
  {
    id: 'about',
    section: 'about',
    title: 'About Alexis',
    tags: ['about', 'who', 'introduce', 'summary', 'web developer', 'student', 'bsit', 'nu fairview'],
    text: 'Alexis Yvone T. Drilon is a web developer and a BSIT student specializing in Mobile and Internet Technologies at National University Fairview in Quezon City, Philippines. She focuses on building applications that solve real problems and are easy to use, and she designs each project around what its users need. She has a strong interest in frontend and UI/UX development.',
  },
  {
    id: 'role-each-r',
    section: 'projects',
    project: 'each-r',
    title: 'Alexis role in Each-R',
    tags: ['role', 'roles', 'part', 'contribution', 'responsibility', 'responsibilities', 'each-r', 'eachr', 'team', 'frontend', 'backend', 'testing', 'tested', 'planning', 'planned', 'documents', 'documentation', 'diagrams', 'designed', 'built'],
    text: 'In Each-R, Alexis planned the system features, worked on the project documents including diagrams, designed the UI and UX, built the React frontend and specific user modules, handled some of the backend for those modules, and did most of the system testing, checking for bugs, errors, and process flow errors.',
  },
  {
    id: 'role-drivewise',
    section: 'projects',
    project: 'drivewise',
    title: 'Alexis role in DriveWise',
    tags: ['role', 'roles', 'part', 'contribution', 'responsibility', 'responsibilities', 'drivewise', 'team', 'frontend', 'backend', 'testing', 'tested', 'planning', 'planned', 'documents', 'documentation', 'diagrams', 'designed', 'built'],
    text: 'In DriveWise, Alexis planned the system features with the team, worked on and finalized the project documents including diagrams, designed the UI and UX, built the React frontend, and tested the system, checking the workflows for bugs, errors, and process flow errors. Backend work was not part of her role in DriveWise.',
  },
  {
    id: 'education',
    section: 'education',
    title: 'Education',
    tags: ['education', 'school', 'university', 'college', 'course', 'degree', 'honors', 'dean', 'lister', 'usc', 'stem', 'senior high', 'study', 'studied', 'studies', 'studying', 'attend', 'attended', 'graduate', 'graduated'],
    text: 'Alexis studies Bachelor of Science in Information Technology with a specialization in Mobile and Internet Technologies (BSIT-MI) at National University Fairview, from 2023 to the present, and she is a consistent Dean\'s Lister. Before that she took the STEM strand at the University of San Carlos in Cebu City from 2021 to 2023, graduating with honors for the first term of both A.Y. 2021 to 2022 and A.Y. 2022 to 2023.',
  },
  {
    id: 'each-r',
    section: 'projects',
    project: 'each-r',
    title: 'Project: Each-R (Human Resources Information System)',
    tags: ['each-r', 'eachr', 'hris', 'human resources', 'hr', 'recruitment', 'onboarding', 'capstone', 'react', 'supabase', 'project', 'demo', 'github'],
    text: 'Each-R is a web based Human Resources Information System that centralizes HR operations, from recruitment and onboarding to compliance monitoring and offboarding. It replaces scattered spreadsheets and manual forms with one system for Admin, HR Personnel, Applicant, Agency, and Employee users, and it includes agency driver and helper endorsement. It was an academic capstone project from April 2025 to February 2026. Alexis built the React frontend and specific user modules, handled some of the backend for those modules, and did most of the system testing. Technologies: JavaScript, React, Tailwind CSS, Supabase, EmailJS, and DigitalOcean. The live demo and the code (GitHub) are linked in the Projects section of this page.',
  },
  {
    id: 'drivewise',
    section: 'projects',
    project: 'drivewise',
    title: 'Project: DriveWise (AI eye closure alert and fleet management)',
    tags: ['drivewise', 'fleet', 'driver', 'drowsiness', 'eye closure', 'ai', 'opencv', 'gps', 'delivery', 'capstone', 'python', 'raspberry pi', 'project', 'demo', 'github'],
    text: 'DriveWise is a web based AI powered eye closure alert and fleet management system. It combines delivery tracking, GPS route planning, and AI based drowsiness detection, and a connected device monitors the driver and sends real time alerts when signs of drowsiness are detected. It was an academic capstone project from February 2026 to September 2026. Alexis built the React frontend, planned the system features with the team, tested the system and checked the workflows for bugs and errors, and finalized the project documents. Technologies: React, JavaScript, Tailwind CSS, Supabase, Google Maps API, Python, OpenCV, dlib, Raspberry Pi, and Git. The live demo and the code (GitHub) are linked in the Projects section of this page.',
  },
  {
    id: 'skills-web',
    section: 'skills',
    title: 'Technical skills and tools',
    tags: ['skills', 'tech stack', 'technologies', 'frontend', 'html', 'css', 'javascript', 'react', 'tailwind', 'postgresql', 'supabase', 'git', 'github', 'vscode', 'database', 'tools'],
    text: 'Alexis works with HTML, CSS, JavaScript, React, and Tailwind CSS for web development. For databases and backend services she uses PostgreSQL and Supabase. Her tools are Git, GitHub, and Visual Studio Code. She also practices system testing and debugging.',
  },
  {
    id: 'skills-design',
    section: 'skills',
    title: 'UI/UX design skills',
    tags: ['design', 'ui', 'ux', 'figma', 'canva', 'prototype', 'prototyping', 'interface', 'web page design'],
    text: 'Alexis does UI and UX design and prototyping with Figma and Canva, with a focus on user interface design. She completed the LinkedIn Learning courses UX Design: Ideation and UX Foundations: Multidevice Design.',
  },
  {
    id: 'awards',
    section: 'certificates',
    title: 'Awards and honors',
    tags: ['award', 'awards', 'hackathon', 'competition', 'place', 'winner', 'win', 'won', 'achievement', 'honors', 'dean', 'lister', 'data'],
    text: 'Alexis has one competition award: 2nd place in the DATAxYOUTH Innovation Challenge, part of the Maki Fiesta 2.0 Speed Data-ing Hackathon held at UP Diliman in Quezon City in 2025. Her other honor is that she is a consistent Dean\'s Lister at National University Fairview.',
  },
  {
    id: 'certs',
    section: 'certificates',
    title: 'Certificates and courses',
    tags: ['certificate', 'certificates', 'certification', 'course', 'courses', 'workshop', 'bootcamp', 'zuitt', 'data science', 'datacamp', 'linkedin', 'learning', 'azure', 'microsoft', 'cloud'],
    text: 'Alexis earned the Understanding Data Science certificate from DataCamp in January 2025. On LinkedIn Learning she completed Planning a Microsoft Azure Solution, UX Design: Ideation, and UX Foundations: Multidevice Design. She also completed the Basic Web Development Workshop in May 2024, a coding bootcamp taught by Zuitt Coding Bootcamp in collaboration with the Google Developer Student Club NU Fairview.',
  },
  {
    id: 'availability',
    section: 'contact',
    title: 'Work opportunities and availability',
    tags: ['hire', 'hiring', 'freelance', 'available', 'availability', 'work', 'opportunity', 'internship', 'project', 'services', 'looking'],
    text: 'Alexis is open to freelance work and project based opportunities, such as building a website, designing an interface, or turning a design prototype into a working page. Her services are Web Development, Front-End Development, UI/UX Design and Prototyping, and Web Page Design. She is also seeking a Web Developer Internship to gain professional experience and keep growing as a web developer.',
  },
  {
    id: 'contact',
    section: 'contact',
    title: 'How to contact Alexis',
    tags: ['contact', 'email', 'reach', 'message', 'hire', 'get in touch', 'mail', 'phone', 'telephone', 'mobile', 'cellphone', 'call', 'number', 'whatsapp', 'viber', 'telegram'],
    text: 'The best way to contact Alexis is by email at alexisdrilon11@gmail.com. The Contact section of this portfolio lets anyone copy the address or send an email.',
  },
  {
    id: 'working-style',
    section: 'about',
    title: 'Working style and strengths',
    tags: ['strengths', 'personality', 'soft skills', 'teamwork', 'collaboration', 'working style', 'detail', 'adaptable', 'organized'],
    text: 'Alexis describes herself as detail oriented, adaptable, organized, and eager to learn. She is comfortable with teamwork and collaboration, and she has worked in collaborative teams on her capstone and academic projects.',
  },
  {
    id: 'website',
    section: null,
    title: 'About this portfolio website',
    tags: ['website', 'site', 'page', 'section', 'sections', 'navigate', 'navigation', 'find', 'see', 'view', 'download', 'resume', 'cv', 'github', 'linkedin', 'link', 'links', 'menu'],
    text: 'This portfolio website has these sections: About Me, Projects, Skills, Education, Certificates, and Contact. The navigation bar at the top links to the first five, and the Contact section is at the bottom of the page. The Projects section shows Each-R and DriveWise with screenshots, live demos, and GitHub links. The Certificates section lists her award and certificates, and each one can be clicked to open the certificate image. The top of the page has a Download Resume button and links to her GitHub and LinkedIn profiles.',
  },
]
