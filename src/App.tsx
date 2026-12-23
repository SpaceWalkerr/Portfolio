import { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import MagneticCursor from './components/ui/magnetic-cursor';
import Hero from './components/Hero';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import CommandPaletteLauncher from './components/CommandPaletteLauncher';
import { useIdle } from './hooks/useIdle';

// Everything below the hero is code-split: the first paint only needs the
// masthead, and the long-form copy (experience reports, articles, the
// certificate archive) streams in right behind it.
// In these sections write an <img>'s loading="lazy" before its src. React sets them in that order, and
// while one section waits for another, a src set first makes Chrome fetch the picture straight away.
import { book, novel } from './data/book';
const About = lazy(() => import('./components/About'));
const Book = lazy(() => import('./components/Book'));
const DevDesk = lazy(() => import('./components/DevDesk'));
const Medium = lazy(() => import('./components/Medium'));
const Guides = lazy(() => import('./components/Guides'));
const Scoreboard = lazy(() => import('./components/Scoreboard'));
const Skills = lazy(() => import('./components/Skills'));
const Experience = lazy(() => import('./components/Experience'));
const Education = lazy(() => import('./components/Education'));
const Projects = lazy(() => import('./components/Projects'));
const Certifications = lazy(() => import('./components/Certifications'));
const Blog = lazy(() => import('./components/Blog'));
const Contact = lazy(() => import('./components/Contact'));
const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ChangelogPage = lazy(() => import('./pages/ChangelogPage'));
const BookPage = lazy(() => import('./pages/BookPage'));
const BooksPage = lazy(() => import('./pages/BooksPage'));
const PuzzlePage = lazy(() => import('./pages/PuzzlePage'));
const EasterEggs = lazy(() => import('./components/EasterEggs'));
const AskEditor = lazy(() => import('./components/AskEditor'));

/**
 * The home page arrives as finished HTML (scripts/prerender.mjs). React replaces it on mount, so the
 * saved sections are kept here, before that happens, and stay on screen until the live ones load.
 */
const savedSections = document.getElementById('sections')?.innerHTML;
const SectionFallback = () =>
  savedSections ? (
    <div id="sections" dangerouslySetInnerHTML={{ __html: savedSections }} />
  ) : (
    <div className="min-h-screen bg-paper" aria-hidden="true" />
  );
const PageFallback = () => <div className="min-h-screen bg-paper" aria-hidden="true" />;

export type Theme = 'day' | 'night' | 'sepia';

const Home = () => {
  const { hash } = useLocation();

  // Deep links like /#projects (e.g. arriving from a project page) scroll to the section.
  // Re-align a few times as below-the-fold sections keep growing while data/images load.
  // Sections are lazy, so the target may not exist on the first tick — look it up each time.
  useEffect(() => {
    if (!hash) return;
    const timers = [0, 150, 400, 800, 1400, 2200].map((d, i) =>
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: i === 0 ? 'auto' : 'smooth' });
      }, d)
    );
    return () => timers.forEach(clearTimeout);
  }, [hash]);

  return (
    <>
      <Hero />
      <Suspense fallback={<SectionFallback />}>
        <div id="sections">
          <About />
          <Book />
          <DevDesk />
          <Medium />
          <Guides />
          <Scoreboard />
          <Skills />
          <Experience />
          <Education />
          <Projects />
          <Certifications />
          <Blog />
          <Contact />
        </div>
      </Suspense>
    </>
  );
};

function App() {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem('press-theme');
      if (stored === 'night' || stored === 'sepia') return stored;
    } catch {
      /* storage unavailable */
    }
    return 'day';
  });

  // Apply theme to <html> and persist
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('press-theme', theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  const setTheme = (next: Theme) => setThemeState(next);
  // The Letters Desk isn't needed for first paint — load it once the page settles
  const idle = useIdle(2500);

  return (
    <div className="min-h-screen bg-paper">
      <MagneticCursor />
      {/* Skip to main content link for keyboard/screen-reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-6 focus:py-3 focus:bg-ink focus:text-paper focus:font-monopress focus:uppercase focus:tracking-[0.16em] focus:text-xs focus:outline-none"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      <Navbar theme={theme} onSetTheme={setTheme} />
      <CommandPaletteLauncher theme={theme} onSetTheme={setTheme} />
      <main id="main-content">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/book" element={<BookPage b={book} />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/books/above-the-clouds" element={<BookPage b={novel} />} />
            <Route path="/changelog" element={<ChangelogPage />} />
            <Route path="/puzzle" element={<PuzzlePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <BackToTop />
      {/* Vercel Web Analytics — cookieless page views; route changes are tracked automatically */}
      <Analytics />
      {idle && (
        <Suspense fallback={null}>
          <AskEditor />
          <EasterEggs />
        </Suspense>
      )}
    </div>
  );
}

export default App;
