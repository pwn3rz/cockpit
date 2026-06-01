'use client';

import React, { useState, useEffect } from 'react';
import { Modal, RadioButtonGroup, RadioButton, TextInput, Button, Select, SelectItem, Tabs, TabList, Tab, TabPanels, TabPanel, Checkbox, Accordion, AccordionItem } from '@carbon/react';
import { AppGroup, AppLink } from '@/hooks/useAppGroups';
import { TrashCan, Add } from '@carbon/icons-react';

const DEFAULT_IMAGES = [
  "https://www.seatrium.com/assets/images/banner.png",
  "https://seatrium.com/assets/brazil/Estaleiro-BrasFELS-Ltda.png",
  "https://www.offshorewind.biz/wp-content/uploads/sites/2/2026/01/Seatrium-OSS-500A-offshore-substation-design_image-Seatrium.jpg?image-crop-positioner-ts=1767690561",
  "https://photos.watchmedier.dk/Images/18624872/d63of5/ALTERNATES/schema-16_9/seatrium-singapore"
];

export type BackgroundMode = 'slideshow' | 'color';
export type BackgroundEffect = 'none' | 'transparent' | 'frost' | 'blur' | 'mosaic';

export interface BackgroundState {
  mode: BackgroundMode;
  color: string;
  images: string[];
  effect: BackgroundEffect;
  effectOpacity: number;
  headerEffect: BackgroundEffect;
  headerOpacity: number;
  interval: number;
  headerTextColor: string;
  accentColor: string;
  headerTitle: string;
  headerSubTitle: string;
  clockFormat: string;
  utcOffsetMinutes: number;
}

const DEFAULT_STATE: BackgroundState = {
  mode: 'slideshow',
  color: '#0d1117',
  images: DEFAULT_IMAGES,
  effect: 'none',
  effectOpacity: 50,
  headerEffect: 'blur',
  headerOpacity: 60,
  interval: 10,
  headerTextColor: '#ffffff',
  accentColor: '#0d6efd',
  headerTitle: 'Welcome to Cockpit Dashboard',
  headerSubTitle: 'Manage your systems efficiently with the Carbon Design System.',
  clockFormat: 'DD MMM YYYY, HH:mm:ss',
  utcOffsetMinutes: -(new Date().getTimezoneOffset())
};

export function getEffectStyle(effect: BackgroundEffect, opacity: number): React.CSSProperties {
  const baseAlpha = opacity / 100;
  
  if (effect === 'none') {
    return {
      backgroundColor: 'transparent',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      backgroundImage: 'none'
    };
  }
  
  const style: React.CSSProperties = {
    backgroundColor: effect === 'transparent' ? `rgba(0,0,0,${baseAlpha})` : `rgba(0,0,0,${baseAlpha})`, // Base dark tint
    backgroundImage: effect === 'mosaic' ? 'radial-gradient(rgba(0,0,0,0.4) 30%, transparent 30%)' : 'none',
    backgroundSize: effect === 'mosaic' ? '4px 4px' : 'auto',
  };

  if (effect === 'frost') {
    style.backdropFilter = 'blur(12px) brightness(1.1) contrast(1.1)';
    style.WebkitBackdropFilter = 'blur(12px) brightness(1.1) contrast(1.1)';
  } else if (effect === 'blur') {
    style.backdropFilter = 'blur(12px)';
    style.WebkitBackdropFilter = 'blur(12px)';
  } else if (effect === 'mosaic') {
    style.backdropFilter = 'blur(3px)';
    style.WebkitBackdropFilter = 'blur(3px)';
  }

  return style;
}

export function useBackgroundSettings() {
  const [bgState, setBgState] = useState<BackgroundState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('seatrium_bg_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setBgState({ ...DEFAULT_STATE, ...parsed });
      } catch (e) {
        console.error(e);
      }
    }
    setIsLoaded(true);
  }, []);

  const updateState = (newState: BackgroundState) => {
    setBgState(newState);
    localStorage.setItem('seatrium_bg_settings', JSON.stringify(newState));
  };

  return { bgState, updateState, isLoaded };
}

