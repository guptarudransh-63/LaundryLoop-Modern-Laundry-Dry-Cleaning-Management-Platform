import React from 'react';

const Badge = ({ children, variant = 'default', size = 'sm', className = '' }) => {
  const variantStyles = {
    // Order & Garment Stages
    'Order Placed': 'bg-blue-50 text-blue-700 border border-blue-200',
    'Pickup Scheduled': 'bg-purple-50 text-purple-700 border border-purple-200',
    'Picked Up': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    'Received at Facility': 'bg-cyan-50 text-cyan-700 border border-cyan-200',
    'Received': 'bg-cyan-50 text-cyan-700 border border-cyan-200',
    'Sorting': 'bg-amber-50 text-amber-700 border border-amber-200',
    'Washing': 'bg-sky-50 text-sky-700 border border-sky-200',
    'Drying': 'bg-orange-50 text-orange-700 border border-orange-200',
    'Ironing': 'bg-rose-50 text-rose-700 border border-rose-200',
    'Quality Check': 'bg-teal-50 text-teal-700 border border-teal-200',
    'Packaging': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'Ready for Delivery': 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold',
    'Ready': 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold',
    'Out for Delivery': 'bg-blue-100 text-blue-800 border border-blue-300 font-semibold animate-pulse',
    'Delivered': 'bg-green-100 text-green-800 border border-green-300 font-semibold',
    'Cancelled': 'bg-red-50 text-red-700 border border-red-200',
    'Failed': 'bg-red-50 text-red-700 border border-red-200',

    // Priorities
    'Standard': 'bg-slate-100 text-slate-700 border border-slate-200',
    'Express': 'bg-amber-100 text-amber-800 border border-amber-300 font-medium',
    'Urgent': 'bg-rose-100 text-rose-800 border border-rose-300 font-bold',

    // Payment Statuses
    'Paid': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'Pending': 'bg-amber-50 text-amber-700 border border-amber-200',
    'Partially Paid': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    'Refunded': 'bg-slate-100 text-slate-700 border border-slate-200',

    // Generic
    'success': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'warning': 'bg-amber-50 text-amber-700 border border-amber-200',
    'danger': 'bg-rose-50 text-rose-700 border border-rose-200',
    'info': 'bg-sky-50 text-sky-700 border border-sky-200',
    'default': 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  const sizeStyles = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  };

  const selectedVariant = variantStyles[children] || variantStyles[variant] || variantStyles.default;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${selectedVariant} ${sizeStyles[size]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
