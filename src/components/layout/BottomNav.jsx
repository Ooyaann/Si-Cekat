import { NavLink } from 'react-router-dom';

export const BottomNav = () => {
  const navItems = [
    { name: 'Beranda', path: '/supir/dashboard', icon: 'home' },
    { name: 'Inspeksi', path: '/supir/inspeksi/baru', icon: 'fact_check' },
    { name: 'Riwayat', path: '/supir/riwayat', icon: 'history' },
    { name: 'Profil', path: '/supir/profil', icon: 'person' },
  ];

  return (
    <nav className="fixed bottom-4 left-4 right-4 z-50 bg-white/90 backdrop-blur-lg border border-slate-200/50 shadow-[0_10px_30px_rgba(15,23,42,0.08)] rounded-2xl md:hidden safe-bottom">
      <div className="flex h-16 w-full justify-around items-center px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 relative ${
                isActive 
                  ? 'text-primary font-extrabold' 
                  : 'text-slate-700 hover:text-slate-950'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-xl transition-all duration-200 flex items-center justify-center ${isActive ? 'bg-primary/10 text-primary scale-105 shadow-sm' : ''}`}>
                  <span 
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {item.icon}
                  </span>
                </div>
                <span className="text-[9px] font-bold tracking-wider uppercase mt-1">
                  {item.name}
                </span>
                {/* Active Indicator Dot */}
                {isActive && (
                  <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-primary" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
