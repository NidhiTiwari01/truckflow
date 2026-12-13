import React, { useState } from 'react';
import { FileText, Send, CheckCircle, Shield, Copy, Check } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import api from '../../services/api';

interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  category: 'Auth' | 'Customer' | 'Driver' | 'Trips' | 'Admin';
  description: string;
  requiresAuth: boolean;
  sampleBody?: any;
}

const ENDPOINTS: ApiEndpoint[] = [
  // Auth
  {
    method: 'POST',
    path: '/api/auth/register',
    category: 'Auth',
    description: 'Register a new Customer or Driver account',
    requiresAuth: false,
    sampleBody: {
      name: 'Example User',
      email: 'user@example.com',
      phone: '0000000000',
      password: 'replace-with-your-password',
      role: 'CUSTOMER',
      businessName: 'Example Business',
      city: 'Example City',
    },
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    category: 'Auth',
    description: 'Authenticate user & issue JWT Access & Refresh tokens',
    requiresAuth: false,
    sampleBody: {
      email: 'admin@example.com',
      password: 'replace-with-your-password',
    },
  },
  {
    method: 'GET',
    path: '/api/auth/me',
    category: 'Auth',
    description: 'Fetch current authenticated user profile with role metadata',
    requiresAuth: true,
  },
  // Customer & Bookings
  {
    method: 'GET',
    path: '/api/trucks/available',
    category: 'Customer',
    description: 'Find verified and available trucks by type and payload capacity',
    requiresAuth: false,
  },
  {
    method: 'POST',
    path: '/api/trucks/estimate',
    category: 'Customer',
    description: 'Calculate instant freight tariff breakdown',
    requiresAuth: false,
    sampleBody: {
      distanceKm: 45,
      vehicleType: 'Mini Truck',
      cargoWeightTons: 0.8,
    },
  },
  {
    method: 'POST',
    path: '/api/bookings',
    category: 'Customer',
    description: 'Create a new cargo booking, initiate tracking and mock payment',
    requiresAuth: true,
    sampleBody: {
      vehicleType: 'Pickup',
      pickupLocation: 'Connaught Place, New Delhi',
      pickupLatitude: 28.6315,
      pickupLongitude: 77.2167,
      dropLocation: 'Cyber Hub, Gurgaon',
      dropLatitude: 28.4952,
      dropLongitude: 77.0891,
      pickupDate: '2026-09-25',
      pickupTime: '11:00 AM',
      distance: 32,
      cargo: {
        cargoType: 'Electronics',
        weight: 1.2,
        description: 'Office desktop computer units',
      },
      paymentMethod: 'UPI',
    },
  },
  {
    method: 'GET',
    path: '/api/bookings/my',
    category: 'Customer',
    description: 'List current user cargo bookings and consignment history',
    requiresAuth: true,
  },
  // Driver
  {
    method: 'GET',
    path: '/api/driver/dashboard',
    category: 'Driver',
    description: 'Driver metrics, current trip progress, ratings, and vehicle list',
    requiresAuth: true,
  },
  {
    method: 'GET',
    path: '/api/driver/requests',
    category: 'Driver',
    description: 'Fetch available unassigned dispatch booking requests',
    requiresAuth: true,
  },
  {
    method: 'PUT',
    path: '/api/driver/availability',
    category: 'Driver',
    description: 'Toggle driver availability (AVAILABLE, BUSY, OFFLINE)',
    requiresAuth: true,
    sampleBody: {
      availabilityStatus: 'AVAILABLE',
    },
  },
  // Trips
  {
    method: 'GET',
    path: '/api/trips/:id/location',
    category: 'Trips',
    description: 'Real-time GPS coordinates, milestone status, and ETA calculation',
    requiresAuth: false,
  },
  {
    method: 'POST',
    path: '/api/trips/:id/simulate-step',
    category: 'Trips',
    description: 'Simulate truck position waypoint advance (0-100% progress)',
    requiresAuth: true,
    sampleBody: {
      progressPercent: 75,
    },
  },
  // Admin
  {
    method: 'GET',
    path: '/api/admin/dashboard',
    category: 'Admin',
    description: 'Platform KPIs, total revenue, fleet utilization, and active trips',
    requiresAuth: true,
  },
  {
    method: 'GET',
    path: '/api/admin/drivers/pending',
    category: 'Admin',
    description: 'Queue of driver applications awaiting document verification',
    requiresAuth: true,
  },
  {
    method: 'PUT',
    path: '/api/admin/drivers/:id/verify',
    category: 'Admin',
    description: 'Approve or reject driver compliance with immutable audit log',
    requiresAuth: true,
    sampleBody: {
      status: 'VERIFIED',
      reason: 'All RTO license and fitness documents verified.',
    },
  },
];

