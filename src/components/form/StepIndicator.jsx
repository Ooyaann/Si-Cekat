export const StepIndicator = ({ currentStep, totalSteps = 6 }) => {
  const steps = [
    { num: 1, label: 'Kendaraan' },
    { num: 2, label: 'Administrasi' },
    { num: 3, label: 'Teknis Utama' },
    { num: 4, label: 'Teknis Penunjang' },
    { num: 5, label: 'Dokumentasi' },
    { num: 6, label: 'Review' }
  ];

  return (
    <div className="w-full py-4 mb-4 select-none">
      <div className="flex items-center justify-between relative px-2">
        {/* Progress bar background */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-100 rounded-full z-0"></div>
        
        {/* Progress bar fill */}
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-primary to-primary-700 rounded-full z-0 transition-all duration-500 ease-out"
          style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
        ></div>

        {/* Steps */}
        {steps.map((step) => {
          const isCompleted = step.num < currentStep;
          const isActive = step.num === currentStep;

          return (
            <div key={step.num} className="relative z-10 flex flex-col items-center">
              <div 
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black border-2 transition-all duration-300 shadow-sm
                  ${isCompleted 
                    ? 'bg-gradient-to-tr from-primary to-primary-700 border-primary text-white scale-105 shadow-primary/20' 
                    : isActive 
                      ? 'bg-white border-primary text-primary scale-110 ring-4 ring-primary/10 font-extrabold shadow-md' 
                      : 'bg-white border-slate-200 text-slate-500'}`}
              >
                {isCompleted ? (
                  <span className="material-symbols-outlined text-[16px] font-black">check</span>
                ) : step.num}
              </div>
              
              {/* Labels below, hidden on mobile */}
              <span className={`hidden md:block mt-2.5 text-[10px] font-bold uppercase tracking-wider absolute -bottom-6 whitespace-nowrap transition-all duration-300
                ${isActive ? 'text-primary scale-105 font-black' : isCompleted ? 'text-slate-700' : 'text-slate-500'}`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      {/* Mobile Label */}
      <div className="md:hidden mt-5 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-[10px] font-extrabold uppercase tracking-wider rounded-xl shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
          Fase {currentStep}: {steps[currentStep-1].label}
        </span>
      </div>
    </div>
  );
};
