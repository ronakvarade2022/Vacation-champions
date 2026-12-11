import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Crown,
  HelpCircle,
  Home,
  LogIn,
  LogOut,
  Menu,
  Power,
  RefreshCw,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { BrandBookCapLogo } from '../DashboardIllustrations';
import { useApp } from '../../context/AppContext';
import { PORTAL_NAV_DEFINITIONS, type ActivePortalId } from './portalNavConfig';
import { WhatsAppChannelButton } from '../WhatsAppChannelButton';

export interface PortalShellLayoutProps {
  portalId: ActivePortalId;
  portalTitleOverride?: string;
  activeMenuId: string;
  onSelectMenu: (menuId: string) => void;
  userDisplayName: string;
  userSubtitle: string;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
  onOpenProfile?: () => void;
  onOpenMembership?: () => void;
  onOpenHelpSupport: () => void;
  onGoPublicHome: () => void;
  onLogout: () => void;
  quickHeaderPillText?: string;
  onQuickHeaderPillClick?: () => void;
  children: React.ReactNode;
}

export const PortalShellLayout: React.FC<PortalShellLayoutProps> = ({
  portalId,
  portalTitleOverride,
  activeMenuId,
  onSelectMenu,
  userDisplayName,
  userSubtitle,
  isAuthenticated,
  onOpenAuth,
  onOpenProfile,
  onOpenMembership,
  onOpenHelpSupport,
  onGoPublicHome,
  onLogout,
  quickHeaderPillText,
  onQuickHeaderPillClick,
  children,
}) => {
  const { notifications, markNotificationAsRead, clearAllNotifications, announcements } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const portalDef = PORTAL_NAV_DEFINITIONS[portalId];
  const activeTitle = portalTitleOverride || portalDef.title;

  const unreadNotifications = notifications.filter((n) => !n.read);
  const activeAnnouncementsCount = announcements.length;
  const totalBadgeCount = unreadNotifications.length;

  useEffect(() => {
    const handleDocClick = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleDocClick);
    return () => document.removeEventListener('mousedown', handleDocClick);
  }, []);

  // Safely lock background page scroll only while the mobile slide-over sidebar drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const handleSidebarClick = (menuId: string) => {
    setMobileMenuOpen(false);
    if (menuId === 'help-support') {
      onSelectMenu('help-support');
      return;
    }
    onSelectMenu(menuId);
  };

  const renderSidebarNav = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full justify-between py-3 px-2.5 select-none">
      <div className="space-y-1">
        {isMobileDrawer && (
          <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-white/15">
            <div className="flex items-center gap-2">
              <BrandBookCapLogo className="w-8 h-8 shrink-0" />
              <div className="leading-tight">
                <div className="font-display font-black text-base text-white">
                  MyStudy<span className="text-amber-300">Zone</span>
                </div>
                <div className="text-[10px] font-bold text-sky-200">{activeTitle}</div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav aria-label={`${activeTitle} sidebar navigation`} className="space-y-1">
          {portalDef.sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenuId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`portal-nav-${portalId}-${item.id}`}
                onClick={() => handleSidebarClick(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-[13px] transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#2563eb] to-[#0284c7] text-white font-extrabold shadow-md ring-1 ring-sky-300/50'
                    : 'text-slate-100/95 hover:bg-white/12 font-semibold'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badgeText && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-sky-400/20 text-sky-100 border border-sky-300/30'
                    }`}
                  >
                    {item.badgeText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Dedicated Red Logout Button pinned directly below menu items */}
        <div className="pt-2">
          <button
            type="button"
            data-testid={`portal-nav-${portalId}-logout`}
            onClick={() => {
              setMobileMenuOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#ef4444] to-[#dc2626] hover:from-[#f87171] hover:to-[#ef4444] text-white font-black text-[13px] shadow-md cursor-pointer transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{isAuthenticated ? 'Logout' : 'Exit Portal'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Trophy / Quick Switch Card */}
      <div className="mt-4 space-y-2.5 pt-3 border-t border-white/10">
        {portalId === 'student' && (
          <div className="rounded-2xl bg-gradient-to-b from-sky-400/25 to-blue-600/30 border border-sky-300/30 p-3 text-center space-y-1.5">
            <div className="w-10 h-10 mx-auto rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-amber-300" />
            </div>
            <p className="text-xs font-display font-black text-white leading-tight">
              Keep Learning...
            </p>
            <p className="text-[11px] font-bold text-amber-200 leading-tight">
              You are doing great!
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onGoPublicHome();
          }}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-sky-100 text-xs font-bold border border-white/15 cursor-pointer transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Public Homepage</span>
        </button>
      </div>
    </div>
  );

  const isDashboardView = activeMenuId === 'dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[#e9f2fe] text-slate-900">
      {/* Persistent Top Portal Header + Horizontal Dashboard Icons Bar */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#081a42] via-[#1342a0] to-[#0284c7] text-white shadow-lg border-b border-white/15">
        <div className="h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Hamburger + Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open portal navigation"
              data-testid="portal-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              className={`${isDashboardView ? 'lg:hidden' : ''} p-2 rounded-xl bg-white/12 hover:bg-white/20 text-white cursor-pointer shrink-0`}
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onSelectMenu('dashboard')}
              className="flex items-center gap-2.5 text-left cursor-pointer group min-w-0"
            >
              <BrandBookCapLogo className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 drop-shadow" />
              <div className="leading-tight min-w-0">
                <div className="font-display font-black text-base sm:text-xl tracking-tight text-white truncate">
                  MyStudy<span className="text-amber-300">Zone</span>
                </div>
                <div className="text-[10px] font-bold text-sky-100/90 hidden sm:block truncate">
                  Learn • Practice • Grow
                </div>
              </div>
            </button>

            {quickHeaderPillText && onQuickHeaderPillClick && (
              <button
                type="button"
                onClick={onQuickHeaderPillClick}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-extrabold text-sky-100 whitespace-nowrap cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                <span>{quickHeaderPillText}</span>
              </button>
            )}
          </div>

          {/* Center: Active Portal Name Pill */}
          <div className="hidden md:flex items-center justify-center shrink-0">
            <div className="px-6 py-1.5 rounded-full bg-gradient-to-b from-[#2563eb] to-[#1d4ed8] border border-sky-300/45 shadow-md">
              <span className="font-display font-black text-sm lg:text-base tracking-wide text-white whitespace-nowrap">
                {activeTitle}
              </span>
            </div>
          </div>

          {/* Right: Subscription Plans Button, Homepage shortcut, Notification Bell, User Profile Pill, Direct Power Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {onOpenMembership && (
              <button
                type="button"
                data-testid="portal-header-subscription-btn"
                onClick={onOpenMembership}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#f59e0b] to-[#eab308] hover:from-[#d97706] hover:to-[#ca8a04] text-slate-950 text-[11px] sm:text-xs font-black whitespace-nowrap cursor-pointer shadow-sm transition-all"
                title="View All Subscription Plans"
              >
                <Crown className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span>Subscription Plans</span>
              </button>
            )}
            <button
              type="button"
              data-testid="portal-shell-home-btn"
              onClick={onGoPublicHome}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 text-xs font-extrabold text-white whitespace-nowrap cursor-pointer transition-colors"
              title="Return to MyStudyZone Public Homepage"
            >
              <Home className="w-3.5 h-3.5 text-amber-300" />
              <span>Home</span>
            </button>

            {/* Notification Bell Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Open notifications"
                data-testid="portal-notifications-btn"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative w-10 h-10 rounded-full bg-white hover:bg-sky-50 text-[#0f296b] flex items-center justify-center shadow-sm cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                {totalBadgeCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-[#1342a0]">
                    {totalBadgeCount > 9 ? '9+' : totalBadgeCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 bg-gradient-to-r from-[#0b2358] to-[#1d4ed8] text-white flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider">
                      Notifications ({unreadNotifications.length} unread)
                    </span>
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllNotifications}
                        className="text-[11px] font-bold text-amber-300 hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center space-y-1">
                        <p className="text-xs font-bold text-slate-700">No new notifications yet</p>
                        {activeAnnouncementsCount > 0 && (
                          <p className="text-[11px] text-slate-500">
                            {activeAnnouncementsCount} live announcement banner{activeAnnouncementsCount === 1 ? '' : 's'} active in the platform.
                          </p>
                        )}
                      </div>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationAsRead(n.id)}
                          className={`w-full p-3 text-left text-xs hover:bg-slate-50 transition-colors cursor-pointer ${
                            n.read ? 'opacity-70' : 'bg-sky-50/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <strong className="text-slate-900 font-extrabold truncate">
                              {n.title}
                            </strong>
                            {!n.read && (
                              <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill & Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                data-testid="portal-user-menu-btn"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-white hover:bg-sky-50 text-slate-900 shadow-sm cursor-pointer transition-colors max-w-[190px] sm:max-w-[230px]"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563eb] to-[#0284c7] text-white font-black text-xs flex items-center justify-center shrink-0">
                  {userDisplayName.trim().slice(0, 1).toUpperCase() || 'M'}
                </div>
                <div className="hidden sm:block text-left leading-tight min-w-0">
                  <div className="text-xs font-black text-slate-900 truncate">
                    {isAuthenticated ? `Hi, ${userDisplayName.split(' ')[0]}!` : userDisplayName}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500 truncate">
                    {userSubtitle}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                    <p className="text-xs font-black text-slate-900 truncate">{userDisplayName}</p>
                    <p className="text-[11px] font-semibold text-slate-500 truncate">
                      {activeTitle} • {userSubtitle}
                    </p>
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs font-bold">
                    {!isAuthenticated ? (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenAuth();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-black cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign In / Register Account</span>
                      </button>
                    ) : (
                      onOpenProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onOpenProfile();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-800 cursor-pointer"
                        >
                          <User className="w-4 h-4 text-blue-600" />
                          <span>My Profile &amp; Account</span>
                        </button>
                      )
                    )}
                    {onOpenMembership && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenMembership();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-amber-50 text-amber-900 cursor-pointer"
                      >
                        <Crown className="w-4 h-4 text-amber-600" />
                        <span>All Subscription Plans</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenHelpSupport();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-800 cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 text-sky-600" />
                      <span>Help &amp; Support</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onGoPublicHome();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-800 cursor-pointer"
                    >
                      <Home className="w-4 h-4 text-slate-600" />
                      <span>Main Homepage</span>
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-700 font-black cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{isAuthenticated ? 'Logout' : 'Exit Portal'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Direct Logout / Power Button */}
            <button
              type="button"
              aria-label={isAuthenticated ? 'Logout' : 'Exit portal'}
              data-testid="portal-header-logout-btn"
              onClick={onLogout}
              title={isAuthenticated ? 'Logout' : 'Return to Homepage'}
              className="w-10 h-10 rounded-full bg-white hover:bg-rose-50 text-[#0f296b] hover:text-rose-600 flex items-center justify-center shadow-sm cursor-pointer transition-colors"
            >
              <Power className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Body Grid: Navy Sidebar on Dashboard Overview + Full-Width Single-Section Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Desktop Left Sidebar (Shown on Dashboard Overview; collapses on inner sections for full-screen focus) */}
        {isDashboardView && (
          <aside className="hidden lg:block w-64 shrink-0 bg-gradient-to-b from-[#0b2358] via-[#0d2c6d] to-[#081a42] text-white border-r border-white/10 shadow-xl">
            <div className="sticky top-[64px] h-[calc(100vh-64px)] overflow-y-auto">
              {renderSidebarNav(false)}
            </div>
          </aside>
        )}

        {/* Slide-Over Sidebar Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex overscroll-contain" role="dialog" aria-modal="true" aria-label={`${activeTitle} navigation menu`}>
            <div
              className="fixed inset-0 bg-slate-950/60 md:backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-gradient-to-b from-[#0b2358] via-[#0d2c6d] to-[#081a42] text-white h-full overflow-y-auto overscroll-contain shadow-2xl">
              {renderSidebarNav(true)}
            </aside>
          </div>
        )}

        {/* Main Right-Side Workspace */}
        <div className="flex-1 min-w-0 flex flex-col justify-between bg-gradient-to-b from-[#eaf4ff] via-[#f4f8ff] to-[#e9f2fe]">
          <main className="flex-1 w-full max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6">
            {children}
          </main>

          {/* Compact Single-Line Footer inside Portal */}
          <footer className="bg-[#081a42] text-slate-300 border-t border-white/10 py-3 px-4 sm:px-6 text-[11px]">
            <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display font-bold text-white">
                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                <span>MyStudyZone.in • {activeTitle}</span>
              </div>
              <WhatsAppChannelButton variant="footer" testId="portal-footer-whatsapp-btn" />
              <p className="text-slate-400">
                © {new Date().getFullYear()} MyStudyZone.in. All rights reserved.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
