import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('supir');
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const { supirList } = useData();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (activeTab === 'admin') {
      if (id === 'admin' && password === 'admin123') {
        login({ role: 'admin', name: 'Administrator', id: 'admin' });
        navigate('/admin/dashboard');
      } else {
        setError('Username atau password admin salah');
      }
    } else {
      // Supir login logic (match ID/SIM and PIN, bypass only in DEV)
      const searchId = id.trim().toUpperCase();
      const isDevBypass = import.meta.env.DEV && searchId === 'SUPIR' && password === '1234';
      
      const supir = supirList.find(s => {
        const cleanSIMInput = id.trim().replace(/[^0-9]/g, '');
        const cleanSIMRecord = s.nomorSIM ? s.nomorSIM.replace(/[^0-9]/g, '') : '';
        const matchIdOrSIM = s.id.toUpperCase() === searchId || 
                             s.nomorSIM === id.trim() || 
                             (cleanSIMRecord && cleanSIMRecord === cleanSIMInput);
        const matchPIN = s.pin === password;
        return matchIdOrSIM && matchPIN;
      });
      
      if (supir || isDevBypass) {
        const resolvedSupir = supir || supirList.find(s => s.id === 'DRV-8821') || supirList[0];
        login({ ...resolvedSupir, role: 'supir' });
        navigate('/supir/dashboard');
      } else {
        setError('Nomor SIM atau PIN salah (Hint: PIN default Budi adalah 1234)');
      }
    }
  };

  const handleQuickLogin = (role) => {
    if (role === 'admin') {
      login({ role: 'admin', name: 'Administrator', id: 'admin' });
      navigate('/admin/dashboard');
    } else {
      const supir = supirList.find(s => s.id === 'DRV-8821') || supirList[0] || { id: 'DRV-8821', nama: 'Budi Santoso', pin: '1234' };
      login({ ...supir, role: 'supir' });
      navigate('/supir/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200/40 text-neutral-dark relative overflow-hidden">
      {/* Background blobs for login page */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-container/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[400px] md:max-w-4xl bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl md:rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.06)] overflow-hidden transition-all duration-300 flex flex-col md:flex-row">
        
        {/* Left Side: Login Form */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col justify-center bg-white">
          {/* Header (Inside form on split screen) */}
          <div className="text-center md:text-left select-none mb-6">
            <div className="flex justify-center md:justify-start mb-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-sm border border-primary/20">
                <span className="material-symbols-outlined text-primary text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  directions_bus
                </span>
              </div>
            </div>
            <h1 className="font-display text-2xl font-black text-slate-900 tracking-tight mb-1">Selamat Datang</h1>
            <p className="text-xs font-bold text-slate-700">Silakan masuk untuk mengakses sistem kelaikan armada</p>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-5 border border-slate-200">
            <button 
              type="button"
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-all rounded-lg text-center btn-press ${
                activeTab === 'supir' 
                  ? 'bg-white text-primary shadow-sm font-extrabold border border-slate-200/30' 
                  : 'text-slate-700 hover:text-slate-950'
              }`}
              onClick={() => { setActiveTab('supir'); setError(''); setId(''); setPassword(''); }}
            >
              Supir / Driver
            </button>
            <button 
              type="button"
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-all rounded-lg text-center btn-press ${
                activeTab === 'admin' 
                  ? 'bg-white text-primary shadow-sm font-extrabold border border-slate-200/30' 
                  : 'text-slate-700 hover:text-slate-950'
              }`}
              onClick={() => { setActiveTab('admin'); setError(''); setId(''); setPassword(''); }}
            >
              Petugas Admin
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200/50 p-3 text-xs font-semibold text-red-600 flex items-center space-x-2 animate-shake">
                <span className="material-symbols-outlined text-[16px] font-bold">error</span>
                <span>{error}</span>
              </div>
            )}

            {activeTab === 'supir' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                    Nomor SIM / ID Supir
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3.5 material-symbols-outlined text-[18px] text-slate-600">
                      badge
                    </span>
                    <input 
                      type="text"
                      value={id}
                      onChange={(e) => setId(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white font-mono text-sm text-slate-800 outline-none transition-all" 
                      placeholder="Contoh: DRV-8821" 
                      required 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                    PIN Keamanan
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3.5 material-symbols-outlined text-[18px] text-slate-600">
                      lock
                    </span>
                    <input 
                      type="password"
                      maxLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white font-mono text-sm text-slate-800 outline-none transition-all" 
                      placeholder="Masukkan PIN" 
                      required 
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                    Username Admin
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3.5 material-symbols-outlined text-[18px] text-slate-600">
                      person
                    </span>
                    <input 
                      type="text"
                      value={id}
                      onChange={(e) => setId(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white text-sm text-slate-800 outline-none transition-all font-semibold" 
                      placeholder="username admin" 
                      required 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3.5 material-symbols-outlined text-[18px] text-slate-600">
                      key
                    </span>
                    <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-slate-50/50 border border-slate-200 rounded-xl focus:bg-white text-sm text-slate-800 outline-none transition-all" 
                      placeholder="••••••••" 
                      required 
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action button */}
            <div className="pt-2">
              <button 
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary to-primary-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/35 hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 flex items-center justify-center cursor-pointer"
              >
                Masuk ke Sistem
              </button>
            </div>

            <div className="text-center pt-0.5">
              <a href="#" className="text-[11px] font-extrabold text-primary hover:underline transition-all">
                Lupa Password?
              </a>
            </div>

            {/* Divider Elegan & Quick Login (Hanya muncul di Development) */}
            {import.meta.env.DEV && (
              <>
                <div className="relative flex items-center py-2.5 select-none">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink mx-3 text-[9px] font-extrabold text-slate-800 uppercase tracking-widest bg-white px-2">
                    Bypass Testing
                  </span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <div className="space-y-2">
                  <div className="text-center">
                    <span className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wide">Pilih Role Simulasi</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('supir')}
                      className="flex-1 h-9 bg-slate-50 hover:bg-primary hover:text-white hover:border-primary border border-slate-300 text-slate-800 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 btn-press group shadow-sm hover:shadow"
                    >
                      <span className="material-symbols-outlined text-[16px] text-slate-700 group-hover:text-white transition-colors duration-200">
                        badge
                      </span>
                      <span>Role Supir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('admin')}
                      className="flex-1 h-9 bg-slate-50 hover:bg-primary hover:text-white hover:border-primary border border-slate-300 text-slate-800 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 btn-press group shadow-sm hover:shadow"
                    >
                      <span className="material-symbols-outlined text-[16px] text-slate-700 group-hover:text-white transition-colors duration-200">
                        admin_panel_settings
                      </span>
                      <span>Role Admin</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </form>
        </div>

        {/* Right Side: Emerald Gradient Graphic (Hidden on mobile, visible on desktop) */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-tr from-primary-600 via-primary-700 to-primary-800 text-white p-10 flex-col justify-between relative overflow-hidden border-l border-slate-200/10">
          {/* Ambient glowing blobs inside right panel */}
          <div className="absolute top-[-20%] right-[-20%] w-80 h-80 bg-primary/30 rounded-full blur-[80px] pointer-events-none animate-float-slow" />
          <div className="absolute bottom-[-20%] left-[-20%] w-80 h-80 bg-primary-container/10 rounded-full blur-[80px] pointer-events-none animate-float-slow-reverse" />
          <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

          {/* Branding Top */}
          <div className="relative z-10 flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10">
              <span className="material-symbols-outlined text-[22px] text-primary-200" style={{ fontVariationSettings: "'FILL' 1" }}>
                directions_bus
              </span>
            </div>
            <span className="font-display font-black text-lg tracking-wider">SI-CEKAT</span>
          </div>

          {/* Content Middle */}
          <div className="relative z-10 my-auto space-y-3">
            <span className="inline-block bg-white/10 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-primary-100 border border-white/10">
              Inspeksi Digital Terpadu
            </span>
            <h2 className="font-display text-3xl font-black leading-tight text-white">
              Kelaikan Keselamatan Dalam Satu Genggaman.
            </h2>
            <p className="text-xs text-primary-100/90 leading-relaxed max-w-sm">
              Platform modern Dinas Perhubungan untuk pelaporan, verifikasi kelaikan armada bus secara praktis, akurat, dan transparan.
            </p>
          </div>

          {/* Footer Bottom */}
          <div className="relative z-10 text-[9px] text-primary-100/80 font-bold uppercase tracking-wider flex justify-between">
            <span>DISHUB KOTA SEMARANG</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;

