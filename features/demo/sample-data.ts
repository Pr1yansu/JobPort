/**
 * What visitors of the demo find. All of it is made up: companies, jobs and people.
 * Ids are fixed, so a refresh changes these rows instead of adding new ones.
 */

type SampleJob = {
  id: string;
  title: string;
  company: { id: string; name: string; description: string; address: string; website: string };
  /** The `value` of a job location, a job type and an experience level. */
  place: "remote" | "onsite" | "hybrid";
  kind: "fulltime" | "contract" | "internship";
  level: "intern" | "junior" | "mid" | "senior";
  salary: number;
  closesInDays: number;
  postedDaysAgo: number;
  skills: string[];
  about: string;
  tasks: string[];
};

export const SAMPLE_JOBS: SampleJob[] = [
  {
    id: "sample-job-kestrel-backend",
    title: "Backend Engineer, Java",
    company: {
      id: "sample-kestrel-pay",
      name: "Kestrel Pay",
      description: "Card and UPI payments for neighbourhood shops, paid out the next morning.",
      address: "Park Street, Kolkata",
      website: "https://kestrelpay.example",
    },
    place: "hybrid",
    kind: "fulltime",
    level: "mid",
    salary: 110000,
    closesInDays: 2,
    postedDaysAgo: 12,
    skills: ["Java", "Spring Boot", "PostgreSQL", "Kafka"],
    about:
      "You look after the service that settles payments with shops every night. It handles a few hundred thousand entries and has to add up to the last rupee.",
    tasks: [
      "Keep the nightly run under an hour while the number of shops grows",
      "Find out why a payout failed before the shop calls us",
      "Review code with four colleagues, two of them in Kolkata",
    ],
  },
  {
    id: "sample-job-morrow-fullstack",
    title: "Full-Stack Developer",
    company: {
      id: "sample-morrow-health",
      name: "Morrow Health",
      description: "Booking and reminders for small clinics.",
      address: "Indiranagar, Bengaluru",
      website: "https://morrowhealth.example",
    },
    place: "remote",
    kind: "fulltime",
    level: "mid",
    salary: 125000,
    closesInDays: 3,
    postedDaysAgo: 9,
    skills: ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
    about:
      "Clinics use our booking page on old phones and slow lines. You make it quick, and you own it from the database to the button.",
    tasks: [
      "Bring the booking page under two seconds on a cheap phone",
      "Build the calendar that receptionists have open all day",
      "Talk to a clinic every other week and watch how they use it",
    ],
  },
  {
    id: "sample-job-lakshya-flutter",
    title: "Flutter Developer",
    company: {
      id: "sample-lakshya-logistics",
      name: "Lakshya Logistics",
      description: "Parcels between forty towns in the west of India.",
      address: "Hinjawadi, Pune",
      website: "https://lakshyalogistics.example",
    },
    place: "onsite",
    kind: "fulltime",
    level: "junior",
    salary: 90000,
    closesInDays: 5,
    postedDaysAgo: 8,
    skills: ["Flutter", "Dart", "SQLite"],
    about:
      "Our drivers scan parcels where there is no signal. The app keeps the work and sends it when they are back online.",
    tasks: [
      "Make scanning work with one hand and in bright sun",
      "Sort out what happens when two drivers scan the same parcel",
      "Ride along for a day in your first week",
    ],
  },
  {
    id: "sample-job-northgrid-intern",
    title: "Frontend Intern",
    company: {
      id: "sample-northgrid",
      name: "Northgrid",
      description: "Shows factories where their electricity goes.",
      address: "Salt Lake, Kolkata",
      website: "https://northgrid.example",
    },
    place: "hybrid",
    kind: "internship",
    level: "intern",
    salary: 25000,
    closesInDays: 6,
    postedDaysAgo: 6,
    skills: ["React", "CSS", "Figma"],
    about:
      "Six months with two senior developers. You build real screens for our energy dashboard, not exercises.",
    tasks: [
      "Ship your first change in the first week",
      "Turn a sketch into a screen that works on a wall display",
      "Show what you built every second Friday",
    ],
  },
  {
    id: "sample-job-ferrous-devops",
    title: "DevOps Engineer",
    company: {
      id: "sample-ferrous-cloud",
      name: "Ferrous Cloud",
      description: "Hosting for companies that must keep their data in India.",
      address: "HITEC City, Hyderabad",
      website: "https://ferrouscloud.example",
    },
    place: "remote",
    kind: "contract",
    level: "senior",
    salary: 140000,
    closesInDays: 12,
    postedDaysAgo: 5,
    skills: ["Docker", "AWS", "Terraform"],
    about: "Forty services, one release a day. You turn that into releases nobody notices.",
    tasks: [
      "Move the remaining nine services out of hand-made scripts",
      "Make going back to the last version a matter of one minute",
      "Share the on-call week with five others",
    ],
  },
  {
    id: "sample-job-riverbyte-data",
    title: "Data Engineer",
    company: {
      id: "sample-riverbyte",
      name: "Riverbyte",
      description: "Sales figures for shops that sell in many places at once.",
      address: "Guindy, Chennai",
      website: "https://riverbyte.example",
    },
    place: "hybrid",
    kind: "fulltime",
    level: "mid",
    salary: 120000,
    closesInDays: 18,
    postedDaysAgo: 3,
    skills: ["Python", "Airflow", "PostgreSQL"],
    about:
      "Sales figures arrive from nine systems in nine formats. You make one table out of them that people trust.",
    tasks: [
      "Notice a missing file before the customer does",
      "Write down where every number comes from",
      "Bring the morning report from nine o'clock to seven",
    ],
  },
  {
    id: "sample-job-citra-design",
    title: "Product Designer",
    company: {
      id: "sample-citra-foods",
      name: "Citra Foods",
      description: "Fruit and vegetables for restaurant kitchens, ordered at night.",
      address: "Lower Parel, Mumbai",
      website: "https://citrafoods.example",
    },
    place: "onsite",
    kind: "fulltime",
    level: "mid",
    salary: 95000,
    closesInDays: 24,
    postedDaysAgo: 1,
    skills: ["Figma", "User research", "Prototyping"],
    about:
      "You design the ordering app that kitchens use at six in the morning, and you visit them to see if it works.",
    tasks: [
      "Make a reorder possible in three taps",
      "Test every idea in a real kitchen before it is built",
      "Work at one table with the two developers who build it",
    ],
  },
];

