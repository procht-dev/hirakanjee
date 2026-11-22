import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AiOutlineHome,
  AiOutlineDashboard,
  AiOutlineBook,
  AiOutlineSetting,
  AiOutlineMessage,
  AiOutlineEdit,
  AiOutlineDown,
  AiOutlineSearch,
  AiOutlineSound,
  AiOutlineThunderbolt,
  AiOutlineBranches,
  AiOutlineFontSize,
  AiOutlineFire,
} from 'react-icons/ai';
import './Sidebar.css';

const Sidebar = () => {
  const [expandedItems, setExpandedItems] = useState({});
  const [stats, setStats] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const handleUpdate = () => {
      if (window.db?.getStats) {
        window.db.getStats().then(setStats).catch(() => {});
      }
    };
    handleUpdate();
    window.addEventListener('hirakanjee_global_reset', handleUpdate);
    return () => {
      window.removeEventListener('hirakanjee_global_reset', handleUpdate);
    };
  }, []);

  const toggleExpanded = (label) => {
    setExpandedItems((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const navItems = [
    { label: 'Home', href: '/', icon: AiOutlineHome },
    { label: 'Dashboard', href: '/dashboard', icon: AiOutlineDashboard },
    { label: 'JLPT Lessons', href: '/learn', icon: AiOutlineBook },
    { label: 'Skill Tree', href: '/skill-tree', icon: AiOutlineBranches },
    { label: 'Characters', href: '/learn/characters', icon: AiOutlineFontSize },
    {
      label: 'SRS Reviews',
      href: '#',
      icon: AiOutlineThunderbolt,
      badge: { text: 'SRS 2.0', type: 'warning' },
      onClick: () => window.dispatchEvent(new CustomEvent('hirakanjee_open_unified_review')),
    },
    { label: 'Sentence Coach', href: '/learn/sentence-coach', icon: AiOutlineEdit },
    {
      label: 'AI Dialogue',
      href: '#',
      icon: AiOutlineMessage,
      badge: { text: 'Beta', type: 'info' },
      onClick: () => window.dispatchEvent(new CustomEvent('hirakanjee_open_ai_dialogue')),
    },
    { label: 'Listen', href: '/listen', icon: AiOutlineSound },
    { divider: true },
    { label: 'Settings', href: '/settings', icon: AiOutlineSetting },
  ];

  const isActive = (href) => location.pathname === href;

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">H</div>
          <span>Hirakanjee</span>
        </div>
      </div>

      {/* Spotlight Search Trigger */}
      <div className="sidebar-search">
        <button
          type="button"
          className="sidebar-search-trigger"
          onClick={() => window.dispatchEvent(new CustomEvent('hirakanjee_open_spotlight'))}
          title="Search lessons, kanji & grammar (Ctrl+K)"
          aria-label="Open quick search (Ctrl+K)"
        >
          <AiOutlineSearch className="search-icon" />
          <span className="search-placeholder-text">Search (Ctrl+K)</span>
          <span className="search-shortcut-pill">Ctrl+K</span>
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="sidebar-nav">
        {navItems.map((item, index) => {
          if (item.divider) {
            return <div key={`divider-${index}`} className="nav-divider" />;
          }

          const Icon = item.icon;
          const active = isActive(item.href);
          const expanded = expandedItems[item.label];
          const hasSubItems = item.items && item.items.length > 0;

          return (
            <div key={item.label}>
              <div
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => hasSubItems && toggleExpanded(item.label)}
              >
                {item.onClick ? (
                  <button
                    type="button"
                    className="nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      item.onClick();
                    }}
                  >
                    <Icon className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                    {item.badge && (
                      <span className={`nav-badge badge-${item.badge.type}`}>
                        {item.badge.text}
                      </span>
                    )}
                  </button>
                ) : item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="nav-link">
                    <Icon className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                    {item.badge && <span className="nav-badge external-badge">↗</span>}
                  </a>
                ) : (
                  <Link to={item.href} className="nav-link">
                    <Icon className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                    {item.badge && (
                      <span className={`nav-badge badge-${item.badge.type}`}>
                        {item.badge.text}
                      </span>
                    )}
                    {hasSubItems && (
                      <AiOutlineDown
                        className={`chevron ${expanded ? 'expanded' : ''}`}
                      />
                    )}
                  </Link>
                )}
              </div>

              {/* Sub Items */}
              {hasSubItems && expanded && (
                <div className="nav-subitems">
                  {item.items.map((subItem) => (
                    <Link
                      key={subItem.href}
                      to={subItem.href}
                      className={`nav-subitem ${isActive(subItem.href) ? 'active' : ''}`}
                    >
                      <span className="subitem-label">{subItem.label}</span>
                      {subItem.badge && <span className="subitem-badge">{subItem.badge}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Learner Profile */}
      <div className="sidebar-footer">
        <Link to="/dashboard" className="user-profile" title="Open Learning Dashboard">
          <div className="user-avatar" aria-hidden="true">
            日
          </div>
          <div className="user-info">
            <div className="user-name-row">
              <p className="user-name">Japanese Learner</p>
              {stats?.currentStreak > 0 && (
                <span className="user-streak-pill" title={`${stats.currentStreak} day study streak`}>
                  <AiOutlineFire size={12} style={{ marginRight: 2, verticalAlign: 'middle' }} />
                  {stats.currentStreak}d
                </span>
              )}
            </div>
            <p className="user-email">
              {stats?.totalTracked ? `${stats.totalTracked} Characters Tracked` : 'Hirakanjee Study'}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
