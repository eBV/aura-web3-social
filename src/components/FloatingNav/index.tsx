import { Home, Compass, PlusCircle, User } from 'lucide-react';
import type { Page } from '../../types';
import styles from './styles.module.css';

interface FloatingNavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onCreateClick: () => void;
}

interface NavItem {
  id: Page | 'create';
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'feed',    label: 'Home',    icon: <Home    size={20} strokeWidth={2} aria-hidden="true" /> },
  { id: 'explore', label: 'Explore', icon: <Compass size={20} strokeWidth={2} aria-hidden="true" /> },
  { id: 'create',  label: 'Create',  icon: <PlusCircle size={20} strokeWidth={2} aria-hidden="true" /> },
  { id: 'profile', label: 'Profile', icon: <User    size={20} strokeWidth={2} aria-hidden="true" /> },
];

export function FloatingNav({ currentPage, onNavigate, onCreateClick }: FloatingNavProps) {
  return (
    <nav className={styles.nav} aria-label="Main navigation">
      {NAV_ITEMS.map(item => {
        const isPage = item.id !== 'create';
        const isActive = isPage && currentPage === item.id;

        return (
          <button
            key={item.id}
            className={`${styles.item} ${isActive ? styles.active : ''}`}
            onClick={() => {
              if (item.id === 'create') {
                onCreateClick();
              } else {
                onNavigate(item.id as Page);
              }
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            title={item.label}
          >
            {item.icon}
            {isActive && <span className={styles.dot} aria-hidden="true" />}
          </button>
        );
      })}
    </nav>
  );
}