type Status = "APPLIED" | "INTERVIEWED" | "OFFERED" | "REJECTED";

/** People who applied: [job, status, days ago]. They can't sign in, they only fill the lists. */
export const SAMPLE_PEOPLE: { name: string; applied: [string, Status, number][] }[] = [
  { name: "Meera Das", applied: [["sample-job-kestrel-backend", "APPLIED", 0]] },
  {
    name: "Arjun Mehta",
    applied: [
      ["sample-job-kestrel-backend", "APPLIED", 0],
      ["sample-job-riverbyte-data", "APPLIED", 1],
    ],
  },
  {
    name: "Farhan Ali",
    applied: [
      ["sample-job-kestrel-backend", "APPLIED", 1],
      ["sample-job-ferrous-devops", "INTERVIEWED", 4],
    ],
  },
  {
    name: "Neha Joshi",
    applied: [
      ["sample-job-kestrel-backend", "INTERVIEWED", 3],
      ["sample-job-morrow-fullstack", "APPLIED", 2],
    ],
  },
  { name: "Rohan Bose", applied: [["sample-job-kestrel-backend", "INTERVIEWED", 4]] },
  {
    name: "Kavya Rao",
    applied: [
      ["sample-job-kestrel-backend", "OFFERED", 8],
      ["sample-job-citra-design", "APPLIED", 0],
    ],
  },
  {
    name: "Imran Shaikh",
    applied: [
      ["sample-job-kestrel-backend", "REJECTED", 9],
      ["sample-job-lakshya-flutter", "APPLIED", 2],
      ["sample-job-northgrid-intern", "OFFERED", 5],
    ],
  },
];

/** What the demo account "I'm looking for work" has applied for. */
export const DEMO_APPLICATIONS: [string, Status, number][] = [
  ["sample-job-morrow-fullstack", "INTERVIEWED", 6],
  ["sample-job-lakshya-flutter", "APPLIED", 1],
  ["sample-job-riverbyte-data", "APPLIED", 2],
];