export const ApiDocsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeEndpoint, setActiveEndpoint] = useState<ApiEndpoint>(ENDPOINTS[1]);
  const [testResponse, setTestResponse] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [copied, setCopied] = useState(false);

  const categories = ['All', 'Auth', 'Customer', 'Driver', 'Trips', 'Admin'];

  const filteredEndpoints =
    selectedCategory === 'All'
      ? ENDPOINTS
      : ENDPOINTS.filter((e) => e.category === selectedCategory);

  const handleTestCall = async () => {
    setTesting(true);
    setTestResponse(null);
    try {
      let res;
      if (activeEndpoint.method === 'GET') {
        const testPath = activeEndpoint.path.includes(':id')
          ? activeEndpoint.path.replace(':id', 'TF-2026-000124')
          : activeEndpoint.path.replace('/api', '');
        res = await api.get(testPath);
      } else if (activeEndpoint.method === 'POST') {
        const testPath = activeEndpoint.path.replace('/api', '');
        res = await api.post(testPath, activeEndpoint.sampleBody || {});
      } else if (activeEndpoint.method === 'PUT') {
        const testPath = activeEndpoint.path.replace('/api', '');
        res = await api.put(testPath, activeEndpoint.sampleBody || {});
      }
      setTestResponse({
        status: res?.status,
        data: res?.data,
      });
    } catch (err: any) {
      setTestResponse({
        status: err.response?.status || 500,
        data: err.response?.data || { error: err.message },
      });
    } finally {
      setTesting(false);
    }
  };

  const copySample = () => {
    if (activeEndpoint.sampleBody) {
      navigator.clipboard.writeText(JSON.stringify(activeEndpoint.sampleBody, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-brand-600 font-bold text-xs uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            <span>Developer Reference</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            TruckFlow Logistics REST API
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Comprehensive specification of all endpoints, role-based authorization scopes, and test payloads.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Endpoint List */}
          <div className="lg:col-span-5 space-y-2">
            {filteredEndpoints.map((ep, idx) => {
              const isSelected = activeEndpoint.path === ep.path && activeEndpoint.method === ep.method;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveEndpoint(ep);
                    setTestResponse(null);
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-brand-500 shadow-md ring-2 ring-brand-500/10'
                      : 'bg-white/80 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider ${
                          ep.method === 'GET'
                            ? 'bg-blue-100 text-blue-700'
                            : ep.method === 'POST'
                            ? 'bg-emerald-100 text-emerald-700'
                            : ep.method === 'PUT'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-800 truncate">
                        {ep.path}
                      </span>
                    </div>

                    {ep.requiresAuth && (
                      <span className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold shrink-0">
                        <Shield className="w-3 h-3 text-brand-600" />
                        Auth
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{ep.description}</p>
                </div>
              );
            })}
          </div>

          {/* Endpoint Details & Live Console */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-black tracking-wider ${
                      activeEndpoint.method === 'GET'
                        ? 'bg-blue-100 text-blue-700'
                        : activeEndpoint.method === 'POST'
                        ? 'bg-emerald-100 text-emerald-700'
                        : activeEndpoint.method === 'PUT'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {activeEndpoint.method}
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {activeEndpoint.path}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{activeEndpoint.description}</p>
              </div>

              <button
                onClick={handleTestCall}
                disabled={testing}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-transform hover:scale-105"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{testing ? 'Sending...' : 'Send Request'}</span>
              </button>
            </div>

            {/* Request Details */}
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Authentication Scope
                </span>
                <p className="text-xs text-slate-700">
                  {activeEndpoint.requiresAuth
                    ? 'Bearer Token Required in Authorization header (JWT)'
                    : 'Public Endpoint — No Bearer token required'}
                </p>
              </div>

              {activeEndpoint.sampleBody && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Sample Request Body (JSON)
                    </span>
                    <button
                      onClick={copySample}
                      className="text-[11px] text-brand-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(activeEndpoint.sampleBody, null, 2)}
                  </pre>
                </div>
              )}

              {/* Live Response Panel */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Live Response Output
                </span>
                {testResponse ? (
                  <div className="space-y-2 animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-700">HTTP Status:</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          testResponse.status >= 200 && testResponse.status < 300
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {testResponse.status}
                      </span>
                    </div>
                    <pre className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-[11px] overflow-x-auto max-h-64">
                      {JSON.stringify(testResponse.data, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                    Click <strong>Send Request</strong> to trigger live API execution against the backend.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ApiDocsPage;
