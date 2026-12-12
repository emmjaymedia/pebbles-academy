/**
 * Launch catalogue. Prices are example prices (kobo) until finance confirms.
 * Lessons with `questions` are fully playable; the rest show in syllabuses and
 * open as "coming soon" until instructors publish them.
 */
import type { QuestionMock } from "../schema";

export type SeedQuestion = {
  type: "choose" | "order" | "concept";
  overline?: string;
  prompt: string;
  body?: string;
  mock?: QuestionMock;
  options?: string[];
  answer?: number | number[];
  explanation?: string;
  why?: { option: string; note: string; correct: boolean }[];
  hint?: string;
  theory?: string;
};

export type SeedLesson = {
  slug: string;
  title: string;
  summary?: string;
  kind?: "interactive" | "video" | "quiz" | "lab";
  minutes: number;
  free?: boolean;
  questions?: SeedQuestion[];
};

export type SeedModule = { title: string; summary: string; lessons: SeedLesson[] };

export type SeedCourse = {
  slug: string;
  title: string;
  subtitle: string;
  subject: "design" | "networking" | "ai" | "security" | "brand";
  format: "bite_size" | "expert" | "cohort";
  level: string;
  durationLabel: string;
  unitLabel: string;
  popularity: number;
  outcomes: string[];
  faqs: { q: string; a: string }[];
  instructor: "tolu" | "chinedu" | "ngozi";
  instructorTitle: string;
  modules: SeedModule[];
};

const checkoutMock: QuestionMock = {
  title: "Checkout",
  rows: [
    { label: "Deliver to", value: "Ikeja, Lagos" },
    { label: "Total", value: "₦4,500" },
  ],
  slot: true,
};

const stdFaqs = [
  { q: "Do I need a laptop?", a: "No. Every lesson works on a phone. A few labs are easier on a bigger screen, and we’ll tell you which." },
  { q: "How much data does it use?", a: "About 1 MB per interactive lesson. Videos have a low-data version, and you can download lessons on Wi-Fi to learn offline." },
  { q: "Is the certificate free?", a: "Certificates come with Academy Plus. You can try the first lessons of every course for free." },
];

