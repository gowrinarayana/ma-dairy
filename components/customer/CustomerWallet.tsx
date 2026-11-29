'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency } from '@/lib/utils';
import {
  User,
  Phone,
  MapPin,
  Check,
  Package,
  Repeat,
  ShieldCheck,
  Lock,
  Navigation,
  Loader2,
  AlertCircle,
  LogOut,
  Building,
  Home,
  CheckCircle2,
  Compass,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function CustomerWallet() {
  const {
    customerProfile,
    routes,
    orders,
    subscriptions,
    registerCustomerAccount,
    loginCustomerAccount,
    logoutCustomerAccount,
    updateCustomerProfile,
    detectLiveLocation
  } = useDairy();

  // Auth View Mode: 'login' | 'register'
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Login form state
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regDoorNo, setRegDoorNo] = useState('');
  const [regStreetAddress, setRegStreetAddress] = useState('');
  const [regAssignedRouteId, setRegAssignedRouteId] = useState(routes[0]?.id || '');
  const [regLandmark, setRegLandmark] = useState('');
  const [regLatitude, setRegLatitude] = useState<number | undefined>(undefined);
  const [regLongitude, setRegLongitude] = useState<number | undefined>(undefined);
  const [isDetectingRegGPS, setIsDetectingRegGPS] = useState(false);
  const [regError, setRegError] = useState('');

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDoorNo, setEditDoorNo] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editRouteId, setEditRouteId] = useState('');
  const [editSavedMsg, setEditSavedMsg] = useState('');

  const handleOpenEditProfile = () => {
    setEditName(customerProfile.name || '');
    setEditPhone(customerProfile.phone || '');
    setEditDoorNo(customerProfile.doorNo || '');
    setEditAddress(customerProfile.address || '');
    setEditRouteId(customerProfile.assignedRouteId || routes[0]?.id || '');
    setEditSavedMsg('');
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editPhone.trim() || !editAddress.trim()) return;
    const matchedRoute = routes.find((r) => r.id === editRouteId);
    updateCustomerProfile({
      name: editName.trim(),
      phone: editPhone.replace(/\D/g, '').slice(-10) || editPhone.trim(),
      doorNo: editDoorNo.trim(),
      address: editAddress.trim(),
      assignedRouteId: matchedRoute?.id || editRouteId,
      locality: matchedRoute?.routeName || customerProfile.locality
    });
    setIsEditingProfile(false);
    setEditSavedMsg('Profile & delivery address updated!');
    setTimeout(() => setEditSavedMsg(''), 3000);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const res = loginCustomerAccount(loginPhone, loginPassword);
    if (!res.success) {
      setLoginError(res.error || 'Login failed');
    } else {
      triggerConfetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match. Please verify.');
      return;
    }

    if (!regAssignedRouteId) {
      setRegError('Please select your Delivery Route / Nagar from the list.');
      return;
    }

    const res = registerCustomerAccount({
      name: regName,
      phone: regPhone,
      password: regPassword,
      doorNo: regDoorNo,
      streetAddress: regStreetAddress,
      assignedRouteId: regAssignedRouteId,
      landmark: regLandmark,
      latitude: regLatitude,
      longitude: regLongitude
    });

    if (!res.success) {
      setRegError(res.error || 'Registration failed');
    } else {
      triggerConfetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  const handleDetectRegGPS = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      alert('Geolocation not supported by your browser.');
      return;
    }

    setIsDetectingRegGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setRegLatitude(latitude);
        setRegLongitude(longitude);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            const road = data.address?.road || data.address?.neighbourhood || '';
            const suburb = data.address?.suburb || '';
            if (road && !regStreetAddress) {
              setRegStreetAddress(`${road}${suburb ? `, ${suburb}` : ''}`);
            }
          }
        } catch (e) {
          // ignore
        }

        setIsDetectingRegGPS(false);
        triggerConfetti({ particleCount: 30, spread: 40, origin: { y: 0.7 } });
      },
      (err) => {
        setIsDetectingRegGPS(false);
        alert('Could not detect location: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // If customer is NOT logged in, show phone & password login or register
  if (!customerProfile.isLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-6 space-y-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xl space-y-5">
          {/* Header */}
          <div className="text-center space-y-1.5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-2xl mx-auto shadow-xs">
              🥛
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950">
              {authMode === 'login' ? 'Customer Account Login' : 'Register Customer Account'}
            </h2>
            <p className="text-xs text-gray-500">
              {authMode === 'login'
                ? 'Login with your registered Mobile Number and Password'
                : 'Select your Nagar/Route for guaranteed doorstep milk delivery'}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setLoginError('');
              }}
              className={`flex-1 py-2 text-xs font-black rounded-xl transition ${
                authMode === 'login'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setRegError('');
              }}
              className={`flex-1 py-2 text-xs font-black rounded-xl transition ${
                authMode === 'register'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              New Registration
            </button>
          </div>

          {/* SIGN IN FORM */}
          {authMode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mobile Number *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9848022334"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition active:scale-95"
              >
                Sign In to My Account
              </button>
            </form>
          )}

          {/* NEW REGISTRATION FORM WITH ROUTE (NAGAR) LOCK & LIVE GPS */}
          {authMode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              {regError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{regError}</span>
                </div>
              )}

              <div>
                <label className="font-bold text-gray-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Sharma"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              {/* CRITICAL: NAGAR SELECTED STRICTLY FROM FARM ADMIN ROUTES */}
              <div className="p-3 bg-amber-50/80 border border-amber-300 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-black text-amber-950 block text-xs">
                    Select Your Delivery Route / Nagar *
                  </label>
                  <span className="text-[10px] text-amber-800 font-bold bg-amber-200/60 px-2 py-0.5 rounded-full">
                    Route Restricted
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 leading-snug">
                  Deliveries are strictly bound to farm routes. Please select the route / nagar covering your home:
                </p>
                <select
                  required
                  value={regAssignedRouteId}
                  onChange={(e) => setRegAssignedRouteId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-amber-400 rounded-xl font-black text-xs text-amber-950 focus:outline-none"
                >
                  <option value="">-- Choose Supported Route / Area --</option>
                  {routes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.routeCode} - {rt.routeName}
                    </option>
                  ))}
                </select>
              </div>

              {/* DOOR NUMBER & FLAT DETAILS */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Door / Flat No *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Flat 302 / H.No 12-4"
                    value={regDoorNo}
                    onChange={(e) => setRegDoorNo(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Near Water Tank"
                    value={regLandmark}
                    onChange={(e) => setRegLandmark(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              {/* STREET ADDRESS & LIVE GPS DETECTOR */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-gray-700 block">Street / Colony Address *</label>
                  <button
                    type="button"
                    onClick={handleDetectRegGPS}
                    disabled={isDetectingRegGPS}
                    className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded-lg transition"
                  >
                    {isDetectingRegGPS ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Navigation className="w-3 h-3" />
                    )}
                    <span>{isDetectingRegGPS ? 'Detecting...' : '📍 Auto-Detect GPS'}</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Apartment name, Street, Main Road..."
                  value={regStreetAddress}
                  onChange={(e) => setRegStreetAddress(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                />
                {regLatitude && regLongitude && (
                  <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 mt-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Rider GPS Coordinated: {regLatitude.toFixed(4)}, {regLongitude.toFixed(4)}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition active:scale-95"
              >
                Create Account & Save Address
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // LOGGED IN CUSTOMER DASHBOARD
  const myPhone = customerProfile.phone.replace(/\D/g, '').slice(-10);
  const myOrders = myPhone
    ? orders.filter((o) => o.phone.replace(/\D/g, '').slice(-10) === myPhone)
    : [];
  const mySubscriptions = myPhone
    ? subscriptions.filter((s) => s.phone.replace(/\D/g, '').slice(-10) === myPhone)
    : [];

  return (
    <div className="space-y-6 pb-12 w-full max-w-5xl mx-auto">
      {/* Header Profile Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black text-xl shadow-md shadow-emerald-700/20 shrink-0">
            {customerProfile.name ? customerProfile.name.charAt(0) : 'C'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-gray-950">{customerProfile.name}</h2>
              <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                Verified Member
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Mobile: <strong>+91 {customerProfile.phone}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={handleOpenEditProfile}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-black transition"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>

          <button
            onClick={logoutCustomerAccount}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-rose-50 hover:text-rose-700 text-gray-700 text-xs font-bold transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {editSavedMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-black flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{editSavedMsg}</span>
        </div>
      )}

      {/* INLINE EDIT PROFILE & ADDRESS FORM */}
      {isEditingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-300 shadow-lg space-y-4 text-xs"
        >
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="font-black text-base text-gray-950">Edit Profile & Delivery Address</h3>
              <p className="text-xs text-gray-500">Update your name, mobile, route/nagar, door number & address</p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingProfile(false)}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Delivery Route (Nagar)</label>
              <select
                value={editRouteId}
                onChange={(e) => setEditRouteId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.routeName} ({r.routeCode})
                  </option>
                ))}
                {routes.length === 0 && (
                  <option value={editRouteId}>{customerProfile.locality || 'No Routes Created'}</option>
                )}
              </select>
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Door No / Flat No</label>
              <input
                type="text"
                value={editDoorNo}
                onChange={(e) => setEditDoorNo(e.target.value)}
                placeholder="e.g. Flat 402"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-gray-700">Street / Building Address *</label>
              <button
                type="button"
                onClick={detectLiveLocation}
                disabled={customerProfile.isDetectingLocation}
                className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition"
              >
                {customerProfile.isDetectingLocation ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Navigation className="w-3 h-3" />
                )}
                <span>Detect Live GPS</span>
              </button>
            </div>
            <textarea
              rows={2}
              required
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsEditingProfile(false)}
              className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black flex items-center gap-1.5 shadow-md transition active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* TWO COLUMN GRID ON LAPTOP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {/* LEFT COLUMN: Verified Doorstep Delivery Address & Route Lock */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-950">Doorstep Delivery Address</h3>
                <p className="text-xs text-gray-500">Route & GPS verified for delivery riders</p>
              </div>
            </div>

            <button
              onClick={detectLiveLocation}
              disabled={customerProfile.isDetectingLocation}
              className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-xl transition"
            >
              {customerProfile.isDetectingLocation ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Navigation className="w-3.5 h-3.5" />
              )}
              <span>Update GPS</span>
            </button>
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-500 text-[10px] uppercase">Assigned Route (Nagar)</span>
              <span className="font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md">
                {customerProfile.locality}
              </span>
            </div>

            <div>
              <span className="font-bold text-gray-500 text-[10px] uppercase block">Full Delivery Address</span>
              <p className="text-gray-900 font-bold text-sm mt-0.5 leading-relaxed">
                {customerProfile.doorNo ? `${customerProfile.doorNo}, ` : ''}{customerProfile.address}
              </p>
            </div>

            {customerProfile.latitude && customerProfile.longitude && (
              <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-[11px] text-emerald-800 font-bold">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Exact Rider GPS Synced
                </span>
                <span className="font-mono text-gray-600">
                  {customerProfile.latitude.toFixed(4)}, {customerProfile.longitude.toFixed(4)}
                </span>
              </div>
            )}
          </div>

          <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
            <h4 className="font-black">Rider Direction Guaranteed</h4>
            <p className="text-emerald-800 text-[11px]">
              Because your address is locked to our active route, your morning milk delivery van will reach your door without delays or calls for navigation.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Active Deliveries & Subscriptions Overview */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="font-black text-base text-gray-950">Recent Deliveries & Orders</h3>
            <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {myOrders.length} Total Orders
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {myOrders.slice(0, 4).map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-emerald-800 shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-gray-950">{ord.id}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md capitalize bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {ord.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5 truncate max-w-[180px]">
                      {ord.items.map((i) => `${i.productName} (${i.selectedSize || '1L'})`).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-black text-emerald-950">{formatCurrency(ord.totalAmount)}</span>
                  <span className="block text-[10px] font-bold text-emerald-700 capitalize">
                    {ord.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
            <span>Active Doorstep Subscriptions: <strong>{mySubscriptions.filter(s => s.status === 'active').length} Active</strong></span>
            <span className="font-bold text-emerald-700">Delivered daily</span>
          </div>
        </div>
      </div>
    </div>
  );
}
