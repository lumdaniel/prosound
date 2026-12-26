import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronsLeft, ChevronsRight, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { NAV } from '@/app/nav';
import { cn } from '@/lib/utils';
import { useMediaQuery, useSettings } from '@/lib/hooks';
import { Button, LedMeter } from '@/components/ui';
import { CommandPalette } from './CommandPalette';

function Logo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-accent/30 bg-gradient-to-br from-surface-3 to-bg shadow-glow">
        <div className="flex h-5 items-end gap-[2px]">
          {[0.5, 0.9, 1, 0.7, 0.4].map((h, i) => (
            <span
              key={i}
              className="w-[3px] origin-bottom animate-meter-bounce rounded-full bg-gradient-to-t from-accent to-amber"
              style={{ height: `${h * 100}%`, animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
      {!collapsed && (
        <div className="leading-none">
          <p className="font-lcd text-lg font-bold tracking-[0.12em] text-fg">
            PRO<span className="text-accent">SOUND</span>
          </p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-subtle">Live Sound Engineering</p>
        </div>
      )}
    </div>
  );
}

function SidebarContent({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {NAV.map((group) => (
        <div key={group.label}>
          {!collapsed && <p className="label-caps mb-2 px-3">{group.label}</p>}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      collapsed && 'justify-center px-0',
                      isActive ? 'text-fg' : 'text-muted hover:bg-surface-3/50 hover:text-fg',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 rounded-xl border border-accent/25 bg-gradient-to-r from-accent/15 to-transparent"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      {isActive && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-accent shadow-glow" />}
                      <item.icon className={cn('relative h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-110', isActive && 'text-accent')} />
                      {!collapsed && <span className="relative truncate">{item.label}</span>}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { settings, update } = useSettings();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const collapsed = isDesktop && settings.sidebarCollapsed;

  useEffect(() => setMobileOpen(false), [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleTheme = () => update({ theme: settings.theme === 'dark' ? 'light' : 'dark' });

  return (
    <div className={cn('app-backdrop flex h-full', !settings.animations && 'reduce-motion')}>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'relative z-30 hidden shrink-0 flex-col border-r border-line/60 bg-surface/70 backdrop-blur-xl transition-[width] duration-300 lg:flex',
          collapsed ? 'w-[76px]' : 'w-[260px]',
        )}
      >
        <div className="absolute inset-0 -z-10 bg-brushed opacity-60" />
        <div className={cn('flex h-16 items-center border-b border-line/60 px-4', collapsed && 'justify-center px-0')}>
          <Logo collapsed={collapsed} />
        </div>
        <SidebarContent collapsed={collapsed} />
        <div className={cn('border-t border-line/60 p-3', collapsed && 'flex flex-col items-center')}>
          {!collapsed && (
            <div className="panel-inset mb-3 flex items-center gap-3 p-3">
              <div className="flex gap-1">
                <LedMeter segments={10} />
                <LedMeter segments={10} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{settings.engineerName || 'Sound Engineer'}</p>
                <p className="truncate text-[10px] text-subtle">{settings.organisation || 'ProSound workstation'}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] text-led">
                  <span className="h-1.5 w-1.5 animate-led-pulse rounded-full bg-led" /> Local DB online
                </p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size={collapsed ? 'icon' : 'sm'}
            className="w-full justify-center"
            onClick={() => update({ sidebarCollapsed: !settings.sidebarCollapsed })}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" /> Collapse</>}
          </Button>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && !isDesktop && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line bg-surface lg:hidden"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            >
              <div className="flex h-16 items-center justify-between border-b border-line/60 px-4">
                <Logo collapsed={false} />
                <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line/60 bg-bg/70 px-4 backdrop-blur-xl sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="lg:hidden">
            <Logo collapsed />
          </div>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="group flex h-10 max-w-md flex-1 items-center gap-3 rounded-xl border border-line bg-surface-2/80 px-3 text-sm text-subtle transition hover:border-accent/40"
          >
            <Search className="h-4 w-4 group-hover:text-accent" />
            <span className="hidden truncate sm:inline">Search events, FX, gear, topics…</span>
            <span className="sm:hidden">Search…</span>
            <kbd className="ml-auto hidden rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-1.5 md:flex">
              <span className="h-2 w-2 animate-led-pulse rounded-full bg-led shadow-glow-led" />
              <span className="font-mono text-[11px] text-muted">48 kHz · SYNC</span>
            </div>
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle light/dark theme">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={settings.theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                  {settings.theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
        </header>
        <main className="relative flex-1 overflow-y-auto" id="main-scroll">
          {children}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
