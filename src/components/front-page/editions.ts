/**
 * The five lead projects: the newspapers on the table, and the spreads that follow them
 * (LeadStories.tsx). Every line is a plain retelling of the
 * project's entry in data/projects.ts, so keep the two in step.
 */
export interface Edition {
  slug: string;
  name: string;
  /** Two lines. On the paper the deck sits tight under the second, so keep that one free of g, p and y */
  headline: [string, string];
  deck: string;
  body: string;
  /** The one number worth remembering, from the project's own repository */
  fact: { value: string; label: string };
}

/** Top of the pile first. */
export const editions: Edition[] = [
  {
    slug: 'whiteboard-ai',
    name: 'Whiteboard.ai',
    headline: ['Break the database.', 'See what stops.'],
    deck: 'A whiteboard that shows what breaks before an interviewer does.',
    body: 'Draw a system out of real parts, then take one offline. Whiteboard.ai works out from the drawing what stops, what limps on and what would have saved it. People edit the same board together, and an edit marked Saved has reached the database. A design check finds the weak points, and Claude writes a review pinned to the shapes it is about. In a practice interview the interviewer can break a part in the middle of an answer, and the replay keeps the moment.',
    fact: { value: '200/200', label: 'saved edits still there after the server was killed without warning' },
  },
  {
    slug: 'doctor-consultation-site',
    name: 'richarani.in',
    headline: ['The doctor', 'is online.'],
    deck: 'A physician’s whole practice, run from one website.',
    body: 'Patients of Dr. Richa Rani pick a time, pay, and talk to her on WhatsApp. Each slot is held while the payment goes through and checked again before it is confirmed, so two patients can never take the same one. They can reschedule, and messages tell them when a booking is received, confirmed and due. The site speaks English, Hindi, Punjabi and Russian and installs like an app. Behind it, a dashboard keeps the calendar, patients and notes in one place.',
    fact: { value: '4', label: 'languages, picked to suit the visitor: English, Hindi, Punjabi and Russian' },
  },
  {
    slug: 'knot-ai',
    name: 'Knot.ai',
    headline: ['Five interviewers.', 'None of them human.'],
    deck: 'A spoken practice interview that changes with every answer.',
    body: 'Knot.ai puts a candidate in front of five AI interviewers and lets them talk. The panel listens, adapts to each answer and hands over between rounds without repeating itself. You can interrupt, as you would a person. Afterwards it writes a report, and it may only quote things the candidate really said, because every quotation is checked against the transcript first. Questions get harder after a good run and easier after a bad one.',
    fact: { value: '0', label: 'claims in the report without a quote from the transcript to back them' },
  },
  {
    slug: 'hospitality-ai',
    name: 'Hospitality.ai',
    headline: ['The fine print,', 'in plain words.'],
    deck: 'Software that reads a health policy and shows its sources.',
    body: 'Hospitality.ai reads a health insurance policy and explains what it covers in ordinary language. Every answer points back to the line it came from and is marked exact, fuzzy or unverified. It ranks hospitals and rooms against the terms of the policy, then stays with the patient through admission, tests, the procedure and recovery. It was built for the GE HealthCare Precision Care Challenge 2026.',
    fact: { value: '3', label: 'labels for how well a citation checks out: exact, fuzzy or unverified' },
  },
  {
    slug: 'cardbridge',
    name: 'CardBridge',
    headline: ['Your discount.', 'Their card.'],
    deck: 'A marketplace where the database is the referee.',
    body: 'The best price is often tied to a card you do not own. CardBridge finds someone who has it and will buy the thing for you, for a fee. Neither side has to trust the other, because the deal moves through fixed steps and PostgreSQL refuses any that is out of turn. Each step is written to a log that cannot be edited. Identity checks set how much a person may trade, and a dispute freezes the deal until it is settled. The payment and identity providers are stand-ins for now.',
    fact: { value: '6', label: 'steps from match to release, and the database refuses to skip one' },
  },
];

/** The other stories, in the order they follow this one. They are printed below the fold. */
export const alsoInside = (slug: string) => {
  const at = editions.findIndex((e) => e.slug === slug);
  return [...editions.slice(at + 1), ...editions.slice(0, at)];
};
