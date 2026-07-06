import { NavLink } from 'react-router-dom';

export const Sidebar = ({ isOpen, onClose }) => {
  const menuCategories = [
    {
      title: 'Utama',
      items: [
        { name: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard' },
        { name: 'Inspeksi', path: '/admin/inspeksi', icon: 'fact_check' },
      ]
    },
    {
      title: 'Manajemen Data',
      items: [
        { name: 'Armada', path: '/admin/armada', icon: 'directions_bus' },
        { name: 'Supir', path: '/admin/supir', icon: 'badge' },
        { name: 'Dokumen', path: '/admin/dokumen', icon: 'description' },
      ]
    },
    {
      title: 'Laporan & Sistem',
      items: [
        { name: 'Laporan', path: '/admin/laporan', icon: 'analytics' },
        { name: 'Notifikasi', path: '/admin/notifikasi', icon: 'notifications' },
        { name: 'Perbaikan', path: '/admin/perbaikan', icon: 'build' },
        { name: 'Pengaturan', path: '/admin/pengaturan', icon: 'settings' },
      ]
    }
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/90 border-r border-slate-100 backdrop-blur-md transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:block shadow-sm
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Header Branding */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 space-x-2.5 group cursor-pointer select-none">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
            <span className="material-symbols-outlined text-[18px] text-white transition-transform duration-300 group-hover:rotate-6" style={{ fontVariationSettings: "'FILL' 1" }}>
              directions_bus
            </span>
          </div>
          <span className="font-display text-lg font-black tracking-wider bg-gradient-to-r from-primary to-primary-700 bg-clip-text text-transparent">SI-CEKAT</span>
        </div>
        
        {/* Sidebar Nav */}
        <nav className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-4rem)] no-scrollbar">
          {menuCategories.map((category) => (
            <div key={category.title} className="space-y-1.5">
              {/* Category Label */}
              <h3 className="px-4 text-[9px] font-extrabold text-slate-800 uppercase tracking-widest select-none">
                {category.title}
              </h3>
              
              {/* Category Items */}
              <div className="space-y-0.5">
                {category.items.map(item => (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    onClick={() => onClose()}
                    className={({ isActive }) => 
                      `flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold uppercase tracking-wider
                      ${isActive 
                        ? 'bg-gradient-to-r from-primary to-primary-700 text-white shadow-lg shadow-primary/15 font-bold scale-[1.02]' 
                        : 'text-slate-800 hover:bg-slate-50 hover:text-slate-950'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span 
                          className={`material-symbols-outlined text-[18px] transition-colors ${isActive ? 'text-white' : 'text-slate-700'}`}
                          style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                        >
                          {item.icon}
                        </span>
                        <span>{item.name}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

