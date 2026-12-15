import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { CaseStudyPage } from './pages/CaseStudyPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import type {
  MergedProject,
  SiteContactSettings,
  SyncMetadata,
} from './types/portfolio.ts';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  const [projects, setProjects] = useState<MergedProject[]>([]);
  const [syncMeta, setSyncMeta] = useState<SyncMetadata | null>(null);
  const [contact, setContact] = useState<SiteContactSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [contactSubject, setContactSubject] = useState<string | undefined>(
    undefined
  );

  const loadPublicData = useCallback(async () => {
    try {
      const [projRes, siteRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/site'),
      ]);
      if (projRes.ok) {
        const projData = (await projRes.json()) as {
          projects: MergedProject[];
          syncMeta: SyncMetadata;
        };
        setProjects(projData.projects || []);
        setSyncMeta(projData.syncMeta || null);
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

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const openCaseStudy = useCallback(
    (slug: string) => {
      navigate(`/projetos/${encodeURIComponent(slug)}`);
    },
    [navigate]
  );

  const requestPrivateDemo = useCallback(
    (projectTitle: string) => {
      setContactSubject(`Demonstração privada: ${projectTitle}`);
      navigate('/contato');
    },
    [navigate]
  );

  const selectService = useCallback(
    (serviceName: string) => {
      setContactSubject(serviceName);
      navigate('/contato');
    },
    [navigate]
  );

  const caseStudySlug = currentPath.startsWith('/projetos/')
    ? decodeURIComponent(currentPath.slice('/projetos/'.length))
    : null;

  const activeCaseStudyProject = caseStudySlug
    ? projects.find(
        (p) => p.slug === caseStudySlug || p.technical.name === caseStudySlug
      ) || null
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#06080D] dark:text-slate-100">
      <Navbar
        currentPath={currentPath}
        onNavigate={(path) => {
          setContactSubject(undefined);
          navigate(path);
        }}
      />

      <div className="flex-1">
        {currentPath === '/' && (
          <HomePage
            projects={projects}
            syncMeta={syncMeta}
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigate}
            onOpenCaseStudy={openCaseStudy}
            onRequestPrivateDemo={requestPrivateDemo}
          />
        )}

        {currentPath === '/projetos' && (
          <ProjectsPage
            projects={projects}
            syncMeta={syncMeta}
            loading={loading}
            onOpenCaseStudy={openCaseStudy}
            onRequestPrivateDemo={requestPrivateDemo}
            onNavigate={navigate}
          />
        )}

        {caseStudySlug !== null && (
          <CaseStudyPage
            project={activeCaseStudyProject}
            loading={loading}
            onBack={() => navigate('/projetos')}
            onRequestPrivateDemo={requestPrivateDemo}
          />
        )}

        {currentPath === '/servicos' && (
          <ServicesPage onSelectService={selectService} />
        )}

        {currentPath === '/sobre' && (
          <AboutPage
            totalProjects={syncMeta?.totalProjects ?? projects.length}
            onNavigate={navigate}
          />
        )}

        {currentPath === '/contato' && (
          <ContactPage contact={contact} initialSubject={contactSubject} />
        )}

        {currentPath === '/admin' && (
          <AdminPage onCatalogUpdated={() => void loadPublicData()} />
        )}

        {currentPath !== '/' &&
          currentPath !== '/projetos' &&
          caseStudySlug === null &&
          currentPath !== '/servicos' &&
          currentPath !== '/sobre' &&
          currentPath !== '/contato' &&
          currentPath !== '/admin' && (
            <HomePage
              projects={projects}
              syncMeta={syncMeta}
              theme={theme}
              onToggleTheme={toggleTheme}
              onNavigate={navigate}
              onOpenCaseStudy={openCaseStudy}
              onRequestPrivateDemo={requestPrivateDemo}
            />
          )}
      </div>

      <Footer
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        contact={contact}
      />
    </div>
  );
}