export function BackgroundLayer({ bgState }: { bgState: BackgroundState }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (bgState.mode === 'slideshow' && bgState.images.length > 0) {
      const intervalMs = (bgState.interval || 10) * 1000;
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % bgState.images.length);
      }, intervalMs);
      return () => clearInterval(interval);
    }
  }, [bgState.mode, bgState.interval, bgState.images]);

  useEffect(() => {
    if (bgState.accentColor) {
      document.documentElement.style.setProperty('--cds-interactive-01', bgState.accentColor);
      document.documentElement.style.setProperty('--cds-link-01', bgState.accentColor);
      document.documentElement.style.setProperty('--cds-focus', bgState.accentColor);
    }
  }, [bgState.accentColor]);

  if (bgState.mode === 'color') {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, backgroundColor: bgState.color }} />
    );
  }

  if (bgState.images.length === 0) return <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, backgroundColor: '#000' }} />;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, backgroundColor: '#000' }}>
      {bgState.images.map((img, i) => (
        <div
          key={img + i}
          style={{
            position: 'absolute',
            top: 0, left: 0, width: '100%', height: '100%',
            backgroundImage: `url(${img})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: i === currentIndex ? 1 : 0,
            transition: 'opacity 2s ease-in-out'
          }}
        />
      ))}
      
      {bgState.effect !== 'none' && (
        <div 
          style={{ 
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
            pointerEvents: 'none',
            ...getEffectStyle(bgState.effect, bgState.effectOpacity)
          }} 
        />
      )}
    </div>
  );
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  bgState: BackgroundState;
  onSave: (state: BackgroundState) => void;
  appGroups: AppGroup[];
  onSaveGroups: (groups: AppGroup[]) => void;
}

export function CockpitSettingsModal({ open, onClose, bgState, onSave, appGroups, onSaveGroups }: SettingsModalProps) {
  const [tempState, setTempState] = useState<BackgroundState>(bgState);
  const [tempGroups, setTempGroups] = useState<AppGroup[]>(appGroups);
  
  useEffect(() => {
    if (open) {
      setTempState(bgState);
      setTempGroups(appGroups);
    }
  }, [open, bgState, appGroups]);

  const handleAddGroup = () => {
    setTempGroups([...tempGroups, { id: Date.now().toString(), title: "New Group", iconName: "Application", desc: "Description here", displayMode: "both", links: [] }]);
  };

  const handleUpdateGroup = (index: number, field: keyof AppGroup, value: any) => {
    const newGroups = [...tempGroups];
    newGroups[index] = { ...newGroups[index], [field]: value };
    setTempGroups(newGroups);
  };

  const handleRemoveGroup = (index: number) => {
    const newGroups = [...tempGroups];
    newGroups.splice(index, 1);
    setTempGroups(newGroups);
  };

  const handleAddLink = (gIndex: number) => {
    const newGroups = [...tempGroups];
    newGroups[gIndex].links.push({ id: Math.random().toString(36).substring(7), name: "New App", url: "#", newTab: true });
    setTempGroups(newGroups);
  };

  const handleUpdateLink = (gIndex: number, lIndex: number, field: keyof AppLink, val: any) => {
    const newGroups = [...tempGroups];
    newGroups[gIndex].links[lIndex] = { ...newGroups[gIndex].links[lIndex], [field]: val };
    setTempGroups(newGroups);
  };

  const handleRemoveLink = (gIndex: number, lIndex: number) => {
    const newGroups = [...tempGroups];
    newGroups[gIndex].links.splice(lIndex, 1);
    setTempGroups(newGroups);
  };

  const handleAddImage = () => {
    setTempState(prev => ({ ...prev, images: [...prev.images, ""] }));
  };

  const handleUpdateImage = (index: number, val: string) => {
    const newImages = [...tempState.images];
    newImages[index] = val;
    setTempState(prev => ({ ...prev, images: newImages }));
  };

  const handleRemoveImage = (index: number) => {
    const newImages = [...tempState.images];
    newImages.splice(index, 1);
    setTempState(prev => ({ ...prev, images: newImages }));
  };

  return (
    <Modal
      open={open}
      onRequestClose={onClose}
      modalHeading="Cockpit Setting"
      primaryButtonText="Save Changes"
      secondaryButtonText="Cancel"
      size="lg"
      onRequestSubmit={() => {
        const cleanedImages = tempState.images.filter(img => img.trim() !== "");
        onSave({ ...tempState, images: cleanedImages });
        onSaveGroups(tempGroups);
        onClose();
      }}
    >
      <Tabs>
        <TabList aria-label="Settings Tabs">
          <Tab>Setting</Tab>
          <Tab>Application List & Group</Tab>
        </TabList>
        <TabPanels>
          <TabPanel style={{ paddingTop: '1.5rem', paddingBottom: '1.5rem', maxHeight: '60vh', overflowY: 'auto', paddingRight: '1rem' }}>
            
            <h4 style={{ fontSize: '1rem', fontWeight: 600, borderBottom: '1px solid var(--cds-border-subtle)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Global Theme</h4>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ flex: 1 }}>
                <TextInput
                  id="accent-color-input"
                  labelText="Accent Color (Hex)"
                  value={tempState.accentColor ?? '#0d6efd'}
                  onChange={(e) => setTempState(prev => ({ ...prev, accentColor: e.target.value }))}
                  placeholder="#0d6efd"
                />
              </div>
              <div style={{ flex: 1 }}>
                <TextInput
                  id="header-color-input"
                  labelText="Text Color (Hex)"
                  value={tempState.headerTextColor ?? '#ffffff'}
                  onChange={(e) => setTempState(prev => ({ ...prev, headerTextColor: e.target.value }))}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: 600, borderBottom: '1px solid var(--cds-border-subtle)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Header Appearance</h4>
            
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <TextInput
                  id="header-title-input"
                  labelText="Header Title"
                  value={tempState.headerTitle ?? 'Welcome to Cockpit Dashboard'}
                  onChange={(e) => setTempState(prev => ({ ...prev, headerTitle: e.target.value }))}
                />
              </div>
              <div style={{ flex: 2 }}>
                <TextInput
                  id="header-subtitle-input"
                  labelText="Header Sub-Title"
                  value={tempState.headerSubTitle ?? 'Manage your systems efficiently with the Carbon Design System.'}
                  onChange={(e) => setTempState(prev => ({ ...prev, headerSubTitle: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <Select 
                  id="clock-format-select" 
                  labelText="Clock Format" 
                  value={tempState.clockFormat ?? 'DD MMM YYYY, HH:mm:ss'} 
                  onChange={(e) => setTempState(prev => ({ ...prev, clockFormat: e.target.value }))}
                >
                  <SelectItem value="DD MMM YYYY, HH:mm:ss" text="01 Jun 2026, 23:59:59" />
                  <SelectItem value="YYYY-MM-DD HH:mm:ss" text="2026-06-01 23:59:59" />
                  <SelectItem value="MM/DD/YYYY hh:mm A" text="06/01/2026 11:59 PM" />
                  <SelectItem value="dddd, DD MMMM YYYY" text="Monday, 01 June 2026" />
                </Select>
              </div>
              <div style={{ flex: 1 }}>
                <TextInput
                  id="utc-offset-input"
                  labelText="UTC Offset (Hours)"
                  type="number"
                  step="0.5"
                  value={(tempState.utcOffsetMinutes ?? -(new Date().getTimezoneOffset())) / 60}
                  onChange={(e) => setTempState(prev => ({ ...prev, utcOffsetMinutes: parseFloat(e.target.value) * 60 }))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem' }}>
              <div style={{ flex: 1 }}>
                <Select 
                  id="header-effect-select" 
                  labelText="Header Panel Effect" 
                  value={tempState.headerEffect ?? 'blur'} 
                  onChange={(e) => setTempState(prev => ({ ...prev, headerEffect: e.target.value as BackgroundEffect }))}
                >
                  <SelectItem value="none" text="None" />
                  <SelectItem value="transparent" text="Transparent (Darken)" />
                  <SelectItem value="frost" text="Frost Glass" />
                  <SelectItem value="blur" text="Blur" />
                  <SelectItem value="mosaic" text="Mosaic" />
                </Select>
              </div>
              <div style={{ flex: 1 }}>
                <label htmlFor="header-opacity-slider" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>Header Darken %: {tempState.headerOpacity ?? 60}%</label>
                <input 
                  id="header-opacity-slider"
                  type="range"
                  value={tempState.headerOpacity ?? 60}
                  min={0}
                  max={100}
                  step={5}
                  onChange={(e) => setTempState(prev => ({ ...prev, headerOpacity: parseInt(e.target.value) }))}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: 600, borderBottom: '1px solid var(--cds-border-subtle)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Background Configuration</h4>
            <div style={{ marginBottom: '1.5rem' }}>
              <RadioButtonGroup
                legendText="Background Mode"
                name="bg-mode-group"
                valueSelected={tempState.mode}
                onChange={(val: any) => setTempState(prev => ({ ...prev, mode: val }))}
              >
                <RadioButton value="slideshow" id="mode-slideshow" labelText="List Image (Slideshow)" />
                <RadioButton value="color" id="mode-color" labelText="Static Color" />
              </RadioButtonGroup>
            </div>

            {tempState.mode === 'color' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <TextInput
                  id="color-input"
                  labelText="Hex Color Code"
                  value={tempState.color}
                  onChange={(e) => setTempState(prev => ({ ...prev, color: e.target.value }))}
                  placeholder="#0d6efd"
                />
              </div>
            )}

            {tempState.mode === 'slideshow' && (
              <>
                <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <Select 
                      id="effect-select" 
                      labelText="Image Overlay Effect" 
                      value={tempState.effect} 
                      onChange={(e) => setTempState(prev => ({ ...prev, effect: e.target.value as BackgroundEffect }))}
                    >
                      <SelectItem value="none" text="None" />
                      <SelectItem value="transparent" text="Transparent (Darken)" />
                      <SelectItem value="frost" text="Frost Glass" />
                      <SelectItem value="blur" text="Blur" />
                      <SelectItem value="mosaic" text="Mosaic" />
                    </Select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label htmlFor="opacity-slider" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>Image Darken %: {tempState.effectOpacity ?? 50}%</label>
                    <input 
                      id="opacity-slider"
                      type="range"
                      value={tempState.effectOpacity ?? 50}
                      min={0}
                      max={100}
                      step={5}
                      onChange={(e) => setTempState(prev => ({ ...prev, effectOpacity: parseInt(e.target.value) }))}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <TextInput
                      id="interval-input"
                      labelText="Interval (sec)"
                      type="number"
                      value={tempState.interval ?? 10}
                      onChange={(e) => setTempState(prev => ({ ...prev, interval: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                </div>

                <div>
                  <h5 style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Image URLs</h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {tempState.images.map((img, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
                        <div style={{ flexGrow: 1 }}>
                          <TextInput
                            id={`img-${i}`}
                            labelText={`Image ${i + 1}`}
                            value={img}
                            onChange={(e) => handleUpdateImage(i, e.target.value)}
                          />
                        </div>
                        <Button 
                          kind="ghost" 
                          size="md" 
                          hasIconOnly 
                          renderIcon={TrashCan} 
                          iconDescription="Remove" 
                          onClick={() => handleRemoveImage(i)}
                          style={{ minWidth: '40px', padding: 0 }}
                        />
                      </div>
                    ))}
                  </div>
                  <Button 
                    kind="tertiary" 
                    size="sm" 
                    renderIcon={Add} 
                    onClick={handleAddImage}
                    style={{ marginTop: '1rem' }}
                  >
                    Add Image
                  </Button>
                </div>
              </>
            )}
          </TabPanel>
          <TabPanel style={{ paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
            <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '1rem' }}>
              {tempGroups.length === 0 && (
                <p style={{ color: 'var(--cds-text-secondary)', marginBottom: '1rem' }}>No application groups defined.</p>
              )}
              <Accordion align="start" size="md">
                {tempGroups.map((group, gIndex) => (
                  <AccordionItem key={group.id || gIndex} title={group.title || `Unnamed Group ${gIndex + 1}`}>
                    <div style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--cds-layer-01)', border: '1px solid var(--cds-border-subtle)', borderRadius: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <div style={{ flex: 1, display: 'flex', gap: '1rem', flexDirection: 'column', paddingRight: '1rem' }}>
                          <TextInput
                            id={`g-title-${gIndex}`}
                            labelText="Group Title"
                            value={group.title}
                            onChange={(e) => handleUpdateGroup(gIndex, 'title', e.target.value)}
                          />
                          <TextInput
                            id={`g-desc-${gIndex}`}
                            labelText="Description"
                            value={group.desc}
                            onChange={(e) => handleUpdateGroup(gIndex, 'desc', e.target.value)}
                          />
                          <Select 
                            id={`g-display-${gIndex}`}
                            labelText="Display Mode"
                            value={group.displayMode ?? 'both'}
                            onChange={(e) => handleUpdateGroup(gIndex, 'displayMode', e.target.value)}
                          >
                            <SelectItem value="both" text="Show Icon & Name" />
                            <SelectItem value="icon" text="Show Icon Only" />
                            <SelectItem value="text" text="Show Name Only" />
                          </Select>
                        </div>
                        <Button 
                          kind="danger--ghost" 
                          size="sm" 
                          renderIcon={TrashCan} 
                          iconDescription="Remove Group" 
                          hasIconOnly
                          onClick={() => handleRemoveGroup(gIndex)}
                        />
                      </div>
                      
                      <h5 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', borderBottom: '1px solid var(--cds-border-subtle)', paddingBottom: '0.5rem' }}>Applications in this Group</h5>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {group.links.length === 0 && (
                          <p style={{ color: 'var(--cds-text-secondary)', fontSize: '0.875rem' }}>No applications in this group.</p>
                        )}
                        {group.links.map((link, lIndex) => (
                          <div key={link.id || lIndex} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem', background: 'var(--cds-layer-02)', border: '1px solid var(--cds-border-subtle)', borderRadius: '4px' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                              <div style={{ flex: 1 }}>
                                <TextInput
                                  id={`g-${gIndex}-l-${lIndex}-name`}
                                  labelText="App Name"
                                  value={link.name}
                                  onChange={(e) => handleUpdateLink(gIndex, lIndex, 'name', e.target.value)}
                                />
                              </div>
                              <div style={{ flex: 2 }}>
                                <TextInput
                                  id={`g-${gIndex}-l-${lIndex}-url`}
                                  labelText="URL"
                                  value={link.url}
                                  onChange={(e) => handleUpdateLink(gIndex, lIndex, 'url', e.target.value)}
                                />
                              </div>
                              <Button 
                                kind="danger--ghost" 
                                size="md" 
                                renderIcon={TrashCan} 
                                iconDescription="Remove App" 
                                hasIconOnly
                                onClick={() => handleRemoveLink(gIndex, lIndex)}
                              />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                              <div style={{ width: '150px' }}>
                                <Select 
                                  id={`g-${gIndex}-l-${lIndex}-icontype`}
                                  labelText="Icon Type"
                                  value={link.iconType || 'icon'}
                                  onChange={(e) => {
                                    handleUpdateLink(gIndex, lIndex, 'iconType', e.target.value);
                                    handleUpdateLink(gIndex, lIndex, 'iconName', '');
                                  }}
                                >
                                  <SelectItem value="icon" text="Carbon Icon" />
                                  <SelectItem value="url" text="Image URL" />
                                </Select>
                              </div>
                              <div style={{ flex: 1 }}>
                                {link.iconType === 'url' ? (
                                  <TextInput 
                                    id={`g-${gIndex}-l-${lIndex}-iconurl`}
                                    labelText="Image URL"
                                    placeholder="https://..."
                                    value={link.iconName ?? ''}
                                    onChange={(e) => handleUpdateLink(gIndex, lIndex, 'iconName', e.target.value)}
                                  />
                                ) : (
                                  <Select 
                                    id={`g-${gIndex}-l-${lIndex}-iconname`}
                                    labelText="Select Icon"
                                    value={link.iconName ?? ''}
                                    onChange={(e) => handleUpdateLink(gIndex, lIndex, 'iconName', e.target.value)}
                                  >
                                    <SelectItem value="" text="Random / Default" />
                                    <SelectItem value="Application" text="Application" />
                                    <SelectItem value="ChartBar" text="ChartBar" />
                                    <SelectItem value="Cloud" text="Cloud" />
                                    <SelectItem value="DataBase" text="DataBase" />
                                    <SelectItem value="Document" text="Document" />
                                    <SelectItem value="Folder" text="Folder" />
                                    <SelectItem value="Idea" text="Idea" />
                                    <SelectItem value="Launch" text="Launch" />
                                    <SelectItem value="Settings" text="Settings" />
                                    <SelectItem value="Task" text="Task" />
                                    <SelectItem value="Terminal" text="Terminal" />
                                    <SelectItem value="User" text="User" />
                                  </Select>
                                )}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', height: '2.5rem', paddingBottom: '0.25rem' }}>
                                <Checkbox
                                  id={`g-${gIndex}-l-${lIndex}-newtab`}
                                  labelText="Open in New Tab"
                                  checked={link.newTab}
                                  onChange={(e: any, { checked }: any) => handleUpdateLink(gIndex, lIndex, 'newTab', checked)}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <Button 
                          kind="tertiary" 
                          size="sm" 
                          renderIcon={Add} 
                          onClick={() => handleAddLink(gIndex)}
                          style={{ marginTop: '0.5rem', alignSelf: 'flex-start' }}
                        >
                          Add Application
                        </Button>
                      </div>
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>
              
              <Button 
                kind="primary" 
                size="md" 
                renderIcon={Add} 
                onClick={handleAddGroup}
                style={{ marginTop: '1.5rem' }}
              >
                Add New Group
              </Button>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Modal>
  );
}
