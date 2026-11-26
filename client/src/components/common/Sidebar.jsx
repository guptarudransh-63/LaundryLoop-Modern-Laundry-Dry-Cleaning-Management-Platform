import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  KanbanSquare,
  CalendarClock,
  Truck,
  Users,
  Tags,
  Briefcase,
  ReceiptText,
  BarChart3,
  Shirt,
  Sparkles,
  Award,
  PlusCircle,
  HelpCircle,
  ChevronLeft
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const role = user?.role || 'admin';

  // Navigation Links definition
  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Garment Kanban', path: '/admin/garments', icon: KanbanSquare },
    { label: 'Pickup Scheduling', path: '/admin/pickups', icon: CalendarClock },
    { label: 'Delivery Dispatch', path: '/admin/deliveries', icon: Truck },
    { label: 'Customer CRM', path: '/admin/customers', icon: Users },
    { label: 'Services & Pricing', path: '/admin/services', icon: Tags },
    { label: 'Staff & Operations', path: '/admin/staff', icon: Briefcase },
    { label: 'Billing & Invoices', path: '/admin/billing', icon: ReceiptText },
    { label: 'Reports & Analytics', path: '/admin/analytics', icon: BarChart3 },
  ];

  const staffLinks = [
    { label: 'Staff Workstation', path: '/staff', icon: Shirt },
    { label: 'Garment Kanban', path: '/admin/garments', icon: KanbanSquare },
    { label: 'Orders Board', path: '/admin/orders', icon: ShoppingBag },
  ];

  const deliveryLinks = [
    { label: 'My Deliveries & Routes', path: '/delivery', icon: Truck },
    { label: 'Assigned Pickups', path: '/admin/pickups', icon: CalendarClock },
  ];

  const customerLinks = [
    { label: 'Home', path: '/customer', icon: LayoutDashboard },
    { label: 'Book Pickup & Wash', path: '/customer/book', icon: PlusCircle },
    { label: 'My Orders', path: '/customer/orders', icon: ShoppingBag },
    { label: 'Invoices & Pay', path: '/customer/invoices', icon: ReceiptText },
    { label: 'Loyalty & Rewards', path: '/customer/loyalty', icon: Award },
    { label: 'My Profile', path: '/customer/profile', icon: Users },
  ];

  let links = adminLinks;
  if (role === 'staff') links = staffLinks;
  else if (role === 'delivery') links = deliveryLinks;
  else if (role === 'customer') links = customerLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-navy-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out border-r border-navy-800 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-navy-800/80">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-aqua-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold text-white tracking-tight flex items-center gap-1">
                Laundry<span className="text-brand-400">Loop</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block -mt-0.5">
                SaaS Platform
              </span>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 lg:hidden"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* User Role Card */}
        <div className="px-4 py-3 mx-3 my-3 bg-navy-800/60 rounded-xl border border-navy-700/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-500/40 text-brand-400 flex items-center justify-center font-bold text-xs uppercase">
            {role.slice(0, 2)}
          </div>
          <div className="overflow-hidden">
            <span className="text-xs font-semibold text-white block truncate">{user?.name}</span>
            <span className="text-[10px] text-brand-400 capitalize block">
              {role === 'staff' ? 'Laundry Operator' : (role === 'delivery' ? 'Logistics Driver' : role)}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-navy-800/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-navy-800/80 text-center">
          <div className="p-3 bg-navy-800/40 rounded-xl border border-navy-700/40 text-left">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              LaundryLoop v1.0
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              End-to-end MERN logistics & garment operations platform.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
