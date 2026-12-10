export const DEFAULT_SITE_SETTINGS = {
  id: 1,
  collegeName: "Brilliant Institute of Professional Studies",
  tagline: "Excellence in Teacher Education • B.Ed. | D.Ed. | M.Ed.",
  logoUrl: "",
  logoPublicId: "",
  faviconUrl: "",
  faviconPublicId: "",
  address: "Kureri, Badagaon, near Devraj Hospital, Gwalior (MP)",
  phones: ["7880164001", "7880164004", "7880164005"],
  whatsappNumber: "917880164004",
  email: "info@prathvilawcollege.space",
  domain: "brilliantinstitute.space",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kureri+Badagaon+near+Devraj+Hospital+Gwalior+MP&output=embed",
  mapLinkUrl:
    "https://www.google.com/maps/search/?api=1&query=Kureri+Badagaon+near+Devraj+Hospital+Gwalior+MP",
  footerText:
    "Brilliant Institute of Professional Studies is dedicated to preparing skilled, compassionate, and research-oriented educators through B.Ed., D.Ed., and M.Ed. programs in Gwalior, Madhya Pradesh.",
  copyrightText:
    "© 2026 Brilliant Institute of Professional Studies. All rights reserved.",
  headerCtaLabel: "Admission Enquiry",
  headerCtaLink: "/contact#enquiry",
  seoTitle:
    "Brilliant Institute of Professional Studies | B.Ed., D.Ed. & M.Ed. College in Gwalior (MP)",
  seoDescription:
    "Brilliant Institute of Professional Studies, located at Kureri, Badagaon, near Devraj Hospital, Gwalior (MP), offers dedicated B.Ed., D.Ed., and M.Ed. teacher education programs.",
  updatedAt: new Date(),
};

