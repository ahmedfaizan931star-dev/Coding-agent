import { Brush, ScanLine, ShieldCheck, Sparkles, Stethoscope, Smile } from "lucide-react";

export const treatmentGroups = ["All treatments", "General & family", "Cosmetic & restorative"] as const;

export const treatments = [
  {
    name: "Exam & cleaning",
    group: treatmentGroups[1],
    icon: ShieldCheck,
    intro: "Routine checkups, professional cleaning, and a closer look at your oral health.",
    detail: "A routine visit can include a review of your dental history, an exam of your teeth and gums, and a professional cleaning. A dental team can explain how often to return based on your individual needs.",
  },
  {
    name: "Cosmetic dentistry",
    group: treatmentGroups[2],
    icon: Sparkles,
    intro: "Discuss whitening, bonding, or other options for the look of your smile.",
    detail: "A cosmetic consultation is a chance to talk about your goals and compare options such as whitening or bonding. A dentist can explain suitability, expected results, and follow-up care.",
  },
  {
    name: "Clear aligners",
    group: treatmentGroups[2],
    icon: ScanLine,
    intro: "Explore a removable option for straightening eligible smiles.",
    detail: "An assessment helps determine whether clear aligners are appropriate for your teeth and bite. A treatment plan can explain the expected schedule and how progress would be monitored.",
  },
  {
    name: "Restorative care",
    group: treatmentGroups[2],
    icon: Stethoscope,
    intro: "Understand options for repairing damaged teeth or replacing missing ones.",
    detail: "After an assessment, a dentist can discuss options such as a filling, crown, or tooth replacement. The recommended approach depends on your oral health and the condition of the tooth.",
  },
  {
    name: "Children’s dentistry",
    group: treatmentGroups[1],
    icon: Smile,
    intro: "Age-appropriate visits that help children get familiar with the dental chair.",
    detail: "A children’s visit can include a gentle exam, a conversation about brushing habits, and time for parents or caregivers to ask questions.",
  },
  {
    name: "Gum health",
    group: treatmentGroups[1],
    icon: Brush,
    intro: "An assessment of your gums and guidance on day-to-day care.",
    detail: "A gum evaluation can include checking for inflammation and measuring the spaces around the teeth. A dentist can discuss whether routine care or further assessment is appropriate.",
  },
];

export const faqs = [
  {
    question: "What happens at a first visit?",
    answer: "A first visit usually begins with a conversation about what brought you in. A dentist can then examine your teeth and gums and explain any recommended next steps.",
  },
  {
    question: "Can I try the appointment form?",
    answer: "Yes. Choose a treatment, a preferred date, and a sample time. The form shows an example confirmation without making a booking or sending your choices anywhere.",
  },
  {
    question: "How do I know which treatment to choose?",
    answer: "If you’re unsure, start with an exam. A dental professional can help you understand the options after learning more about your needs.",
  },
  {
    question: "Is this a real clinic website?",
    answer: "Faizan Dental is a showcase built for clients. It illustrates how a dental practice website could work.",
  },
];
