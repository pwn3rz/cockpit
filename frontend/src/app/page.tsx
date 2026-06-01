'use client';

import React from 'react';
import {
  Header,
  HeaderName,
  HeaderGlobalBar,
  HeaderGlobalAction,
  SkipToContent,
  Content,
  Grid,
  Column,
  Modal,
  Button,
  Tile
} from '@carbon/react';
import { UserAvatar, Search, Portfolio, Tools, Industry, Security, Edit, Application, Document, Folder, Idea, Launch, Settings, Task, Terminal, User, Cloud, DataBase, ChartBar, TrashCan, Favorite, Close, ChevronRight } from '@carbon/icons-react';

import { CategoryCard } from '@/components/CategoryCard';
import { useBackgroundSettings, BackgroundLayer, CockpitSettingsModal, getEffectStyle } from '@/components/BackgroundFeature';
import { useAppGroups } from '@/hooks/useAppGroups';
import { useRecentApps } from '@/hooks/useRecentApps';
import { useFavoriteApps } from '@/hooks/useFavoriteApps';
import { AppIcon, ICON_MAP } from '@/components/AppIcon';

function RealtimeClock({ format = 'DD MMM YYYY, HH:mm:ss', utcOffsetMinutes }: { format?: string, utcOffsetMinutes?: number }) {
  const [timeStr, setTimeStr] = React.useState('');

  React.useEffect(() => {
    const updateTime = () => {
      let d = new Date();
      if (utcOffsetMinutes !== undefined) {
        const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
        d = new Date(utc + (utcOffsetMinutes * 60000));
      }
      
      const pad = (n: number) => n.toString().padStart(2, '0');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

      let f = format;
      f = f.replace('YYYY', d.getFullYear().toString());
      f = f.replace('MMMM', fullMonths[d.getMonth()]);
      f = f.replace('MMM', months[d.getMonth()]);
      f = f.replace('MM', pad(d.getMonth() + 1));
      f = f.replace('dddd', days[d.getDay()]);
      f = f.replace('DD', pad(d.getDate()));
      f = f.replace('HH', pad(d.getHours()));
      f = f.replace('hh', pad(d.getHours() % 12 || 12));
      f = f.replace('mm', pad(d.getMinutes()));
      f = f.replace('ss', pad(d.getSeconds()));
      f = f.replace('A', d.getHours() >= 12 ? 'PM' : 'AM');
      
      setTimeStr(f);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [format, utcOffsetMinutes]);

  if (!timeStr) return <div style={{ width: '220px' }} />; // placeholder to avoid layout shift

  return (
    <div style={{ fontSize: '1.25rem', fontWeight: 500, color: 'inherit' }}>
      {timeStr}
    </div>
  );
}

const ANNOUNCEMENTS = [
  {
    tag: 'NEW ANNOUNCEMENT',
    title: 'Seatrium System Upgrade Schedule',
    desc: 'Please be informed that Cockpit Dashboard will undergo scheduled maintenance on June 15, 2026 from 00:00 to 04:00 UTC. Some applications may experience brief interruptions.',
    buttonText: 'Read Full Details'
  },
  {
    tag: 'POLICY UPDATE',
    title: 'Updated IT Security Guidelines',
    desc: 'A new revision of the internal IT Security Policy has been published. All employees must acknowledge the changes by June 30.',
    buttonText: 'Review Policy'
  },
  {
    tag: 'MAINTENANCE',
    title: 'Server Migration for HR Portal',
    desc: 'The HR portal will be migrated to the new cloud infrastructure this weekend. Expect downtime between Saturday 22:00 and Sunday 02:00.',
    buttonText: 'More Info'
  }
];

function AnnouncementSlider() {
  const [index, setIndex] = React.useState(0);
  const [fadeKey, setFadeKey] = React.useState(0);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
      setFadeKey((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    setFadeKey((prev) => prev + 1);
  };

  const current = ANNOUNCEMENTS[index];

  return (
    <Tile className="premium-tile" style={{ padding: '1.5rem', width: '100%', borderTop: '4px solid var(--cds-interactive-01)', display: 'flex', flexDirection: 'column', position: 'relative', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Announcement</h3>
        <button onClick={handleNext} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cds-text-secondary)' }} aria-label="Next Announcement">
          <ChevronRight size={20} />
        </button>
      </div>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.5s ease-in-out' }} key={fadeKey}>
        <div style={{ display: 'inline-block', background: 'var(--cds-layer-02)', color: 'var(--cds-text-primary)', border: '1px solid var(--cds-border-subtle)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, alignSelf: 'flex-start', marginBottom: '1rem' }}>
          {current.tag}
        </div>
        <h4 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--cds-text-primary)' }}>{current.title}</h4>
        <p style={{ fontSize: '0.875rem', color: 'var(--cds-text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
          {current.desc.length > 120 ? current.desc.substring(0, 120) + '...' : current.desc}
        </p>
        <div style={{ marginTop: 'auto' }}>
          <Button kind="tertiary" size="sm" renderIcon={Launch} onClick={() => setIsModalOpen(true)}>{current.buttonText}</Button>
        </div>
      </div>
      
      <Modal
        open={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        passiveModal
        modalHeading={current.title}
      >
        <div style={{ marginBottom: '1rem' }}>
          <span style={{ display: 'inline-block', background: 'var(--cds-layer-02)', color: 'var(--cds-text-primary)', border: '1px solid var(--cds-border-subtle)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
            {current.tag}
          </span>
        </div>
        <p style={{ fontSize: '1rem', color: 'var(--cds-text-secondary)', lineHeight: 1.6 }}>
          {current.desc}
        </p>
      </Modal>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(10px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </Tile>
  );
}

function MonthlyNewsletter() {
  return (
    <Tile className="premium-tile" style={{ padding: '1.5rem', width: '100%', borderTop: '4px solid var(--cds-interactive-01)', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Monthly Newsletter</h3>
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'var(--cds-layer-02)', padding: '1rem', borderRadius: '8px' }}>
        <div style={{ width: '60px', height: '80px', background: 'var(--cds-layer-03)', borderRadius: '4px', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--cds-border-subtle)' }}>
          <img src="https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=200&auto=format&fit=crop" alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--cds-text-secondary)', marginBottom: '0.25rem' }}>June 2026 Edition</div>
          <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', lineHeight: 1.2, color: 'var(--cds-text-primary)' }}>Innovating the Future of Engineering</h4>
          <Button kind="tertiary" size="sm" style={{ paddingLeft: '0.5rem', paddingRight: '0.5rem', minHeight: '2rem' }}>Download PDF</Button>
        </div>
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--cds-border-subtle)' }}>
        <a href="#" style={{ fontSize: '0.875rem', color: 'var(--cds-link-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          View Past Editions <Launch size={12} />
        </a>
      </div>
    </Tile>
  );
}

export default function DashboardPage() {
  const { bgState, updateState, isLoaded: bgLoaded } = useBackgroundSettings();
  const { appGroups, updateAppGroups, isLoaded: appLoaded } = useAppGroups();
  const { recentApps, addRecentApp, clearRecentApps } = useRecentApps();
  const { favoriteApps, addFavorite, removeFavorite } = useFavoriteApps();
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = React.useState(false);

  // Derive recent links for rendering
  const recentLinks = React.useMemo(() => {
    return recentApps.map(ra => {
      const group = appGroups.find(g => g.id === ra.groupId);
      if (!group) return null;
      const link = group.links.find(l => l.id === ra.linkId);
      if (!link) return null;
      return { group, link };
    }).filter(Boolean) as { group: any, link: any }[];
  }, [recentApps, appGroups]);

  // Derive favorite links for rendering
  const favoriteLinks = React.useMemo(() => {
    return favoriteApps.map(fa => {
      const group = appGroups.find(g => g.id === fa.groupId);
      if (!group) return null;
      const link = group.links.find(l => l.id === fa.linkId);
      if (!link) return null;
      return { group, link };
    }).filter(Boolean) as { group: any, link: any }[];
  }, [favoriteApps, appGroups]);

  React.useEffect(() => {
    const handleAppClicked = (e: Event) => {
      const { groupId, linkId } = (e as CustomEvent).detail;
      addRecentApp(groupId, linkId);
    };
    const handleAddFavorite = (e: Event) => {
      const { groupId, linkId } = (e as CustomEvent).detail;
      addFavorite(groupId, linkId);
    };
    window.addEventListener('app_clicked', handleAppClicked);
    window.addEventListener('add_favorite_app', handleAddFavorite);
    return () => {
      window.removeEventListener('app_clicked', handleAppClicked);
      window.removeEventListener('add_favorite_app', handleAddFavorite);
    };
  }, [addRecentApp, addFavorite]);

  if (!bgLoaded || !appLoaded) return null;

  return (
    <>
      <BackgroundLayer bgState={bgState} />
      <CockpitSettingsModal 
        open={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        bgState={bgState} 
        onSave={updateState} 
        appGroups={appGroups}
        onSaveGroups={updateAppGroups}
      />
      <Modal
        open={isLoginModalOpen}
        onRequestClose={() => setIsLoginModalOpen(false)}
        passiveModal
        modalHeading="Sign In to Seatrium Cockpit"
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1rem 1rem 2rem 1rem' }}>
          <div style={{ background: 'var(--cds-layer-02)', padding: '1rem', borderRadius: '50%', marginBottom: '1.5rem' }}>
            <UserAvatar size={48} style={{ color: 'var(--cds-interactive-01)' }} />
          </div>
          <p style={{ marginBottom: '2.5rem', textAlign: 'center', color: 'var(--cds-text-secondary)', lineHeight: 1.5 }}>
            Please authenticate using your corporate Single Sign-On provider to access your personalized dashboard and applications.
          </p>
          <Button 
            kind="primary" 
            size="lg" 
            onClick={() => {
              setIsLoginModalOpen(false);
              alert("Redirecting to Keycloak SSO...");
            }}
            style={{ width: '100%', maxWidth: '320px', justifyContent: 'center' }}
          >
            Login with SSO (Keycloak)
          </Button>
        </div>
      </Modal>
      <Header aria-label="Seatrium Cockpit">
        <SkipToContent />
        <HeaderName href="/" prefix="">
          <img src="/seatrium-logo.svg" alt="Seatrium Logo" style={{ height: '24px', marginRight: '8px' }} />
        </HeaderName>
        <HeaderGlobalBar>
          <HeaderGlobalAction aria-label="Search" onClick={() => (window as any).toggleCommandMenu?.()}>
            <Search size={20} />
          </HeaderGlobalAction>
          <HeaderGlobalAction aria-label="User Login" onClick={() => setIsLoginModalOpen(true)}>
            <UserAvatar size={20} />
          </HeaderGlobalAction>
        </HeaderGlobalBar>
      </Header>

      <Content style={{ padding: '1rem', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 3rem)' }}>
        <Grid fullWidth>
          <Column 
            lg={16} md={8} sm={4} 
            className="dashboard-header" 
            style={{ 
              marginBottom: '1rem', 
              padding: '1.5rem', 
              borderRadius: '8px', 
              color: bgState.headerTextColor ?? '#ffffff', 
              ...getEffectStyle(bgState.headerEffect ?? 'blur', bgState.headerOpacity ?? 60)
            }}
          >
            <div className="dashboard-title-row">
              <h1 style={{ margin: 0, fontWeight: 400, color: bgState.headerTextColor ?? '#ffffff' }}>{bgState.headerTitle ?? 'Welcome to Cockpit Dashboard'}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <RealtimeClock format={bgState.clockFormat} utcOffsetMinutes={bgState.utcOffsetMinutes} />
                <button 
                  onClick={() => setIsSettingsOpen(true)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: bgState.headerTextColor ?? '#ffffff', display: 'flex', alignItems: 'center', padding: 0 }}
                  aria-label="Edit Background Settings"
                >
                  <Settings size={24} />
                </button>
              </div>
            </div>
            <p style={{ margin: 0, color: bgState.headerTextColor ?? '#ffffff', opacity: 0.8 }}>
              {bgState.headerSubTitle ?? 'Manage your systems efficiently with the Carbon Design System.'}
            </p>
          </Column>
        </Grid>

        {/* NEW: ANNOUNCEMENT & NEWSLETTER SECTION */}
        <Grid fullWidth style={{ marginBottom: '1.5rem' }}>
          <Column lg={10} md={8} sm={4} style={{ display: 'flex', marginBottom: '1rem' }}>
            <AnnouncementSlider />
          </Column>

          <Column lg={6} md={8} sm={4} style={{ display: 'flex', marginBottom: '1rem' }}>
            <MonthlyNewsletter />
          </Column>
        </Grid>


<Grid fullWidth style={{ marginBottom: '1.5rem' }}>
          <Column lg={8} md={4} sm={4} style={{ marginBottom: '1.5rem', display: 'flex' }}>
            <Tile className="premium-tile" style={{ padding: '1.5rem', width: '100%', borderTop: '4px solid var(--cds-interactive-01)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Recent Activity</h3>
                {recentLinks.length > 0 && (
                  <button onClick={clearRecentApps} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--cds-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
                    <TrashCan size={16} /> Clear
                  </button>
                )}
              </div>
              
              {recentLinks.length === 0 ? (
                <p style={{ color: 'var(--cds-text-secondary)', fontSize: '0.875rem' }}>No recent activity.</p>
              ) : (
                <div className="recent-scroll-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(140px, 1fr))', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                  {recentLinks.slice(0, 5).map((item, i) => {
                    const { link, group } = item;
                    const sum = link.name.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0);
                    
                    return (
                      <a 
                        key={link.id + i}
                        href={link.url || '#'}
                        target={link.newTab ? '_blank' : '_self'}
                        rel={link.newTab ? 'noopener noreferrer' : undefined}
                        className="app-box"
                        onClick={() => window.dispatchEvent(new CustomEvent('app_clicked', { detail: { groupId: group.id, linkId: link.id } }))}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'var(--cds-layer-02)', border: '1px solid var(--cds-border-subtle)', borderRadius: '4px', textDecoration: 'none', color: 'inherit', overflow: 'hidden' }}
                        title={link.name}
                      >
                        <AppIcon iconName={link.iconName} fallbackIndex={sum + i} size={16} style={{ color: 'var(--cds-interactive-01)', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.75rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>{link.name}</span>
                      </a>
                    );
                  })}
                </div>
              )}
            </Tile>
          </Column>

          <Column lg={8} md={4} sm={4} style={{ marginBottom: '1.5rem', display: 'flex' }}>
            <Tile className="premium-tile" style={{ padding: '1.5rem', width: '100%', borderTop: '4px solid var(--cds-interactive-01)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Favorite App</h3>
              </div>
              
              {favoriteLinks.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p style={{ color: 'var(--cds-text-secondary)', fontSize: '0.875rem' }}>No favorite apps yet.</p>
                </div>
              ) : (
                <div className="recent-scroll-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(140px, 1fr))', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                  {favoriteLinks.map((item, i) => {
                    const { link, group } = item;
                    const sum = link.name.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0);
                    
                    return (
                      <div key={link.id + i} style={{ position: 'relative' }}>
                        <a 
                          href={link.url || '#'}
                          target={link.newTab ? '_blank' : '_self'}
                          rel={link.newTab ? 'noopener noreferrer' : undefined}
                          className="app-box"
                          onClick={() => window.dispatchEvent(new CustomEvent('app_clicked', { detail: { groupId: group.id, linkId: link.id } }))}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'var(--cds-layer-02)', border: '1px solid var(--cds-border-subtle)', borderRadius: '4px', textDecoration: 'none', color: 'inherit', height: '100%', overflow: 'hidden' }}
                          title={link.name}
                        >
                          <AppIcon iconName={link.iconName} fallbackIndex={sum + i} size={16} style={{ color: 'var(--cds-interactive-01)', flexShrink: 0 }} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>{link.name}</span>
                        </a>
                        <button
                          onClick={() => removeFavorite(link.id)}
                          style={{ position: 'absolute', top: '-6px', right: '-6px', background: 'var(--cds-layer-03)', border: '1px solid var(--cds-border-subtle)', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--cds-icon-primary)', zIndex: 2 }}
                          title="Remove favorite"
                        >
                          <Close size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </Tile>
          </Column>
        </Grid>

        <Grid fullWidth>
          {appGroups.map((group, index) => {
            return (
              <Column lg={4} md={2} sm={4} key={group.id || index} style={{ display: 'flex', flexDirection: 'column', marginBottom: '1.5rem' }}>
                <CategoryCard category={group} />
              </Column>
            );
          })}
        </Grid>

        <footer style={{ textAlign: 'center', padding: '2rem 1rem', marginTop: 'auto', color: bgState.headerTextColor ?? 'var(--cds-text-secondary)', opacity: 0.7, fontSize: '0.875rem' }}>
          Copyright &copy; {new Date().getFullYear()} Seatrium
        </footer>
      </Content>
    </>
  );
}