export const DEFAULT_HERO_SLIDES = [
  {
    id: 1,
    heading: "Shaping Inspired Educators & Academic Leaders",
    subheading:
      "Welcome to Brilliant Institute of Professional Studies, Gwalior — empowering aspiring teachers through structured B.Ed., D.Ed., and M.Ed. programs.",
    imageUrl: "/images/hero-campus.jpg",
    imagePublicId: "",
    primaryCtaLabel: "Admission Enquiry",
    primaryCtaLink: "/contact#enquiry",
    secondaryCtaLabel: "Explore Courses",
    secondaryCtaLink: "/#courses",
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    heading: "Practical Pedagogy, Micro-Teaching & School Internships",
    subheading:
      "Bridging educational theory with hands-on classroom practice, ICT smart teaching tools, and curriculum research.",
    imageUrl: "/images/teacher-training.jpg",
    imagePublicId: "",
    primaryCtaLabel: "About Our Institute",
    primaryCtaLink: "/about",
    secondaryCtaLabel: "View Gallery",
    secondaryCtaLink: "/gallery",
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const DEFAULT_HOME_CONFIG = {
  id: 1,
  welcomeBadge: "Welcome to Brilliant Institute",
  welcomeHeading: "A Center of Excellence in Teacher Education",
  welcomeBody:
    "<p>Located at Kureri, Badagaon, near Devraj Hospital, Gwalior (MP), Brilliant Institute of Professional Studies is committed to nurturing reflective, skilled, and value-driven educators for elementary, secondary, and higher education.</p><p>Through our B.Ed., D.Ed., and M.Ed. programs, students engage in micro-teaching labs, school internships, child psychology studies, and modern ICT-enabled pedagogy so they step into classrooms with confidence and purpose.</p>",
  welcomeImageUrl: "/images/education-library.jpg",
  welcomeImagePublicId: "",
  welcomeCtaLabel: "Read About Us",
  welcomeCtaLink: "/about",
  coursesHeading: "Our Teacher Education Programs",
  coursesSubheading:
    "Comprehensive B.Ed., D.Ed., and M.Ed. programs designed to build strong pedagogical foundations, classroom mastery, and educational research skills.",
  whyChooseHeading: "Why Choose Brilliant Institute",
  whyChooseSubheading:
    "An academic environment focused on teaching excellence, mentorship, and practical school readiness.",
  facilitiesHeading: "Campus & Learning Facilities",
  facilitiesSubheading:
    "Purpose-built labs, resource libraries, and smart classrooms supporting modern teacher training.",
  noticesHeading: "Latest Notices & Announcements",
  noticesSubheading:
    "Stay updated on admission schedules, internship circulars, and academic notices.",
  galleryHeading: "Campus Gallery",
  gallerySubheading:
    "Glimpses of our classrooms, micro-teaching workshops, seminars, and campus life.",
  ctaHeading: "Begin Your Journey in Teacher Education",
  ctaSubheading:
    "Interested in B.Ed., D.Ed., or M.Ed. admissions? Connect with our admissions desk for eligibility and counseling.",
  ctaButtonLabel: "Submit Admission Enquiry",
  ctaButtonLink: "/contact#enquiry",
  updatedAt: new Date(),
};

export const DEFAULT_HOME_HIGHLIGHTS = [
  {
    id: 1,
    sectionType: "why_choose",
    title: "Micro-Teaching & School Internships",
    description:
      "Structured practice teaching sessions and partner-school internships build real classroom confidence and lesson delivery skills.",
    iconName: "GraduationCap",
    imageUrl: "",
    imagePublicId: "",
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    sectionType: "why_choose",
    title: "Dedicated Education Faculty",
    description:
      "Learn from experienced teacher educators focused on child psychology, inclusive education, and conceptual clarity.",
    iconName: "Award",
    imageUrl: "",
    imagePublicId: "",
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    sectionType: "why_choose",
    title: "NEP-Aligned Modern Pedagogy",
    description:
      "Curriculum delivery emphasizing activity-based learning, ICT integration, continuous assessment, and value education.",
    iconName: "BookOpen",
    imageUrl: "",
    imagePublicId: "",
    sortOrder: 3,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 4,
    sectionType: "why_choose",
    title: "Educational Research & Guidance",
    description:
      "Dedicated mentorship for action research, dissertations, lesson planning, and competitive teaching examinations.",
    iconName: "Library",
    imageUrl: "",
    imagePublicId: "",
    sortOrder: 4,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 5,
    sectionType: "facility",
    title: "Pedagogy & Micro-Teaching Lab",
    description:
      "Equipped with teaching aids, models, charts, and demonstration setups where trainee teachers refine lesson plans.",
    iconName: "GraduationCap",
    imageUrl: "/images/pedagogy-lab.jpg",
    imagePublicId: "",
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 6,
    sectionType: "facility",
    title: "Education Library & Reading Room",
    description:
      "Well-stocked academic library featuring pedagogy texts, educational psychology volumes, journals, and reference guides.",
    iconName: "Library",
    imageUrl: "/images/education-library.jpg",
    imagePublicId: "",
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 7,
    sectionType: "facility",
    title: "ICT & Smart Classroom Studio",
    description:
      "Interactive smart boards and digital teaching resources to prepare future educators for technology-enabled classrooms.",
    iconName: "Building2",
    imageUrl: "/images/teacher-training.jpg",
    imagePublicId: "",
    sortOrder: 3,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 8,
    sectionType: "facility",
    title: "Psychology & Research Cell",
    description:
      "Dedicated space for educational psychology testing, M.Ed. dissertation guidance, and faculty-led academic seminars.",
    iconName: "ShieldCheck",
    imageUrl: "/images/med-research.jpg",
    imagePublicId: "",
    sortOrder: 4,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const DEFAULT_ABOUT_CONTENT = {
  id: 1,
  pageTitle: "About Brilliant Institute of Professional Studies",
  pageSubtitle:
    "Dedicated to cultivating skilled, compassionate, and innovative educators through B.Ed., D.Ed., and M.Ed. programs in Gwalior, Madhya Pradesh.",
  introHeading: "Our Institution & Purpose",
  introBody:
    "<p>Brilliant Institute of Professional Studies, situated at Kureri, Badagaon, near Devraj Hospital, Gwalior (MP), is an institution devoted to excellence in teacher education. We believe that great teachers shape the foundation of society.</p><p>Through our specialized B.Ed., D.Ed., and M.Ed. programs, we combine educational philosophy, child development, classroom management, ICT tools, and real-world school internships to prepare confident educators and academic leaders.</p>",
  introImageUrl: "/images/hero-campus.jpg",
  introImagePublicId: "",
  visionHeading: "Our Vision",
  visionBody:
    "<p>To be a premier center of teacher education in Madhya Pradesh that inspires pedagogical innovation, ethical commitment, and lifelong learning among educators.</p>",
  missionHeading: "Our Mission",
  missionBody:
    "<p>To deliver quality B.Ed., D.Ed., and M.Ed. education through interactive classroom instruction, micro-teaching labs, school internships, and educational research.</p>",
  seoTitle:
    "About Us | Brilliant Institute of Professional Studies, Gwalior",
  seoDescription:
    "Learn about the mission, vision, and leadership of Brilliant Institute of Professional Studies in Gwalior (MP), offering B.Ed., D.Ed., and M.Ed. programs.",
  updatedAt: new Date(),
};

export const DEFAULT_LEADERSHIP_MESSAGES = [
  {
    id: 1,
    roleKey: "director",
    name: "[Director Name]",
    designation: "Director, Brilliant Institute of Professional Studies",
    message:
      "<p>Welcome to Brilliant Institute of Professional Studies. Teacher education carries a noble responsibility: to prepare mentors who ignite curiosity, build character, and empower every learner.</p><p>At our Gwalior campus, we strive to provide a supportive, disciplined, and modern learning environment where B.Ed., D.Ed., and M.Ed. trainees grow into confident, compassionate educators.</p>",
    photoUrl: "/images/director-portrait.jpg",
    photoPublicId: "",
    sortOrder: 1,
    isPublished: true,
    updatedAt: new Date(),
  },
  {
    id: 2,
    roleKey: "principal",
    name: "[Principal Name]",
    designation: "Principal, Brilliant Institute of Professional Studies",
    message:
      "<p>Effective teaching is an art backed by educational science, empathy, and continuous reflection. Our faculty is committed to mentoring trainee teachers in lesson planning, inclusive pedagogy, and classroom leadership.</p><p>We encourage every student to participate wholeheartedly in micro-teaching, school internships, and academic seminars so they graduate ready to make a lasting impact in schools and colleges.</p>",
    photoUrl: "/images/principal-portrait.jpg",
    photoPublicId: "",
    sortOrder: 2,
    isPublished: true,
    updatedAt: new Date(),
  },
];

export const DEFAULT_COURSES = [
  {
    id: 1,
    title: "B.Ed. (Bachelor of Education)",
    slug: "bed-bachelor-of-education",
    duration: "2 Years (4 Semesters)",
    eligibility:
      "Graduation / Post-Graduation with qualifying marks as per NCTE & University norms",
    shortDescription:
      "A professional undergraduate teacher-training degree preparing graduates to teach at secondary and senior secondary school levels with modern pedagogy.",
    fullDescription:
      "<p>The 2-year B.Ed. program covers Childhood and Growing Up, Contemporary India and Education, Learning and Teaching, Pedagogy of School Subjects, Assessment for Learning, Inclusive Education, Micro-Teaching, and intensive School Internships.</p>",
    imageUrl: "/images/teacher-training.jpg",
    imagePublicId: "",
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    title: "D.Ed. / D.El.Ed. (Diploma in Elementary Education)",
    slug: "ded-diploma-in-elementary-education",
    duration: "2 Years",
    eligibility:
      "10+2 (Higher Secondary) or equivalent examination as per applicable norms",
    shortDescription:
      "A foundational teacher education diploma focused on primary and upper-primary teaching methodologies, child development, and classroom activities.",
    fullDescription:
      "<p>The D.Ed. (D.El.Ed.) curriculum equips aspiring elementary teachers with skills in foundational literacy and numeracy, child psychology, art & activity-based learning, language pedagogy, and supervised elementary school practice.</p>",
    imageUrl: "/images/elementary-classroom.jpg",
    imagePublicId: "",
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    title: "M.Ed. (Master of Education)",
    slug: "med-master-of-education",
    duration: "2 Years (4 Semesters)",
    eligibility:
      "B.Ed. / B.A. B.Ed. / B.Sc. B.Ed. / B.El.Ed. with qualifying marks as per NCTE norms",
    shortDescription:
      "A postgraduate degree designed for educators aspiring to become teacher trainers, curriculum specialists, educational researchers, and academic administrators.",
    fullDescription:
      "<p>The M.Ed. program offers advanced study in Philosophy & Sociology of Education, Educational Research & Statistics, Curriculum Development, Teacher Education, Educational Leadership, and an independent research dissertation.</p>",
    imageUrl: "/images/med-research.jpg",
    imagePublicId: "",
    sortOrder: 3,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const DEFAULT_NOTICES = [
  {
    id: 1,
    title: "Admissions Open for B.Ed., D.Ed. & M.Ed. Academic Session",
    category: "Admission",
    summary:
      "Enquiries and campus counseling are open for B.Ed., D.Ed., and M.Ed. programs. Contact the admissions office for eligibility and document guidance.",
    content:
      "<p>Prospective students interested in B.Ed., D.Ed., or M.Ed. at Brilliant Institute of Professional Studies may visit the campus at Kureri, Badagaon, near Devraj Hospital, Gwalior (MP) or submit an online admission enquiry.</p>",
    attachmentUrl: "",
    attachmentPublicId: "",
    publishedDate: "2026-12-01",
    isPinned: true,
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    title: "Micro-Teaching & Lesson Plan Workshop Schedule",
    category: "Academic",
    summary:
      "Orientation on micro-teaching skills, black-board/smart-board presentation, and teaching-aid preparation for B.Ed. and D.Ed. batches.",
    content:
      "<p>All B.Ed. and D.Ed. trainee teachers are advised to check the department notice board for batch-wise micro-teaching schedules and lesson plan formats.</p>",
    attachmentUrl: "",
    attachmentPublicId: "",
    publishedDate: "2026-11-20",
    isPinned: false,
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    title: "Education Library & Reading Room Registration",
    category: "General",
    summary:
      "Students of B.Ed., D.Ed., and M.Ed. may register for library borrowing cards and access educational journals during academic hours.",
    content:
      "<p>Please carry two passport-size photographs and your institute ID card to the Education Library desk to activate borrowing privileges.</p>",
    attachmentUrl: "",
    attachmentPublicId: "",
    publishedDate: "2026-11-10",
    isPinned: false,
    sortOrder: 3,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const DEFAULT_GALLERY_ALBUMS = [
  {
    id: 1,
    title: "Campus & Classrooms",
    slug: "campus-classrooms",
    description:
      "Academic buildings, education library, and smart classrooms at Brilliant Institute of Professional Studies.",
    coverUrl: "/images/hero-campus.jpg",
    coverPublicId: "",
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    title: "Teaching Labs & Workshops",
    slug: "teaching-labs-workshops",
    description:
      "Micro-teaching sessions, D.Ed. pedagogy activities, and M.Ed. academic seminars.",
    coverUrl: "/images/teacher-training.jpg",
    coverPublicId: "",
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const DEFAULT_GALLERY_ITEMS = [
  {
    id: 1,
    albumId: 1,
    mediaType: "image",
    title: "Education Library & Study Center",
    caption:
      "Dedicated reading room stocked with pedagogy, psychology, and research volumes.",
    category: "Campus",
    url: "/images/education-library.jpg",
    publicId: "",
    resourceType: "image",
    format: "jpg",
    bytes: 0,
    sortOrder: 1,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    albumId: 2,
    mediaType: "image",
    title: "B.Ed. Smart Classroom & Micro-Teaching",
    caption:
      "Interactive teacher training sessions and demonstration lessons.",
    category: "Workshops",
    url: "/images/teacher-training.jpg",
    publicId: "",
    resourceType: "image",
    format: "jpg",
    bytes: 0,
    sortOrder: 2,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    albumId: 1,
    mediaType: "image",
    title: "Brilliant Institute Campus",
    caption: "Main academic campus at Kureri, Badagaon, Gwalior.",
    category: "Campus",
    url: "/images/hero-campus.jpg",
    publicId: "",
    resourceType: "image",
    format: "jpg",
    bytes: 0,
    sortOrder: 3,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 4,
    albumId: 2,
    mediaType: "image",
    title: "D.Ed. Pedagogy & Activity Lab",
    caption:
      "Hands-on elementary teaching aids, charts, and collaborative learning.",
    category: "Pedagogy",
    url: "/images/pedagogy-lab.jpg",
    publicId: "",
    resourceType: "image",
    format: "jpg",
    bytes: 0,
    sortOrder: 4,
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const DEFAULT_CONTACT_CONTENT = {
  id: 1,
  pageTitle: "Contact & Admission Enquiry",
  pageSubtitle:
    "Reach out to Brilliant Institute of Professional Studies for B.Ed., D.Ed., and M.Ed. admissions or campus visits.",
  officeHours: "Monday – Saturday: 9:30 AM – 4:30 PM",
  formHeading: "Send an Admission Enquiry",
  formSubheading:
    "Complete the form below and our admissions team will respond promptly.",
  seoTitle:
    "Contact Us | Brilliant Institute of Professional Studies, Gwalior",
  seoDescription:
    "Contact Brilliant Institute of Professional Studies at Kureri, Badagaon, near Devraj Hospital, Gwalior (MP). Call 7880164001, 7880164004, 7880164005 for B.Ed., D.Ed., and M.Ed. admissions.",
  updatedAt: new Date(),
};

export const DEFAULT_SOCIAL_LINKS = [
  {
    id: 1,
    platform: "whatsapp",
    label: "WhatsApp",
    url: "https://wa.me/917880164004",
    prefilledMessage:
      "Hello Brilliant Institute of Professional Studies, I would like to enquire about B.Ed., D.Ed., or M.Ed. admissions.",
    isVisible: true,
    sortOrder: 1,
    updatedAt: new Date(),
  },
  {
    id: 2,
    platform: "facebook",
    label: "Facebook",
    url: "https://www.facebook.com",
    prefilledMessage: "",
    isVisible: true,
    sortOrder: 2,
    updatedAt: new Date(),
  },
  {
    id: 3,
    platform: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com",
    prefilledMessage: "",
    isVisible: true,
    sortOrder: 3,
    updatedAt: new Date(),
  },
];
