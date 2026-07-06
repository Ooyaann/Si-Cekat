export const Badge = ({ status, text, className = '', showIcon = true }) => {
  const configs = {
    success: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200/60', icon: 'check_circle' },
    warning: { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200/60', icon: 'warning' },
    danger: { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200/60', icon: 'cancel' },
    info: { bg: 'bg-primary-50', text: 'text-primary-800', border: 'border-primary-200/60', icon: 'info' },
    default: { bg: 'bg-slate-100', text: 'text-slate-800', border: 'border-slate-200', icon: 'info' },
  };

  const config = configs[status] || configs.default;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border} ${className}`}>
      {showIcon && (
        <span className="material-symbols-outlined text-[14px] mr-1" style={{ fontVariationSettings: "'FILL' 1" }}>
          {config.icon}
        </span>
      )}
      {text}
    </span>
  );
};
