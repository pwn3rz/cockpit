'use client';

import React, { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { Search } from '@carbon/icons-react';
import { DialogTitle } from '@radix-ui/react-dialog';
import { Root as VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { useAppGroups } from '@/hooks/useAppGroups';
import { AppIcon } from './AppIcon';

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const { appGroups, isLoaded } = useAppGroups();

  // Toggle the menu when ⌘K or Ctrl+K is pressed
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // Expose the toggle globally if needed
  useEffect(() => {
    (window as any).toggleCommandMenu = () => setOpen(true);
  }, []);

  const handleSelectApp = (groupId: string, linkId: string, linkIndex: number) => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent('locate_application', {
      detail: { groupId, linkId, linkIndex }
    }));
  };

  return (
    <Command.Dialog 
      open={open} 
      onOpenChange={setOpen} 
      label="Global Command Menu" 
      className="cmdk-dialog-wrapper"
      aria-describedby={undefined}
    >
      <VisuallyHidden>
        <DialogTitle>Command Menu</DialogTitle>
      </VisuallyHidden>
      <div className="cmdk-overlay" onClick={() => setOpen(false)} />
      <div className="cmdk-content">
        <div className="cmdk-header">
          <Search size={18} className="cmdk-search-icon" />
          <Command.Input placeholder="Search applications..." autoFocus />
        </div>
        <Command.List>
          <Command.Empty>No applications found.</Command.Empty>

          {isLoaded && appGroups.map((group) => (
            <Command.Group key={group.id} heading={group.title}>
              {group.links.map((link, i) => {
                const sum = link.name.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
                
                return (
                  <Command.Item 
                    key={link.id || i} 
                    onSelect={() => handleSelectApp(group.id, link.id, i)}
                    value={`${group.title} ${link.name}`}
                  >
                    <AppIcon iconName={link.iconName} fallbackIndex={sum + i} size={16} />
                    {link.name}
                  </Command.Item>
                );
              })}
            </Command.Group>
          ))}
        </Command.List>
      </div>
    </Command.Dialog>
  );
}
