import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useDialog } from '../../context/DialogContext';

export const Navbar = ({ showMenuBtn = false, onMenuClick, variant = 'supir' }) => {
  const { user, logout } = useAuth();
  const { 
    notifications, 
    unreadNotifCount, 
    markNotifAsRead, 
    markAllNotifsAsRead, 
    clearNotifications 
  } = useData();
  const { showNotificationsModal, showAlert } = useDialog();
  const navigate = useNavigate();

  const displayName = user?.nama || user?.name || 'Pengguna';
  const displayRole = user?.role === 'admin' ? 'Administrator' : 'Supir';

  const supirNavLinks = [
    { name: 'Beranda', path: '/supir/dashboard', icon: 'home' },
    { name: 'Inspeksi Baru', path: '/supir/inspeksi/baru', icon: 'fact_check' },
    { name: 'Riwayat', path: '/supir/riwayat', icon: 'history' },
    { name: 'Profil', path: '/supir/profil', icon: 'person' },
  ];

  const handleNotifClick = () => {
    // Filter notifications based on role
    const filtered = variant === 'admin' 
      ? notifications 
      : notifications.filter(n => n.supirId === user?.id || n.id.startsWith('notif-sim'));

    if (filtered.length > 0) {
      showNotificationsModal({
        notifications: filtered,
        onMarkAsRead: markNotifAsRead,
        onMarkAllAsRead: markAllNotifsAsRead,
        onClear: clearNotifications,
        userRole: variant,
        navigate,
      });
    } else {
      showAlert({
        title: 'Tidak Ada Notifikasi',
        message: 'Seluruh sistem aman. Belum ada aktivitas baru atau peringatan dokumen saat ini.',
        type: 'info'
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/50 bg-white/85 backdrop-blur-md">
      <div className={`flex h-14 items-center justify-between mx-auto w-full px-4 sm:px-6 ${
        variant === 'admin' ? 'max-w-7xl lg:px-8' : 'max-w-6xl lg:px-6'
      }`}>
        {/* Left: Logo + Menu */}
        <div className="flex items-center gap-3">
          {showMenuBtn && (
            <button
              onClick={onMenuClick}
              className="rounded-xl p-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900 lg:hidden transition-all flex items-center justify-center btn-press"
              aria-label="Menu"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
          )}
          <Link to={variant === 'admin' ? '/admin/dashboard' : '/supir/dashboard'} className="flex items-center gap-2 text-primary group cursor-pointer select-none">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 border border-primary/15">
              <span 
                className="material-symbols-outlined text-[18px] text-primary transition-transform duration-300 group-hover:rotate-6" 
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                directions_bus
              </span>
            </div>
            <span className="font-display text-sm font-black tracking-wider text-slate-800">SI-CEKAT</span>
          </Link>
        </div>

        {/* Center: Desktop Nav Links (only for Supir) */}
        {variant === 'supir' && (
          <nav className="hidden md:flex items-center gap-1">
            {supirNavLinks.map(link => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? 'bg-primary/10 text-primary shadow-sm shadow-primary/5'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-slate-50'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Right: User info */}
        <div className="flex items-center gap-3">
          {/* Notification Button */}
          <button 
            onClick={handleNotifClick}
            className="relative rounded-xl p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all flex items-center justify-center btn-press cursor-pointer"
            title="Notifikasi"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadNotifCount > 0 && (
              <span className="absolute right-2 top-2 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
            )}
          </button>
          
          {/* Clickable Profile Card */}
          <Link 
            to={variant === 'admin' ? '/admin/profil' : '/supir/profil'}
            className="hidden sm:flex items-center border-l border-slate-200 pl-3 gap-2.5 cursor-pointer group hover:bg-slate-50 px-2.5 py-1.5 rounded-xl transition-all duration-200"
            title="Lihat Profil"
          >
            <div className="text-right">
              <div className="text-xs font-bold text-slate-800 leading-tight group-hover:text-primary transition-colors">{displayName}</div>
              <div className="text-[9px] font-bold text-slate-700 uppercase tracking-widest leading-none mt-0.5">{displayRole}</div>
            </div>
            <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-extrabold text-xs border border-primary/25 group-hover:bg-primary group-hover:text-white transition-all duration-200">
              {displayName.charAt(0)}
            </div>
          </Link>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="p-2 rounded-xl hover:bg-red-50 text-slate-700 hover:text-red-600 transition-all flex items-center justify-center btn-press cursor-pointer"
            title="Keluar"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
