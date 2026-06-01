'use client';

import React, { useState, useEffect } from 'react';
import { Tile, Modal } from '@carbon/react';
import { AppIcon } from './AppIcon';

import { AppLink } from '@/hooks/useAppGroups';

interface CategoryCardProps {
  category: {
    id: string;
    title: string;
    iconName?: string;
    desc: string;
    displayMode: 'text' | 'icon' | 'both';
    links: AppLink[];
  };
}

export function CategoryCard({ category }: CategoryCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [highlightedAppId, setHighlightedAppId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, link: AppLink } | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('contextmenu', handleClickOutside);
    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('contextmenu', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleLocate = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { groupId, linkId, linkIndex } = customEvent.detail;
      
      if (groupId === category.id) {
        if (linkIndex >= 9) {
          setIsModalOpen(true);
        } else {
          const cardEl = document.getElementById(`category-card-${category.id}`);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
        
        setHighlightedAppId(linkId);
        
        setTimeout(() => {
          setHighlightedAppId((prev) => (prev === linkId ? null : prev));
        }, 2500);
      }
    };

    window.addEventListener('locate_application', handleLocate);
    return () => window.removeEventListener('locate_application', handleLocate);
  }, [category.id]);
  
  // Show max 9 apps (3x3 grid)
  const displayedLinks = category.links.slice(0, 9);
  const hasMore = category.links.length > 9;

  return (
    <>
      <Tile id={`category-card-${category.id}`} className="premium-tile" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', padding: '1.5rem', width: '100%', borderTop: '4px solid var(--cds-interactive-01)' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'var(--cds-layer-02)', borderRadius: '8px', marginRight: '1rem' }}>
            <AppIcon iconName={category.iconName} size={24} style={{ color: 'var(--cds-interactive-01)' }} />
          </div>
          <h3 style={{ margin: 0, fontWeight: 600, fontSize: 'clamp(0.9rem, 1.5vw + 0.2rem, 1.15rem)', lineHeight: 1.2, wordBreak: 'break-word' }}>{category.title}</h3>
        </div>
        
        <p style={{ color: 'var(--cds-text-secondary)', marginBottom: '1.5rem', fontSize: '0.875rem', lineHeight: '1.4' }}>
          {category.desc}
        </p>

        <div className="app-grid">
          {displayedLinks.map((link, i) => {
            const sum = link.name.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0);
            const isBoth = category.displayMode === 'both';
            const isIconOnly = category.displayMode === 'icon';
            const isTextOnly = category.displayMode === 'text';

            return (
              <a 
                href={link.url || '#'} 
                target={link.newTab ? '_blank' : '_self'}
                rel={link.newTab ? 'noopener noreferrer' : undefined}
                key={link.id || i} 
                className={`app-box ${highlightedAppId === link.id ? 'app-highlight' : ''}`} 
                onClick={() => window.dispatchEvent(new CustomEvent('app_clicked', { detail: { groupId: category.id, linkId: link.id } }))}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setContextMenu({ x: e.clientX, y: e.clientY, link });
                }}
                style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: isIconOnly ? 'center' : 'flex-start', padding: '0.75rem', background: 'var(--cds-layer-01)', borderRadius: '4px', border: '1px solid var(--cds-border-subtle)', textAlign: isIconOnly ? 'center' : 'left', minHeight: '60px', cursor: 'pointer', transition: 'background 0.2s ease, border-color 0.2s ease', gap: '0.5rem', textDecoration: 'none', color: 'inherit', overflow: 'hidden' }}
                title={link.name}
              >
                {!isTextOnly && <AppIcon iconName={link.iconName} size={isIconOnly ? 24 : 16} fallbackIndex={sum + i} style={{ color: 'var(--cds-interactive-01)', flexShrink: 0 }} />}
                {!isIconOnly && <span style={{ fontSize: '0.75rem', fontWeight: 500, flex: 1, textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{link.name}</span>}
              </a>
            );
          })}
        </div>

        {hasMore && (
          <div style={{ marginTop: 'auto', textAlign: 'center' }}>
            <button 
              onClick={() => setIsModalOpen(true)}
              style={{ background: 'transparent', border: 'none', color: 'var(--cds-link-01)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'underline' }}
            >
              More list...
            </button>
          </div>
        )}
      </Tile>

      <Modal
        open={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        modalHeading={`${category.title} Apps`}
        passiveModal
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', padding: '1rem 0' }}>
          {category.links.map((link, i) => {
            const sum = link.name.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0);
            const isBoth = category.displayMode === 'both';
            const isIconOnly = category.displayMode === 'icon';
            const isTextOnly = category.displayMode === 'text';

            return (
              <a 
                href={link.url || '#'} 
                target={link.newTab ? '_blank' : '_self'}
                rel={link.newTab ? 'noopener noreferrer' : undefined}
                key={link.id || i} 
                className={`app-box ${highlightedAppId === link.id ? 'app-highlight' : ''}`} 
                onClick={() => window.dispatchEvent(new CustomEvent('app_clicked', { detail: { groupId: category.id, linkId: link.id } }))}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setContextMenu({ x: e.clientX, y: e.clientY, link });
                }}
                style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: isIconOnly ? 'center' : 'flex-start', padding: '0.75rem', background: 'var(--cds-layer-02)', borderRadius: '4px', border: '1px solid var(--cds-border-subtle)', textAlign: isIconOnly ? 'center' : 'left', minHeight: '60px', cursor: 'pointer', transition: 'background 0.2s ease, border-color 0.2s ease', gap: '0.5rem', textDecoration: 'none', color: 'inherit', overflow: 'hidden', minWidth: 0 }}
                title={link.name}
              >
                {!isTextOnly && <AppIcon iconName={link.iconName} size={isIconOnly ? 28 : 20} fallbackIndex={sum + i} style={{ color: 'var(--cds-interactive-01)', flexShrink: 0 }} />}
                {!isIconOnly && <span style={{ fontSize: '0.875rem', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{link.name}</span>}
              </a>
            );
          })}
        </div>
      </Modal>

      {contextMenu && (() => {
        let favs: any[] = [];
        try {
          favs = JSON.parse(localStorage.getItem('seatrium_favorite_apps') || '[]');
        } catch(e) {}
        
        const isFav = favs.some((f: any) => f.linkId === contextMenu.link.id);
        const maxReached = favs.length >= 5;
        const isDisabled = isFav || maxReached;

        return (
          <div style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 9999,
            background: 'var(--cds-ui-background, #ffffff)',
            border: '1px solid var(--cds-border-subtle)',
            borderRadius: '4px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            padding: '0.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            minWidth: '150px'
          }}>
            <button 
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--cds-text-primary)', textAlign: 'left', width: '100%', borderRadius: '2px' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--cds-layer-hover-01)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              onClick={() => {
                 window.dispatchEvent(new CustomEvent('app_clicked', { detail: { groupId: category.id, linkId: contextMenu.link.id } }));
                 if (contextMenu.link.newTab) window.open(contextMenu.link.url, '_blank');
                 else window.location.href = contextMenu.link.url;
              }}
            >
              <svg width="16" height="16" viewBox="0 0 32 32" fill="currentColor"><path d="M16 4L6 14l1.41 1.41L15 7.83V28h2V7.83l7.59 7.58L26 14 16 4z"/></svg> Open
            </button>
            <button 
              disabled={isDisabled}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: 'transparent', border: 'none', cursor: isDisabled ? 'not-allowed' : 'pointer', color: 'var(--cds-text-primary)', textAlign: 'left', width: '100%', borderRadius: '2px', opacity: isDisabled ? 0.5 : 1 }}
              onMouseEnter={(e) => { if (!isDisabled) e.currentTarget.style.background = 'var(--cds-layer-hover-01)'; }}
              onMouseLeave={(e) => { if (!isDisabled) e.currentTarget.style.background = 'transparent'; }}
              onClick={() => {
                if (!isDisabled) {
                  window.dispatchEvent(new CustomEvent('add_favorite_app', { detail: { groupId: category.id, linkId: contextMenu.link.id } }));
                }
              }}
            >
              <svg width="16" height="16" viewBox="0 0 32 32" fill="currentColor"><path d="M22.45,6a5.47,5.47,0,0,1,3.91,1.64,5.7,5.7,0,0,1,0,8l-9.61,9.75a1,1,0,0,1-1.42,0L5.64,15.64a5.7,5.7,0,0,1,0-8,5.48,5.48,0,0,1,7.82,0L16,10.24l2.53-2.58A5.44,5.44,0,0,1,22.45,6m0-2a7.47,7.47,0,0,0-5.34,2.24L16,7.41l-1.11-1.13a7.49,7.49,0,0,0-10.68,0,7.72,7.72,0,0,0,0,10.82l9.67,9.81a3,3,0,0,0,4.24,0l9.67-9.81a7.72,7.72,0,0,0,0-10.82A7.47,7.47,0,0,0,22.45,4Z"/></svg> 
              {isFav ? 'Already favorited' : (maxReached ? 'Limit reached (5)' : 'Add to favorite')}
            </button>
          </div>
        );
      })()}
    </>
  );
}
