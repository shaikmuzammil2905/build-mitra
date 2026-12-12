import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
  User,
  Wrench,
  AlertCircle,
  Mail,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

const BUSINESS_TYPES = ['Individual', 'Proprietorship', 'Partnership', 'Company'] as const;

const DEFAULT_CATEGORIES = [
  'Painting & Civil Works',
  'Civil Contractors',
  'Interior Designers',
  'Architects',
  'Plumbers',
  'Electricians',
  'Builders & Developers',
  'Real Estate Agents',
  'Carpenters',
  'Material Suppliers',
];

const SUGGESTED_SERVICES = [
  'Interior Painting',
  'Exterior Waterproofing',
  'Civil Masonry & Plaster',
  'Modular Kitchen & Interiors',
  'Plumbing & Sanitary',
  'Electrical Wiring',
  'Flooring & Tiling',
  'False Ceiling & POP',
];

export default function PartnerRegistrationPage() {
  const navigate = useNavigate();
  const { registerPartner: registerLocalPartner } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Business Details
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<(typeof BUSINESS_TYPES)[number]>('Proprietorship');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  // Step 2: Service & Category
  const [category, setCategory] = useState('Painting & Civil Works');
  const [selectedServices, setSelectedServices] = useState<string[]>(['Interior Painting', 'Exterior Waterproofing']);
  const [customService, setCustomService] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [operatingAreas, setOperatingAreas] = useState('Madhapur, Gachibowli, Jubilee Hills, Kondapur');
  const [experienceYears, setExperienceYears] = useState('5');

  // Step 3: Documents & eKYC
  const [aadhaarFile, setAadhaarFile] = useState('');
  const [businessProofFile, setBusinessProofFile] = useState('');
  const [addressProofFile, setAddressProofFile] = useState('');
  const [ekycAadhaar, setEkycAadhaar] = useState('');
  const [ekycOtpSent, setEkycOtpSent] = useState(false);
  const [ekycOtp, setEkycOtp] = useState('');
  const [ekycVerified, setEkycVerified] = useState(false);

  // Step 4: Consent
  const [agreed, setAgreed] = useState(true);

  useEffect(() => {
    api
      .getPartnerCategories()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          const names = list.map((c: any) => c.name).filter(Boolean);
          if (names.length > 0) {
            setCategories(names);
            setCategory(names[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  const toggleService = (svc: string) => {
    setSelectedServices((prev) =>
      prev.includes(svc) ? prev.filter((item) => item !== svc) : [...prev, svc]
    );
  };

  const addCustomService = () => {
    const trimmed = customService.trim();
    if (trimmed && !selectedServices.includes(trimmed)) {
      setSelectedServices((prev) => [...prev, trimmed]);
      setCustomService('');
    }
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!fullName.trim() || !businessName.trim() || !mobile.trim() || !email.trim()) {
        setError('Please fill in all required Business Details fields.');
        return;
      }
      if (mobile.replace(/\D/g, '').length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!category || selectedServices.length === 0 || !operatingAreas.trim()) {
        setError('Please select a Business Category, at least one service, and operating areas.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!aadhaarFile && !ekycVerified) {
        setError('Please upload Aadhaar / ID Proof or complete eKYC verification.');
        return;
      }
      setStep(4);
    }
  };

  const handleBack = () => {
    setError('');
    if (step === 1) {
      navigate('/partner/login?view=welcome');
    } else {
      setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleFilePick = (setter: (name: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setter(file.name);
  };

  const handleSubmit = async () => {
    setError('');
    if (!agreed) {
      setError('Please accept the Partner Terms & Conditions to submit.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: fullName.trim(),
        businessName: businessName.trim(),
        businessType,
        phone: mobile.trim(),
        whatsapp: mobile.trim(),
        email: email.trim(),
        category,
        services: selectedServices,
        city: city.trim(),
        serviceAreas: operatingAreas.split(',').map((s) => s.trim()).filter(Boolean),
        experienceYears: Number(experienceYears) || 1,
        kycStatus: ekycVerified ? ('Verified' as const) : ('Under Review' as const),
        kycDocuments: {
          aadhaarProof: aadhaarFile || (ekycVerified ? 'Aadhaar eKYC Verified' : ''),
          businessProof: businessProofFile || '',
          addressProof: addressProofFile || '',
        },
      };

      try {
        await api.registerPartner(payload);
      } catch {
        // Fallback to local state persistence if backend is offline
      }

      registerLocalPartner({
        name: businessName.trim() || fullName.trim(),
        phone: mobile.trim(),
        serviceCategory: category,
        experienceYears: Number(experienceYears) || 1,
      });

      localStorage.setItem(
        'bm_partner_onboarding',
        JSON.stringify({
          fullName: fullName.trim(),
          businessName: businessName.trim(),
          businessType,
          phone: mobile.trim(),
          whatsapp: mobile.trim(),
          email: email.trim(),
          category,
          services: selectedServices,
          city: city.trim(),
          operatingAreas,
          ekycVerified,
        })
      );

      navigate('/partner/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    { num: 1, label: 'Business' },
    { num: 2, label: 'Services' },
    { num: 3, label: 'eKYC' },
    { num: 4, label: 'Review' },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F9] flex flex-col items-center px-3 py-5 sm:py-8">
      <div className="w-full max-w-[520px] bg-white rounded-[28px] shadow-[0_12px_40px_rgba(15,23,42,0.08)] border border-slate-100 overflow-hidden">
        {/* Top Bar */}
        <div className="px-5 pt-4 pb-3.5 flex items-center justify-between border-b border-slate-100">
          <button
            type="button"
            onClick={handleBack}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <img
              src="/assets/logo.png"
              alt="BuildMitra"
              className="h-7 w-auto object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <span className="font-extrabold text-base tracking-tight text-[#1E3A8A]">
              BUILD<span className="text-[#EF4444]">MITRA</span>
            </span>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-bold border border-blue-100">
            Step {step} of 4
          </span>
        </div>

        {/* Title & 4-Step Stepper */}
        <div className="px-5 pt-4 pb-3 bg-slate-50/70 border-b border-slate-100">
          <h1 className="text-lg font-extrabold text-slate-900">Partner Onboarding</h1>
          <div className="mt-3 flex items-center justify-between">
            {stepLabels.map((s, idx) => {
              const isDone = step > s.num;
              const isCurrent = step === s.num;
              return (
                <React.Fragment key={s.num}>
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                        isDone
                          ? 'bg-[#10B981] text-white'
                          : isCurrent
                          ? 'bg-[#2563EB] text-white ring-4 ring-blue-100'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                    </div>
                    <span
                      className={`text-[10px] font-semibold ${
                        isCurrent ? 'text-[#2563EB]' : isDone ? 'text-[#10B981]' : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < stepLabels.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-1.5 -mt-4 rounded-full ${
                        step > s.num ? 'bg-[#10B981]' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">1. Business Details</h2>
                <p className="text-xs text-slate-500">Tell us about yourself and your firm.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Business / Firm Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Sri Sai Painting & Civil Works"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Business Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {BUSINESS_TYPES.map((type) => {
                    const active = businessType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setBusinessType(type)}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition ${
                          active
                            ? 'border-[#2563EB] bg-blue-50/70 text-[#1E40AF]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            active ? 'border-[#2563EB]' : 'border-slate-300'
                          }`}
                        >
                          {active && <span className="w-2 h-2 rounded-full bg-[#2563EB]" />}
                        </span>
                        <span>{type}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="flex rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden focus-within:border-[#2563EB] focus-within:bg-white">
                  <span className="px-3.5 py-2.5 bg-slate-100 text-slate-700 text-sm font-semibold border-r border-slate-200 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="flex-1 px-3.5 py-2.5 bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@yourbusiness.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">2. Service & Category</h2>
                <p className="text-xs text-slate-500">
                  Choose your category, offerings, and service locations.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Business Category <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Wrench className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Services / Offerings <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {SUGGESTED_SERVICES.map((svc) => {
                    const active = selectedServices.includes(svc);
                    return (
                      <button
                        key={svc}
                        type="button"
                        onClick={() => toggleService(svc)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {active ? `✓ ${svc}` : `+ ${svc}`}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customService}
                    onChange={(e) => setCustomService(e.target.value)}
                    placeholder="Add custom service..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={addCustomService}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Operating Areas <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <textarea
                    rows={2}
                    value={operatingAreas}
                    onChange={(e) => setOperatingAreas(e.target.value)}
                    placeholder="Localities or PIN codes you serve (comma separated)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">3. Documents & eKYC</h2>
                <p className="text-xs text-slate-500">
                  Upload verification documents or verify via instant Aadhaar eKYC.
                </p>
              </div>

              {[
                {
                  label: 'Aadhaar / ID Proof *',
                  file: aadhaarFile,
                  setter: setAadhaarFile,
                },
                {
                  label: 'Business Proof (GST / Shop Act)',
                  file: businessProofFile,
                  setter: setBusinessProofFile,
                },
                {
                  label: 'Address Proof',
                  file: addressProofFile,
                  setter: setAddressProofFile,
                },
              ].map((doc) => (
                <label
                  key={doc.label}
                  className="flex items-center justify-between p-3.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 hover:bg-blue-50/40 hover:border-[#2563EB] cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#2563EB]">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{doc.label}</p>
                      <p className="text-[11px] text-slate-500">
                        {doc.file ? `Uploaded: ${doc.file}` : 'Tap to upload PDF, JPG or PNG'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    {doc.file ? 'Change' : 'Upload'}
                  </span>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFilePick(doc.setter)} className="hidden" />
                </label>
              ))}

              {/* Green eKYC Integration Card */}
              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#10B981]" />
                    <span className="text-xs font-extrabold text-emerald-900">
                      eKYC Integration *
                    </span>
                  </div>
                  {ekycVerified && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold">
                      Verified
                    </span>
                  )}
                </div>

                {!ekycVerified && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={12}
                        value={ekycAadhaar}
                        onChange={(e) => setEkycAadhaar(e.target.value.replace(/\D/g, ''))}
                        placeholder="12-digit Aadhaar Number"
                        className="flex-1 px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs focus:outline-none focus:border-[#10B981]"
                      />
                      <button
                        type="button"
                        onClick={() => setEkycOtpSent(true)}
                        className="px-3 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold shrink-0"
                      >
                        Send OTP
                      </button>
                    </div>
                    {ekycOtpSent && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={ekycOtp}
                          onChange={(e) => setEkycOtp(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter 6-digit OTP"
                          className="flex-1 px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs focus:outline-none focus:border-[#10B981]"
                        />
                        <button
                          type="button"
                          onClick={() => setEkycVerified(true)}
                          className="px-3 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold shrink-0"
                        >
                          Verify
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">4. Review & Submit</h2>
                <p className="text-xs text-slate-500">
                  Verify your onboarding details before submitting for Admin approval.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Full Name</span>
                  <span className="font-bold text-slate-900">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Business / Firm</span>
                  <span className="font-bold text-slate-900">{businessName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Business Type</span>
                  <span className="font-semibold text-slate-800">{businessType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mobile / Email</span>
                  <span className="font-semibold text-slate-800">
                    +91 {mobile} · {email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category</span>
                  <span className="font-bold text-[#2563EB]">{category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Operating Areas</span>
                  <span className="font-semibold text-slate-800 text-right max-w-[220px]">
                    {city} ({operatingAreas})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">eKYC / Documents</span>
                  <span className="font-bold text-[#10B981]">
                    {ekycVerified ? 'eKYC Verified' : aadhaarFile ? 'Documents Attached' : 'Pending'}
                  </span>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#10B981] focus:ring-[#10B981]"
                />
                <span>
                  I confirm that all submitted business and KYC details are accurate and agree to
                  BuildMitra&apos;s Partner Terms &amp; Conditions.
                </span>
              </label>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition"
              >
                Back
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm shadow-blue-600/20 transition"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
