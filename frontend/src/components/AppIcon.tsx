import React from 'react';
import { Application, ChartBar, Cloud, DataBase, Document, Folder, Idea, Launch, Settings, Task, Terminal, User, Portfolio, Tools, Industry, Security, Edit, Favorite } from '@carbon/icons-react';

export const ICON_MAP: Record<string, React.ElementType> = {
  Application, ChartBar, Cloud, DataBase, Document, Folder, Idea, Launch, Settings, Task, Terminal, User, Portfolio, Tools, Industry, Security, Edit, Favorite
};

const RANDOM_ICONS = Object.values(ICON_MAP);

interface AppIconProps {
  iconName?: string;
  size?: number;
  style?: React.CSSProperties;
  className?: string;
  fallbackIndex?: number;
}

export function AppIcon({ iconName, size = 16, style, className, fallbackIndex = 0 }: AppIconProps) {
  const isUrl = iconName && (
    iconName.startsWith('http://') || 
    iconName.startsWith('https://') || 
    iconName.startsWith('data:image/') || 
    iconName.startsWith('/') ||
    iconName.match(/\.(png|jpe?g|svg|ico|webp|gif)$/i)
  );
  
  if (isUrl) {
    return (
      <img 
        src={iconName} 
        alt="Icon" 
        width={size} 
        height={size} 
        style={{ ...style, objectFit: 'contain' }} 
        className={className} 
        onError={(e) => {
          // If image fails to load, you might want to show a default, but we'll leave it simple for now
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }

  const CarbonIcon = (iconName && ICON_MAP[iconName]) 
    ? ICON_MAP[iconName] 
    : RANDOM_ICONS[fallbackIndex % RANDOM_ICONS.length];

  return <CarbonIcon size={size} style={style} className={className} />;
}
