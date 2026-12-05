import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white text-slate-600 text-xs border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
                <Truck className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base text-slate-900">
                Truck<span className="text-brand-600">Flow</span>
              </span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed">
              Making goods transportation as simple as booking a ride. Direct freight matching, transparent pricing, and live satellite dispatch.
            </p>
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Commercial Fleet Partners</span>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-slate-900 font-bold text-xs uppercase tracking-wider mb-3">
              Shippers
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/pricing" className="hover:text-brand-600 transition-colors">
                  Freight Tariffs & Calculator
                </Link>
              </li>
              <li>
                <Link to="/customer/book" className="hover:text-brand-600 transition-colors">
                  Book Commercial Haulers
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-brand-600 transition-colors">
                  Live GPS Consignment Tracking
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-600 transition-colors">
                  Enterprise Billing Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Drivers */}
          <div>
            <h4 className="text-slate-900 font-bold text-xs uppercase tracking-wider mb-3">
              Fleet Partners
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/register" className="hover:text-brand-600 transition-colors">
                  Attach Truck / Fleet
                </Link>
              </li>
              <li>
                <Link to="/driver" className="hover:text-brand-600 transition-colors">
                  Driver Command Center
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-600 transition-colors">
                  Direct Payouts & Settlement
                </Link>
              </li>
              <li>
                <Link to="/api-docs" className="hover:text-brand-600 transition-colors">
                  Logistics REST API
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Support */}
          <div>
            <h4 className="text-slate-900 font-bold text-xs uppercase tracking-wider mb-3">
              Support & Network
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>+91 1800-TRUCKFLOW (Toll-Free)</span>
              </li>
              <li className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>support@truckflow.com</span>
              </li>
              <li className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Freight Terminal, Cyber City, Gurgaon</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} TruckFlow Logistics Platform Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/api-docs" className="hover:text-slate-800">API Documentation</Link>
            <span>Terms of Carriage</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
