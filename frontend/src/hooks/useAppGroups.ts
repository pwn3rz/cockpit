'use client';

import { useState, useEffect } from 'react';

export interface AppLink {
  id: string;
  name: string;
  url: string;
  newTab: boolean;
  iconName?: string;
  iconType?: 'icon' | 'url';
}

export interface AppGroup {
  id: string;
  title: string;
  iconName: string;
  desc: string;
  displayMode: 'text' | 'icon' | 'both';
  links: AppLink[];
}

const RAW_DEFAULTS = [
  { 
    id: '1',
    title: "Project Management", 
    iconName: "Portfolio", 
    desc: "Track budgets, resources, and project timelines.", 
    links: [
      "Master Schedule", "Resource Allocation", "Cost Control", 
      "Risk Register", "Contract Mgt", "Progress Billing",
      "Subcontractor DB", "Procurement Tracker", "Meeting Minutes",
      "Change Orders", "Daily Logs", "Document Control"
    ] 
  },
  { 
    id: '2',
    title: "Engineering & Design", 
    iconName: "Tools", 
    desc: "Manage CAD files, structural analysis, and MTOs.", 
    links: [
      "3D Model Viewer", "BOM Management", "Structural Analysis",
      "P&ID Diagrams", "Piping Isometrics", "Cable Routing",
      "Weight Control", "Clash Detection", "Naval Arch"
    ] 
  },
  { 
    id: '3',
    title: "Fabrication & Yard", 
    iconName: "Industry", 
    desc: "Oversee block assembly, welding, and yard logistics.", 
    links: [
      "Block Assembly", "Welding Traceability", "Yard Logistics",
      "CNC Cutting", "Pipe Spooling", "Lifting Plans",
      "Scaffolding Mgt", "Painting & Coating", "NDT Status",
      "Material Trace", "Manpower Planning", "Equipment Mgt"
    ] 
  },
  { 
    id: '4',
    title: "Quality & Safety", 
    iconName: "Security", 
    desc: "Monitor HSE incidents, QA/QC reports, and permits.", 
    links: [
      "Incident Reporting", "QA/QC Checklists", "Permit to Work (PTW)",
      "Audits & Inspections", "Safety Training", "Corrective Actions",
      "Toolbox Talks", "Gas Free Certs", "JSA / Risk Assessment",
      "Calibration Records"
    ] 
  }
];

export const DEFAULT_APP_GROUPS: AppGroup[] = RAW_DEFAULTS.map(g => ({
  ...g,
  displayMode: 'both',
  links: g.links.map(name => ({ id: Math.random().toString(36).substring(7), name, url: '#', newTab: true }))
}));

export function useAppGroups() {
  const [appGroups, setAppGroups] = useState<AppGroup[]>(DEFAULT_APP_GROUPS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadState = () => {
      const saved = localStorage.getItem('seatrium_app_groups');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const migrated = parsed.map((group: any) => ({
            ...group,
            displayMode: group.displayMode || 'both',
            links: group.links.map((link: any) => 
              typeof link === 'string' 
                ? { id: Math.random().toString(36).substring(7), name: link, url: '#', newTab: true }
                : link
            )
          }));
          setAppGroups(migrated);
        } catch (e) {
          console.error(e);
        }
      }
      setIsLoaded(true);
    };

    loadState();
    
    // Listen for custom event
    const handleCustomEvent = () => loadState();
    window.addEventListener('seatrium_app_groups_changed', handleCustomEvent);
    
    return () => {
      window.removeEventListener('seatrium_app_groups_changed', handleCustomEvent);
    };
  }, []);

  const updateAppGroups = (newGroups: AppGroup[]) => {
    setAppGroups(newGroups);
    localStorage.setItem('seatrium_app_groups', JSON.stringify(newGroups));
    window.dispatchEvent(new Event('seatrium_app_groups_changed'));
  };

  return { appGroups, updateAppGroups, isLoaded };
}