export const catalogue: SeedCourse[] = [
  {
    slug: "ui-ux-fundamentals",
    title: "UI/UX Fundamentals",
    subtitle:
      "Learn how good screens guide people — hierarchy, layout, colour and copy — through short, hands-on lessons.",
    subject: "design",
    format: "bite_size",
    level: "Beginner",
    durationLabel: "About 2 hours",
    unitLabel: "12 lessons",
    popularity: 98,
    outcomes: [
      "Make the main action on a screen obvious",
      "Use size, spacing and colour to guide the eye",
      "Write button labels people trust",
      "Review a real screen and list fixes",
    ],
    faqs: stdFaqs,
    instructor: "tolu",
    instructorTitle: "Product designer",
    modules: [
      {
        title: "Hierarchy basics",
        summary: "Guide the eye to what matters most.",
        lessons: [
          {
            slug: "why-hierarchy-matters",
            title: "Why it matters",
            summary: "What hierarchy is for, in five minutes.",
            minutes: 5,
            free: true,
            questions: [
              {
                type: "concept",
                overline: "Key idea",
                prompt: "Visual hierarchy",
                body: "Hierarchy is the order in which people notice things. Size, weight, colour and space all push an element up or down that order. Good screens make the most important thing the easiest to see.",
                theory: "People scan before they read. They look for the biggest, boldest or most colourful thing first, then move on.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "On a checkout screen, what should people notice first?",
                options: ["The company logo", "The total and the pay button", "The terms and conditions link"],
                answer: 1,
                explanation: "People came to pay. The total and the action that completes the payment should be the easiest things to find.",
                hint: "Think about why the person opened this screen.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which change pushes an element *down* the hierarchy?",
                options: ["Making it bolder", "Giving it more space around it", "Making it smaller and greyer"],
                answer: 2,
                explanation: "Smaller, lighter and lower-contrast elements get noticed later. That’s useful for secondary information.",
              },
            ],
          },
          {
            slug: "size-and-weight",
            title: "Size and weight",
            summary: "Use size and weight to rank information.",
            minutes: 6,
            free: true,
            questions: [
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which layout is easier to scan?",
                options: [
                  "Every line the same size and weight",
                  "A bold title, a regular description, a small grey date",
                  "Everything in bold so nothing is missed",
                ],
                answer: 1,
                explanation: "Different sizes and weights create clear levels, so the eye knows where to start and what can wait.",
              },
              {
                type: "order",
                overline: "Put in order",
                prompt: "Order these from most to least prominent.",
                body: "Drag a step, or use the arrows.",
                options: ["Small grey caption", "Large bold heading", "Regular body text", "Medium bold subheading"],
                answer: [1, 3, 2, 0],
                explanation: "Heading → subheading → body → caption. Each step down is smaller or lighter than the one before.",
              },
            ],
          },
          {
            slug: "choosing-what-to-emphasise",
            title: "Emphasis",
            summary: "Choose one thing to stand out — and make it the action.",
            minutes: 6,
            free: true,
            questions: [
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which button label makes the next step clearest?",
                mock: checkoutMock,
                options: ["Continue", "Submit", "Pay ₦4,500"],
                answer: 2,
                explanation: "A specific label tells people exactly what will happen, so they tap with confidence.",
                why: [
                  { option: "“Continue”", note: "Vague — continue to what?", correct: false },
                  { option: "“Submit”", note: "Sounds like a form, not a payment", correct: false },
                  { option: "“Pay ₦4,500”", note: "Says the action and the amount", correct: true },
                ],
                hint: "Which label would you trust with your money?",
                theory: "Rule of thumb: a button should finish the sentence “I want to…”.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which colour should the main button use?",
                options: ["The brand’s strongest colour", "The same grey as the text", "A different colour each time"],
                answer: 0,
                explanation: "Use your strongest colour for the one main action, and keep it consistent so people learn where to look.",
              },
              {
                type: "order",
                overline: "Put in order",
                prompt: "Order the checkout steps from first to last.",
                body: "Drag a step, or use the arrows.",
                options: ["Payment", "View cart", "Confirmation", "Delivery address"],
                answer: [1, 3, 0, 2],
                explanation: "Cart, then where it’s going, then paying, then confirmation. Matching the order people expect reduces drop-off.",
              },
            ],
          },
          {
            slug: "spacing",
            title: "Spacing",
            summary: "Group related things and separate the rest.",
            minutes: 5,
            questions: [
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Two fields sit far apart; their labels sit closer to the other field. What happens?",
                options: ["Nothing, people read labels anyway", "People may type into the wrong field", "The form loads faster"],
                answer: 1,
                explanation: "Things that are close together look related. Keep each label closer to its own field than to anything else.",
              },
            ],
          },
          {
            slug: "module-1-quiz",
            title: "Module quiz",
            summary: "Five questions to check what you learned.",
            kind: "quiz",
            minutes: 4,
            questions: [
              {
                type: "choose",
                overline: "Question 1 of 3",
                prompt: "What is visual hierarchy?",
                options: ["The order people notice things", "The number of colours on a screen", "A list of pages in an app"],
                answer: 0,
                explanation: "Hierarchy is the order of attention — what gets noticed first, second and last.",
              },
              {
                type: "choose",
                overline: "Question 2 of 3",
                prompt: "Which label is clearest for sending money?",
                options: ["OK", "Send ₦10,000 to Tunde", "Proceed"],
                answer: 1,
                explanation: "It names the action, the amount and the person — nothing left to guess.",
              },
              {
                type: "choose",
                overline: "Question 3 of 3",
                prompt: "How many main actions should a screen usually have?",
                options: ["One", "Three", "As many as possible"],
                answer: 0,
                explanation: "One clear primary action. Other actions can exist, but they should look secondary.",
              },
            ],
          },
        ],
      },
      {
        title: "Layout and spacing",
        summary: "Grids, alignment and white space.",
        lessons: [
          { slug: "grids-that-breathe", title: "Grids that breathe", minutes: 6 },
          { slug: "spacing-scale", title: "A spacing scale", minutes: 5 },
          { slug: "alignment", title: "Alignment", minutes: 5 },
          { slug: "layout-lab", title: "Lab: fix a checkout screen", kind: "lab", minutes: 15 },
          { slug: "module-2-quiz", title: "Module quiz", kind: "quiz", minutes: 5 },
        ],
      },
      {
        title: "Colour and contrast",
        summary: "Readable text and colour with purpose.",
        lessons: [
          { slug: "contrast", title: "Readable contrast", minutes: 5 },
          { slug: "colour-roles", title: "Colour roles", minutes: 6 },
          { slug: "states", title: "States: hover, error, success", minutes: 6 },
          { slug: "colour-quiz", title: "Module quiz", kind: "quiz", minutes: 4 },
        ],
      },
      {
        title: "Words on screens",
        summary: "Labels, errors and empty states.",
        lessons: [
          { slug: "button-labels", title: "Button labels", minutes: 5 },
          { slug: "error-messages", title: "Error messages", minutes: 5 },
          { slug: "final-lab", title: "Final lab: review a real screen", kind: "lab", minutes: 20 },
        ],
      },
    ],
  },
  {
    slug: "networking-foundations",
    title: "Networking Foundations",
    subtitle: "Understand addresses and how two devices can find each other — the basics behind every network.",
    subject: "networking",
    format: "bite_size",
    level: "Beginner",
    durationLabel: "About 90 minutes",
    unitLabel: "10 lessons",
    popularity: 90,
    outcomes: [
      "Explain what an IP address is",
      "Spot whether an address is private or public",
      "Find your own device’s IP address",
      "Connect a laptop to a printer on a small network",
    ],
    faqs: stdFaqs,
    instructor: "chinedu",
    instructorTitle: "Network engineer",
    modules: [
      {
        title: "Addresses",
        summary: "How devices are named on a network.",
        lessons: [
          {
            slug: "what-is-an-ip-address",
            title: "What is an IP address?",
            minutes: 4,
            free: true,
            questions: [
              {
                type: "concept",
                overline: "Key idea",
                prompt: "An address for every device",
                body: "Every device on a network gets an IP address, like a house number on a street. Other devices use it to send data to the right place. Example: 192.168.1.24.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "What does an IP address do?",
                options: ["Stores your passwords", "Identifies a device on a network", "Makes the internet faster"],
                answer: 1,
                explanation: "It identifies where a device is so data can reach it — like a delivery address.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which of these looks like an IPv4 address?",
                options: ["192.168.1.24", "pebbles.academy", "AA:BB:CC:11:22:33"],
                answer: 0,
                explanation: "IPv4 addresses are four numbers from 0–255 separated by dots. The others are a domain name and a hardware (MAC) address.",
              },
            ],
          },
          {
            slug: "private-vs-public",
            title: "Private vs public addresses",
            minutes: 5,
            free: true,
            questions: [
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which address is private (only used inside a home or office network)?",
                options: ["8.8.8.8", "192.168.0.10", "41.58.0.1"],
                answer: 1,
                explanation: "Addresses starting 192.168., 10. and 172.16–31. are private. They’re reused in millions of homes and never appear on the public internet.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Your phone and laptop are on the same Wi-Fi. What do they usually share?",
                options: ["The same private IP address", "The same public IP address", "Nothing at all"],
                answer: 1,
                explanation: "Your router has one public address and gives each device its own private address inside your network.",
              },
            ],
          },
          {
            slug: "find-your-ip",
            title: "Find your laptop’s IP",
            kind: "lab",
            minutes: 10,
            free: true,
            questions: [
              {
                type: "order",
                overline: "Put in order",
                prompt: "On Windows, order the steps to see your IP address.",
                body: "Drag a step, or use the arrows.",
                options: ["Type ipconfig and press Enter", "Open the Start menu", "Read the IPv4 Address line", "Open Command Prompt"],
                answer: [1, 3, 0, 2],
                explanation: "Start → Command Prompt → ipconfig → read the IPv4 line.",
              },
            ],
          },
          { slug: "subnets", title: "Subnets in plain words", minutes: 6 },
          { slug: "dhcp", title: "Who hands out addresses?", minutes: 5 },
          { slug: "addresses-quiz", title: "Module quiz", kind: "quiz", minutes: 4 },
        ],
      },
      {
        title: "Getting connected",
        summary: "Routers, switches and Wi-Fi.",
        lessons: [
          { slug: "routers", title: "What a router does", minutes: 5 },
          { slug: "wifi", title: "Wi-Fi without the jargon", minutes: 5 },
          { slug: "printer-lab", title: "Lab: connect a laptop to a printer", kind: "lab", minutes: 15 },
          { slug: "connected-quiz", title: "Module quiz", kind: "quiz", minutes: 4 },
        ],
      },
    ],
  },
  {
    slug: "designing-clear-interfaces",
    title: "Designing Clear Interfaces",
    subtitle: "Tolu Adeyemi shows how she designs screens people understand at a glance. 12 lessons with exercises and a practical lab.",
    subject: "design",
    format: "expert",
    level: "Beginner",
    durationLabel: "About 3 hours",
    unitLabel: "12 videos",
    popularity: 85,
    outcomes: ["Plan a screen before drawing it", "Use real content, not lorem ipsum", "Test a screen with five people", "Hand off designs developers can build"],
    faqs: stdFaqs,
    instructor: "tolu",
    instructorTitle: "Product designer, Lagos",
    modules: [
      {
        title: "Hierarchy basics",
        summary: "How a designer thinks about a new screen.",
        lessons: [
          { slug: "what-hierarchy-is-for", title: "What hierarchy is for", kind: "video", minutes: 9, free: true },
          { slug: "choosing-what-to-emphasise-video", title: "Choosing what to emphasise", kind: "video", minutes: 8, free: true },
          { slug: "practice-rank-a-home-screen", title: "Practice: rank a home screen", kind: "lab", minutes: 10 },
          { slug: "dci-quiz-1", title: "Module 1 quiz", kind: "quiz", minutes: 5 },
        ],
      },
      {
        title: "Layout and spacing",
        summary: "Grids, rhythm and breathing room.",
        lessons: [
          { slug: "grids-that-breathe-video", title: "Grids that breathe", kind: "video", minutes: 10 },
          { slug: "spacing-scale-video", title: "Spacing scale", kind: "video", minutes: 7 },
        ],
      },
    ],
  },
  {
    slug: "ai-for-everyday-work",
    title: "AI for Everyday Work",
    subtitle: "Use AI assistants to write, plan and research faster — safely, and without the hype.",
    subject: "ai",
    format: "expert",
    level: "All levels",
    durationLabel: "About 2 hours",
    unitLabel: "8 videos",
    popularity: 88,
    outcomes: ["Write clear prompts", "Check AI answers before you use them", "Keep private information private", "Save an hour a week on routine writing"],
    faqs: stdFaqs,
    instructor: "ngozi",
    instructorTitle: "Data scientist",
    modules: [
      {
        title: "Getting started",
        summary: "What AI assistants are good — and bad — at.",
        lessons: [
          { slug: "what-ai-can-do", title: "What AI can and can’t do", kind: "video", minutes: 8, free: true },
          { slug: "your-first-prompt", title: "Your first good prompt", kind: "video", minutes: 9, free: true },
          { slug: "checking-answers", title: "Checking answers", kind: "video", minutes: 7 },
        ],
      },
    ],
  },
  {
    slug: "ai-engineering-foundations",
    title: "AI Engineering Foundations",
    subtitle: "From prompts to small AI-powered tools. A gentle path into building with AI.",
    subject: "ai",
    format: "bite_size",
    level: "Intermediate",
    durationLabel: "About 3 hours",
    unitLabel: "14 lessons",
    popularity: 70,
    outcomes: ["Explain how language models work", "Design reliable prompts", "Call an AI API", "Evaluate outputs"],
    faqs: stdFaqs,
    instructor: "ngozi",
    instructorTitle: "Data scientist",
    modules: [
      {
        title: "How models work",
        summary: "Tokens, context and probability.",
        lessons: [
          { slug: "tokens", title: "Tokens and context", minutes: 6, free: true },
          { slug: "temperature", title: "Why answers vary", minutes: 5, free: true },
        ],
      },
    ],
  },
  {
    slug: "cyber-safety-essentials",
    title: "Cyber Safety Essentials",
    subtitle: "Protect your accounts, spot scams and keep your phone safe — in nine short lessons.",
    subject: "security",
    format: "bite_size",
    level: "Beginner",
    durationLabel: "About 60 minutes",
    unitLabel: "9 lessons",
    popularity: 80,
    outcomes: ["Create strong, memorable passwords", "Turn on two-step sign-in", "Spot phishing messages", "Lock down a lost phone"],
    faqs: stdFaqs,
    instructor: "chinedu",
    instructorTitle: "Security analyst",
    modules: [
      {
        title: "Accounts",
        summary: "Passwords and sign-in.",
        lessons: [
          {
            slug: "strong-passwords",
            title: "Strong passwords",
            minutes: 5,
            free: true,
            questions: [
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "Which password is strongest?",
                options: ["Amaka2009", "blue-mango-river-lamp", "P@ssw0rd!"],
                answer: 1,
                explanation: "Long passphrases of random words are hard to guess and easy to remember. Short words with symbols are common patterns attackers try first.",
              },
              {
                type: "choose",
                overline: "Choose the best answer",
                prompt: "You get an SMS: “Your bank account is locked. Click here to verify.” What do you do?",
                options: ["Click the link quickly", "Reply with your PIN", "Open your bank app yourself to check"],
                answer: 2,
                explanation: "Never use links in unexpected messages. Go to the bank’s app or call the number on your card.",
              },
            ],
          },
          { slug: "two-step", title: "Two-step sign-in", minutes: 5, free: true },
          { slug: "phishing", title: "Spotting phishing", minutes: 6, free: true },
        ],
      },
    ],
  },
  {
    slug: "cybersecurity-essentials",
    title: "Cybersecurity Essentials",
    subtitle: "The core ideas behind keeping systems safe: threats, defences and how attacks really happen.",
    subject: "security",
    format: "expert",
    level: "Beginner",
    durationLabel: "About 3 hours",
    unitLabel: "10 videos",
    popularity: 65,
    outcomes: ["Name common attacks", "Explain defence in depth", "Read a basic security alert", "Plan a response"],
    faqs: stdFaqs,
    instructor: "chinedu",
    instructorTitle: "Security analyst",
    modules: [
      {
        title: "Threats",
        summary: "Who attacks, and why.",
        lessons: [
          { slug: "threat-landscape", title: "The threat landscape", kind: "video", minutes: 10, free: true },
          { slug: "social-engineering", title: "Social engineering", kind: "video", minutes: 9, free: true },
        ],
      },
    ],
  },
  {
    slug: "practical-guide-to-local-networks",
    title: "A Practical Guide to Local Networks",
    subtitle: "Set up and fix small networks for a home, shop or school lab.",
    subject: "networking",
    format: "expert",
    level: "Beginner",
    durationLabel: "About 2 hours",
    unitLabel: "9 videos",
    popularity: 60,
    outcomes: ["Plan a small network", "Set up a router safely", "Share a printer", "Fix the five most common problems"],
    faqs: stdFaqs,
    instructor: "chinedu",
    instructorTitle: "Network engineer",
    modules: [
      {
        title: "Planning",
        summary: "What you need before you plug anything in.",
        lessons: [
          { slug: "network-plan", title: "Draw your network", kind: "video", minutes: 8, free: true },
          { slug: "router-setup", title: "Router setup", kind: "video", minutes: 10, free: true },
        ],
      },
    ],
  },
  {
    slug: "brand-design-basics",
    title: "Brand Design Basics",
    subtitle: "What a brand is, and how logos, colour and type work together.",
    subject: "brand",
    format: "bite_size",
    level: "Beginner",
    durationLabel: "About 60 minutes",
    unitLabel: "8 lessons",
    popularity: 55,
    outcomes: ["Explain what a brand is", "Read a client brief", "Choose a colour palette", "Pair two typefaces"],
    faqs: stdFaqs,
    instructor: "tolu",
    instructorTitle: "Brand designer",
    modules: [
      {
        title: "Brand basics",
        summary: "More than a logo.",
        lessons: [
          { slug: "what-is-a-brand", title: "What is a brand?", minutes: 5, free: true },
          { slug: "reading-a-brief", title: "Reading a client brief", minutes: 6, free: true },
        ],
      },
    ],
  },
];

