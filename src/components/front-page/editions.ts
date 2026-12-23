/**
 * The newspapers on the table: one lead story per project. Every line is a plain retelling of the
 * project's entry in data/projects.ts, so keep the two in step.
 */
export interface Edition {
  slug: string;
  name: string;
  headline: [string, string];
  deck: string;
  body: string;
}

/** Top of the pile first. */
export const editions: Edition[] = [
  {
    slug: 'gigshield',
    name: 'GigShield',
    headline: ['Rain stops work.', 'Pay still arrives.'],
    deck: 'Income protection for delivery riders that pays out by itself.',
    body: 'When heavy rain, hazardous air or a platform outage cuts into a rider’s working hours, GigShield sends the money on its own. There are no forms to fill in and no claims to chase. Payouts are triggered by what is happening where the rider is, and the whole thing runs on an Express API with Supabase behind it. Visitors are met by a landing page built in 3D with React and Three.js, which is the figure you can see moving in the picture.',
  },
  {
    slug: 'doctor-consultation-site',
    name: 'richarani.in',
    headline: ['The doctor', 'is online.'],
    deck: 'A physician’s whole practice, run from one website.',
    body: 'Patients of Dr. Richa Rani pick a time, pay, and talk to her on WhatsApp. Each slot is held while the payment goes through and checked again before it is confirmed, so two patients can never take the same one. They can reschedule, and messages tell them when a booking is received, confirmed and due. The site speaks English, Hindi, Punjabi and Russian and installs like an app. Behind it, a dashboard keeps the calendar, patients and notes in one place.',
  },
  {
    slug: 'luxe',
    name: 'Luxe',
    headline: ['The clothes shop', 'with no closing time.'],
    deck: 'Browse, pay and track an order, day or night.',
    body: 'Luxe is a clothing store that lives online. Shoppers look through the catalogue, fill a cart, pay, and follow the order until it arrives. Behind the counter there is an admin dashboard for managing stock and seeing how customers behave. It is built with React and Node.js, keeps its records in PostgreSQL and takes payments through Stripe. Every shopper signs in to an account of their own, and the shop front reaches its records through a REST API.',
  },
  {
    slug: 'knot-ai',
    name: 'Knot.ai',
    headline: ['Five interviewers.', 'None of them human.'],
    deck: 'A spoken practice interview that changes with every answer.',
    body: 'Knot.ai puts a candidate in front of five AI interviewers and lets them talk. The panel listens, adapts to each answer and hands over between rounds without repeating itself. You can interrupt, as you would a person. Afterwards it writes a report, and it may only quote things the candidate really said, because every quotation is checked against the transcript first. Questions get harder after a good run and easier after a bad one.',
  },
  {
    slug: 'hospitality-ai',
    name: 'Hospitality.ai',
    headline: ['The fine print,', 'in plain words.'],
    deck: 'Software that reads a health policy and shows its sources.',
    body: 'Hospitality.ai reads a health insurance policy and explains what it covers in ordinary language. Every answer points back to the line it came from and is marked exact, fuzzy or unverified. It ranks hospitals and rooms against the terms of the policy, then stays with the patient through admission, tests, the procedure and recovery. It was built for the GE HealthCare Precision Care Challenge 2026.',
  },
];

/** The other stories, in the order they follow this one. They are printed below the fold. */
export const alsoInside = (slug: string) => {
  const at = editions.findIndex((e) => e.slug === slug);
  return [...editions.slice(at + 1), ...editions.slice(0, at)];
};
