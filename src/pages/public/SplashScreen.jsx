import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SplashScreen = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        if (user) {
          if (user.role === 'admin') navigate('/admin/dashboard');
          else navigate('/supir/dashboard');
        } else {
          navigate('/login');
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loading, user, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-tr from-primary-800 via-primary-700 to-primary-900 text-white relative overflow-hidden select-none">
      {/* Decorative gradient rings / blobs */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] pointer-events-none animate-float-slow" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary-container/5 blur-[100px] pointer-events-none animate-float-slow-reverse" />
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

      <div className="flex flex-col items-center z-10 animate-fade-in-up">
        {/* Glowing Logo Container */}
        <div className="mb-6 rounded-3xl bg-white/5 p-6 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(5,150,105,0.15)] flex items-center justify-center animate-pulse-glow">
          <span 
            className="material-symbols-outlined text-[64px] text-primary-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            directions_bus
          </span>
        </div>
        
        <h1 className="font-display text-5xl font-black tracking-tight text-white mb-2 bg-gradient-to-r from-white via-primary-100 to-primary-200 bg-clip-text text-transparent">
          SI-CEKAT
        </h1>
        <div className="h-[2px] w-16 bg-gradient-to-r from-primary to-primary-400 rounded mb-4" />
        <p className="text-primary-100 font-bold text-xs uppercase tracking-widest text-center max-w-[320px]">
          Sistem Cek Armada Terpadu
        </p>
      </div>

      {/* Modern thin line spinner */}
      <div className="absolute bottom-20 flex flex-col items-center space-y-3 animate-fade-in animation-delay-300">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-primary-400/20 border-t-primary animate-spin" />
        </div>
        <span className="text-[10px] font-bold tracking-widest text-primary-200 uppercase">Memuat Sistem...</span>
      </div>

      <div className="absolute bottom-8 text-[9px] font-bold tracking-widest text-primary-300/70 uppercase">
        DISHUB &copy; {new Date().getFullYear()} • KESELAMATAN UTAMA
      </div>
    </div>
  );
};

export default SplashScreen;


