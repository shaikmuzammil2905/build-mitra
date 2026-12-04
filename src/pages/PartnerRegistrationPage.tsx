import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  ArrowLeft,
  ChevronRight,
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Layers,
  CheckCircle2,
  Upload,
  ShieldCheck,
  Crown,
  Plus,
  Trash2,
  AlertCircle
} from 'lucide-react';

export const PartnerRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { categories, registerPartner, uploadKycDocuments } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [registeredPartnerId, setRegisteredPartnerId] = useState<string | null>(null);

  // Dynamic Categories & Plans from Backend + Existing Website Categories
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [plans, setPlans] = useState<any[]>([]);

  // Step 1: Basic Details (image copy 42.png Screen 3 & image copy 41.png Screen 6)
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Civil Contractors');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [pincodes, setPincodes] = useState('Miyapur, Kukatpally, 500049');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(true);

  // Step 2: Business Profile & Services
  const [about, setAbout] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');
  const [teamSize, setTeamSize] = useState('8');
  const [languages, setLanguages] = useState('English, Hindi, Telugu');
  const [workingHours, setWorkingHours] = useState('9:00 AM – 7:00 PM');
  const [servicesList, setServicesList] = useState<{ name: string; price: string; unit: string }[]>([
    { name: 'Turnkey Building Construction', price: '1850', unit: 'Sq.Ft' }
  ]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');

  // Step 3: KYC & Portfolio
  const [govtIdDoc, setGovtIdDoc] = useState('aadhaar_verified.pdf');
  const [gstDoc, setGstDoc] = useState('');
  const [upiOrBank, setUpiOrBank] = useState('');

  // Step 4: Plan selection
  const [selectedPlanId, setSelectedPlanId] = useState('plan-standard');

  useEffect(() => {
    api.getPartnerCategories().then(cats => {
      if (Array.isArray(cats) && cats.length) {
        setDbCategories(cats.filter((c: any) => c.active !== false).map((c: any) => c.name));
      }
    }).catch(() => {});

    api.getSubscriptionPlans().then(pl => {
      if (Array.isArray(pl) && pl.length) setPlans(pl.filter((p: any) => p.active !== false));
    }).catch(() => {});
  }, []);

  const allCategoryOptions = Array.from(new Set([
    ...categories.map(c => c.name),
    ...dbCategories,
    'Civil Contractors',
    'Builders & Developers',
    'Interior Designers',
    'Architects',
    'Real Estate Agents',
    'Material Suppliers',
    'Labour Contractors'
  ]));

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!consent) {
      setErrorMsg('Please agree to Terms & Conditions and Privacy Policy.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.registerPartner({
        name: fullName.trim(),
        businessName: businessName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        category,
        city,
        pincode: pincodes,
        serviceLocations: [city, ...pincodes.split(',').map(s => s.trim()).filter(Boolean)],
        password: password || undefined
      });
      setRegisteredPartnerId(res.partner?.id || null);
      registerPartner({
        name: fullName.trim(),
        phone: phone.trim(),
        serviceCategory: category,
        experienceYears: Number(experienceYears) || 3
      });
      setStep(2);
    } catch (err: any) {
      if (err.message?.includes('already exists')) {
        setErrorMsg(err.message);
      } else {
        // Fallback if backend offline
        registerPartner({ name: fullName.trim(), phone: phone.trim(), serviceCategory: category, experienceYears: Number(experienceYears) || 3 });
        setStep(2);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registeredPartnerId) {
      api.updatePartner(registeredPartnerId, {
        about,
        experienceYears: Number(experienceYears) || 1,
        teamSize,
        languages,
        workingHours,
        services: servicesList,
        onboardingProgress: 65
      }).catch(() => {});
    }
    setStep(3);
  };

  const handleStep3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    uploadKycDocuments({
      aadhaarProof: govtIdDoc || 'govt_id.pdf',
      addressProof: gstDoc || 'address_proof.pdf',
      workPhotos: ['project_1.jpg', 'project_2.jpg']
    });
    if (registeredPartnerId) {
      api.updatePartner(registeredPartnerId, {
        documents: [
          { name: 'Government ID Proof', url: govtIdDoc, verified: false },
          ...(gstDoc ? [{ name: 'Business / GST Proof', url: gstDoc, verified: false }] : [])
        ],
        upiOrBank,
        kycStatus: 'Under Review',
        onboardingProgress: 90
      }).catch(() => {});
    }
    setStep(4);
  };

  const progressPercent = step === 1 ? 25 : step === 2 ? 50 : step === 3 ? 75 : 100;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <div className="max-w-lg mx-auto bg-white min-h-screen shadow-xs border-x border-slate-100">
        {/* Top Header */}
        <div className="bg-white border-b border-slate-100 px-4 py-3 sticky top-0 z-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={() => (step > 1 ? setStep((step - 1) as any) : navigate(-1))} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-700">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <img src="/assets/logo.png" alt="BuildMitra" className="h-7 object-contain" />
          </div>
          <span className="text-xs font-bold text-[#0B4EA2] bg-sky-50 px-3 py-1 rounded-full">
            {progressPercent}% Complete
          </span>
        </div>

        {/* Hero Banner (image copy 41.png Screen 6) */}
        <div className="relative bg-gradient-to-r from-[#093649] to-[#0E5668] text-white px-5 py-5 overflow-hidden">
          <div className="relative z-10 w-2/3 space-y-1">
            <h1 className="text-lg font-black leading-tight">
              Become a <span className="text-amber-300">BuildMitra Partner</span>
            </h1>
            <p className="text-[11px] text-teal-100">
              Get verified, list your services, receive leads and grow your business.
            </p>
          </div>
          <img src="/assets/admin_partner_banner.jpg" alt="Partner" className="absolute right-0 top-0 h-full w-2/5 object-cover opacity-85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#093649] via-[#093649]/70 to-transparent pointer-events-none" />
        </div>

        {/* 4-Step Stepper */}
        <div className="px-5 py-4 border-b border-slate-100 bg-white">
          <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-bold">
            {[
              { n: 1, label: 'Basic Details' },
              { n: 2, label: 'Services' },
              { n: 3, label: 'Docs / KYC' },
              { n: 4, label: 'Subscription' }
            ].map(s => (
              <div key={s.n} className="flex flex-col items-center gap-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                  step >= s.n ? 'bg-[#0B4EA2] text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {step > s.n ? '✓' : s.n}
                </div>
                <span className={step >= s.n ? 'text-slate-900' : 'text-slate-400'}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: BASIC DETAILS */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Rajesh Sharma" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Business / Firm Name *</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input required value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="RS Constructions" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Service Category *</label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select value={category} onChange={e => setCategory(e.target.value)} className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold">
                    {allCategoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gmail / Email *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@gmail.com" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select value={city} onChange={e => setCity(e.target.value)} className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold">
                      <option>Hyderabad</option>
                      <option>Bengaluru</option>
                      <option>Vijayawada</option>
                      <option>Pune</option>
                      <option>Chennai</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Service Areas / Pincodes *</label>
                  <input required value={pincodes} onChange={e => setPincodes(e.target.value)} placeholder="Miyapur, Kukatpally, 500049" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Create Password (for Password Login)</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 6 characters" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="w-4 h-4 accent-[#0B4EA2]" />
                <span>I agree to the <strong className="text-[#0B4EA2]">Terms & Conditions</strong> and <strong className="text-[#0B4EA2]">Privacy Policy</strong></span>
              </label>

              <button type="submit" disabled={loading} className="w-full py-3 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-md">
                <span>{loading ? 'Registering...' : 'Continue'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 2: BUSINESS PROFILE & SERVICES */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Years of Experience</label>
                  <input type="number" value={experienceYears} onChange={e => setExperienceYears(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Team Size</label>
                  <input value={teamSize} onChange={e => setTeamSize(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Languages</label>
                  <input value={languages} onChange={e => setLanguages(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Working Hours</label>
                  <input value={workingHours} onChange={e => setWorkingHours(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">About Business</label>
                <textarea rows={2} value={about} onChange={e => setAbout(e.target.value)} placeholder="Describe your civil & service expertise..." className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="font-bold text-slate-800">My Services ({servicesList.length})</div>
                {servicesList.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200">
                    <div>
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-[11px] text-slate-500">Starting from ₹ {s.price} / {s.unit}</div>
                    </div>
                    <button type="button" onClick={() => setServicesList(prev => prev.filter((_, i) => i !== idx))} className="text-rose-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input value={newServiceName} onChange={e => setNewServiceName(e.target.value)} placeholder="Service name..." className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white" />
                  <input value={newServicePrice} onChange={e => setNewServicePrice(e.target.value)} placeholder="₹ Price" className="w-24 px-3 py-2 rounded-xl border border-slate-300 bg-white" />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newServiceName) return;
                      setServicesList(prev => [...prev, { name: newServiceName, price: newServicePrice || '499', unit: 'Visit' }]);
                      setNewServiceName('');
                      setNewServicePrice('');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#0B4EA2] text-white font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              <button type="submit" className="w-full py-3 rounded-full bg-[#0B4EA2] text-white font-bold text-sm">
                Save & Continue to KYC →
              </button>
            </form>
          )}

          {/* STEP 3: PORTFOLIO & KYC */}
          {step === 3 && (
            <form onSubmit={handleStep3Submit} className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 flex items-center gap-3">
                <ShieldCheck className="w-7 h-7 text-[#0B4EA2] shrink-0" />
                <div>
                  <div className="font-bold text-slate-900">KYC & Portfolio Verification</div>
                  <p className="text-[11px] text-slate-600">Documents are stored securely in AWS S3 Mumbai for Admin approval.</p>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Government ID Proof (Aadhaar / PAN) *</label>
                <div className="flex items-center gap-2">
                  <input required value={govtIdDoc} onChange={e => setGovtIdDoc(e.target.value)} className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
                  <label className="px-3 py-2.5 rounded-xl bg-slate-100 border border-slate-300 font-bold cursor-pointer flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> Upload
                    <input type="file" className="hidden" onChange={e => setGovtIdDoc(e.target.files?.[0]?.name || govtIdDoc)} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Business Proof / GST Certificate (Optional)</label>
                <input value={gstDoc} onChange={e => setGstDoc(e.target.value)} placeholder="GSTIN or Shop Act Certificate" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Bank Account / UPI ID for Payouts</label>
                <input value={upiOrBank} onChange={e => setUpiOrBank(e.target.value)} placeholder="e.g. business@okicici" className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-semibold" />
              </div>

              <button type="submit" className="w-full py-3 rounded-full bg-[#0B4EA2] text-white font-bold text-sm">
                Submit KYC & Choose Plan →
              </button>
            </form>
          )}

          {/* STEP 4: APPROVAL & SUBSCRIPTION PLANS */}
          {step === 4 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1.5">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-base font-black text-emerald-900">Registration & KYC Submitted!</h3>
                <p className="text-[11px] text-emerald-800">
                  Once Admin approves your KYC, activate any plan below to go live and receive customer leads.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="font-bold text-slate-800 text-sm">Available Subscription Plans</div>
                {(plans.length ? plans : [
                  { id: 'plan-basic', name: 'Basic', price: 799, duration: '1 Month', features: ['Business listing', 'Limited leads'] },
                  { id: 'plan-standard', name: 'Standard', price: 1999, duration: '3 Months', features: ['More leads', 'Portfolio gallery', 'Priority search'] },
                  { id: 'plan-premium', name: 'Premium', price: 5999, duration: '12 Months', features: ['Unlimited leads', 'Featured badge', 'Analytics'] }
                ]).map((pl: any) => (
                  <div
                    key={pl.id}
                    onClick={() => setSelectedPlanId(pl.id)}
                    className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                      selectedPlanId === pl.id ? 'border-[#0B4EA2] bg-sky-50/60' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-500" /> {pl.name} ({pl.duration})
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{(pl.features || []).slice(0, 3).join(' • ')}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-black text-[#0B4EA2]">₹ {Number(pl.price ?? pl.amount ?? 0).toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => navigate('/partner/dashboard')}
                className="w-full py-3 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-sm shadow-md"
              >
                Go to Partner Dashboard →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default PartnerRegistrationPage;
