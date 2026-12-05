import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  PackageCheck,
  CreditCard,
  User,
  Truck,
  Inbox,
  Navigation,
  DollarSign,
  Users,
  ShieldCheck,
  History,
  FileText,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, role, logout } = useAuth();

  const customerLinks = [
    { to: '/customer', icon: LayoutDashboard, label: 'Overview', end: true },
    { to: '/customer/book', icon: PlusCircle, label: 'Book a Truck' },
    { to: '/customer/bookings', icon: PackageCheck, label: 'My Bookings' },
    { to: '/customer/payments', icon: CreditCard, label: 'Payments & Receipts' },
    { to: '/customer/profile', icon: User, label: 'Company Profile' },
  ];

  const driverLinks = [
    { to: '/driver', icon: LayoutDashboard, label: 'Command Center', end: true },
    { to: '/driver/requests', icon: Inbox, label: 'Incoming Requests' },
    { to: '/driver/trips', icon: Navigation, label: 'Trips & Console' },
    { to: '/driver/vehicles', icon: Truck, label: 'My Vehicles & Fleet' },
    { to: '/driver/earnings', icon: DollarSign, label: 'Earnings & Payouts' },
  ];

  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Platform Overview', end: true },
    { to: '/admin/verifications', icon: ShieldCheck, label: 'Driver Approvals' },
    { to: '/admin/fleet', icon: Truck, label: 'Fleet Management' },
    { to: '/admin/bookings', icon: PackageCheck, label: 'Global Bookings' },
    { to: '/admin/users', icon: Users, label: 'User Directory' },
    { to: '/admin/audit-logs', icon: History, label: 'Audit Logs' },
  ];

  const links =
    role === 'ADMIN' ? adminLinks : role === 'DRIVER' ? driverLinks : customerLinks;

  return (
    <aside className="w-64 bg-white text-slate-700 flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)] border-r border-slate-200">
      <div className="p-4">
        {/* User Card Pill */}
        <div className="p-3 mb-5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <img
            src={
              user?.avatar ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
            }
            alt={user?.name}
            className="w-9 h-9 rounded-lg object-cover ring-1 ring-slate-300"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
            <span
              className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded ${
                role === 'ADMIN'
                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                  : role === 'DRIVER'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}
            >
              {role}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold tracking-wider uppercase text-slate-400 mb-2">
            Navigation
          </p>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-bold border border-brand-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              <link.icon className="w-4 h-4 text-slate-500" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      </div>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-slate-200 space-y-1">
        <NavLink
          to="/api-docs"
          className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <FileText className="w-4 h-4 text-slate-400" />
          <span>API Documentation</span>
        </NavLink>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-left"
        >
          <LogOut className="w-4 h-4 text-rose-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
