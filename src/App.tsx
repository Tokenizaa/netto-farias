import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Navbar, type SectionAnchor } from './components/Navbar.tsx';
import { WhatsAppTriageButton } from './components/WhatsAppTriageButton.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { OnePagePortfolio } from './pages/OnePagePortfolio.tsx';
import type {
  MergedProject,
  SiteContactSettings,
} from './types/portfolio.ts';

const SECTION_ORDER: SectionAnchor[] = [
  'inicio',
  'apresentacao',
  'projetos',
  'servicos',
  'competencias',
  'contato',
];

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [activeSection, setActiveSection] = useState<SectionAnchor>('inicio');
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  const [projects, setProjects] = useState<MergedProject[]>([]);
  const [contact, setContact] = useState<SiteContactSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const loadPublicData = useCallback(async () => {
    try {
      const [projRes, siteRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/site'),
      ]);
      if (projRes.ok) {
        const projData = (await projRes.json()) as {
          projects: MergedProject[];
        };
        setProjects(projData.projects || []);
      }
      if (siteRes.ok) {
        const siteData = (await siteRes.json()) as {
          contact: SiteContactSettings;
        };
        setContact(siteData.contact || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isAdminRoute = currentPath === '/admin';

  // Scroll-spy to keep top nav indicator synced with active section
  useEffect(() => {
    if (isAdminRoute) return;

    const handleScroll = () => {
      const scrollMarker = window.scrollY + 140;
      let current: SectionAnchor = 'inicio';
      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAdminRoute, loading]);

  const navigatePath = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateSection = useCallback((section: SectionAnchor) => {
    const wasAdmin = window.location.pathname === '/admin';
    if (wasAdmin || window.location.pathname !== '/') {
      window.history.pushState({}, '', `/#${section}`);
      setCurrentPath('/');
    } else if (window.location.hash !== `#${section}`) {
      window.history.replaceState({}, '', `/#${section}`);
    }

    setActiveSection(section);

    const scrollToEl = () => {
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (wasAdmin) {
      requestAnimationFrame(() => requestAnimationFrame(scrollToEl));
    } else {
      scrollToEl();
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem('nf-theme', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFBFD] text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      <Navbar
        currentPath={currentPath}
        activeSection={activeSection}
        onNavigateSection={navigateSection}
      />

      <div className="flex-1">
        {isAdminRoute ? (
          <AdminPage onCatalogUpdated={() => void loadPublicData()} />
        ) : (
          <OnePagePortfolio
            projects={projects}
            loading={loading}
            contact={contact}
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigateSection={navigateSection}
          />
        )}
      </div>

      <Footer
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigateSection={navigateSection}
        onNavigatePath={navigatePath}
        contact={contact}
      />

      {!isAdminRoute && <WhatsAppTriageButton />}
    </div>
  );
}