export const cohortsSeed = [
  {
    slug: "brand-design-cohort",
    title: "Brand Design Cohort",
    subtitle: "Six weeks of live classes with a working designer. Build a small brand identity from brief to logo to style guide.",
    subject: "brand" as const,
    startsOn: "2027-01-08",
    scheduleLabel: "Thursdays, 6:00–7:30 PM WAT",
    seatsTotal: 25,
    seatsReserved: 18,
    priceKobo: 60_000_00,
    minAge: 16,
    instructorName: "Tolu Adeyemi",
    instructorTitle: "Brand designer",
    weeks: [
      { title: "Brand basics", summary: "What a brand is, and reading a client brief" },
      { title: "Research & mood", summary: "Audience, competitors and a mood board" },
      { title: "Logo sketching", summary: "From 30 sketches to 3 directions" },
      { title: "Colour & type", summary: "Choosing a palette and type pair that fit" },
      { title: "Style guide", summary: "Rules that keep a brand consistent" },
      { title: "Presentations", summary: "Present your brand and get feedback" },
    ],
    fitChecks: [
      "You’re new to brand design, or self-taught",
      "You can join most Thursday evenings",
      "You have a phone or laptop with internet",
    ],
    faqs: [
      { q: "What if I miss a session?", a: "Every session is recorded. Watch it later and post questions in the cohort space." },
      { q: "What if the cohort is full?", a: "Join the waitlist. If a seat opens we’ll hold it for you for 24 hours, and we’ll tell you when the next cohort starts." },
    ],
  },
];

export const plansSeed = [
  { id: "plus_monthly", name: "Academy Plus · Monthly", intervalMonths: 1, priceKobo: 4_500_00 },
  { id: "plus_quarterly", name: "Academy Plus · 3 months", intervalMonths: 3, priceKobo: 12_000_00 },
  { id: "plus_yearly", name: "Academy Plus · Yearly", intervalMonths: 12, priceKobo: 40_500_00 },
];
