
import React, { useState, useRef } from 'react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  language: 'en' | 'hi';
}

export const Login: React.FC<LoginProps> = ({ onLogin, language }) => {
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [step, setStep] = useState(1);
  const [loginMethod, setLoginMethod] = useState<'phone' | 'google' | null>(null);
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [selfie, setSelfie] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    title: language === 'en' ? 'Welcome to Apni Sawari' : 'Apni Sawari में आपका स्वागत है',
    desc: language === 'en' ? 'The Transport Lead & Request Platform' : 'ट्रांसपोर्ट लीड और रिक्वेस्ट प्लेटफॉर्म',
    phoneMethod: language === 'en' ? 'Continue with Phone' : 'फोन से लॉगिन करें',
    googleMethod: language === 'en' ? 'Sign in with Google' : 'Google से लॉगिन करें',
    phoneLabel: language === 'en' ? 'Mobile Number' : 'मोबाइल नंबर',
    emailLabel: language === 'en' ? 'Gmail Address' : 'जीमेल पता',
    nameLabel: language === 'en' ? 'Full Name' : 'पूरा नाम',
    vNumLabel: language === 'en' ? 'Your Vehicle Number' : 'आपकी गाड़ी का नंबर',
    vNumPlaceholder: language === 'en' ? 'e.g. BR 01 AB 1234' : 'जैसे BR 01 AB 1234',
    otpLabel: language === 'en' ? 'Enter 4-digit OTP' : '4-अंकों का OTP दर्ज करें',
    roleLabel: language === 'en' ? 'I am a...' : 'मैं हूँ एक...',
    customer: language === 'en' ? 'Customer' : 'कस्टमर',
    driver: language === 'en' ? 'Driver / Owner' : 'ड्राइवर / मालिक',
    admin: language === 'en' ? 'Admin (Demo)' : 'एडमिन',
    next: language === 'en' ? 'Continue' : 'जारी रखें',
    login: language === 'en' ? 'Login' : 'लॉगिन',
    selfieTitle: language === 'en' ? 'Driver Photo Verification' : 'ड्राइवर फोटो सत्यापन',
    selfieDesc: language === 'en' ? 'Take a clear selfie. This will be shown to customers.' : 'एक साफ सेल्फी लें। यह ग्राहकों को दिखाई जाएगी।',
    takePhoto: language === 'en' ? 'Capture Selfie' : 'सेल्फी लें',
    finish: language === 'en' ? 'Finish Registration' : 'पंजीकरण पूरा करें',
    changeMethod: language === 'en' ? 'Change Login Method' : 'लॉगिन का तरीका बदलें',
    phoneRequired: language === 'en' ? 'Mobile number is required for transport updates' : 'ट्रांसपोर्ट अपडेट के लिए मोबाइल नंबर अनिवार्य है',
    optional: language === 'en' ? '(Optional)' : '(वैकल्पिक)',
  };

  const handleNext = () => {
    // Basic validation
    if (name.trim().length < 2) {
      alert(language === 'en' ? 'Please enter your name' : 'कृपया अपना नाम दर्ज करें');
      return;
    }

    if (phone.length !== 10) {
      alert(language === 'en' ? 'Please enter a valid 10 digit number' : 'कृपया सही 10 अंकों का नंबर दर्ज करें');
      return;
    }

    if (role === UserRole.DRIVER && vehicleNumber.trim().length < 4) {
      alert(language === 'en' ? 'Vehicle number is mandatory for drivers' : 'ड्राइवरों के लिए गाड़ी का नंबर अनिवार्य है');
      return;
    }

    setStep(2);
  };

  const handleGoogleMock = () => {
    setLoginMethod('google');
    // Simulate picking a google account
    setName('Demo User');
    setEmail('demo.user@gmail.com');
  };

  const handleOtpSubmit = () => {
    if (role === UserRole.DRIVER) {
      setStep(3);
    } else {
      finalizeLogin();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelfie(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const finalizeLogin = () => {
    if (role === UserRole.DRIVER && !selfie) {
      alert(language === 'en' ? 'Selfie is required for driver registration' : 'ड्राइवर पंजीकरण के लिए सेल्फी आवश्यक है');
      return;
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      phone: phone, // Phone is now always captured
      email: email || undefined,
      name: name.trim(),
      role,
      walletBalance: role === UserRole.DRIVER ? 500 : 0,
      isApproved: true,
      selfieUrl: selfie || undefined,
      vehicleNumber: role === UserRole.DRIVER ? vehicleNumber.toUpperCase() : undefined
    };
    onLogin(newUser);
  };

  return (
    <div className="p-6 h-full flex flex-col justify-center animate-fadeIn bg-white overflow-y-auto">
      <div className="text-center mb-6">
        <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4 rotate-3 shadow-xl shadow-emerald-100">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </div>
        <h2 className="text-2xl font-black text-gray-900 leading-tight">{t.title}</h2>
        <p className="text-emerald-600 text-xs font-bold mt-1 uppercase tracking-widest">{t.desc}</p>
      </div>

      <div className="space-y-4">
        {step === 1 && !loginMethod ? (
          <div className="space-y-4 animate-slideInUp">
            <button
              onClick={() => setLoginMethod('phone')}
              className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white py-5 rounded-3xl font-bold shadow-xl active:scale-95 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
              {t.phoneMethod}
            </button>
            <button
              onClick={handleGoogleMock}
              className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 text-gray-700 py-5 rounded-3xl font-bold shadow-sm active:scale-95 transition-all"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              {t.googleMethod}
            </button>
            
            <button
              onClick={() => { setLoginMethod('phone'); setRole(UserRole.ADMIN); setName('Admin'); setPhone('9999999999'); }}
              className="w-full text-gray-400 py-4 text-xs font-bold uppercase tracking-widest"
            >
              {t.admin}
            </button>
          </div>
        ) : step === 1 && loginMethod ? (
          <div className="bg-white p-2 animate-fadeIn space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">{t.roleLabel}</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRole(UserRole.CUSTOMER)}
                  className={`py-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${role === UserRole.CUSTOMER ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-md' : 'border-gray-100 text-gray-400'}`}
                >
                  <span className="text-xl">👤</span>
                  <span className="text-[10px] font-bold uppercase">{t.customer}</span>
                </button>
                <button
                  onClick={() => setRole(UserRole.DRIVER)}
                  className={`py-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${role === UserRole.DRIVER ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-md' : 'border-gray-100 text-gray-400'}`}
                >
                  <span className="text-xl">🛺</span>
                  <span className="text-[10px] font-bold uppercase">{t.driver}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-black text-gray-400 mb-1">{t.nameLabel}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border-2 border-gray-50 bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 ring-emerald-100 font-bold"
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black text-gray-400 mb-1">
                  {t.phoneLabel} <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center border-2 border-gray-50 bg-gray-50 rounded-2xl p-4 focus-within:ring-2 ring-emerald-100">
                  <span className="text-gray-400 mr-2 font-bold">+91</span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="flex-1 outline-none text-lg font-bold tracking-widest bg-transparent"
                    placeholder="00000 00000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black text-gray-400 mb-1">
                  {t.emailLabel} {loginMethod === 'phone' && t.optional}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  readOnly={loginMethod === 'google'}
                  className={`w-full border-2 border-gray-50 rounded-2xl p-4 outline-none font-bold ${loginMethod === 'google' ? 'bg-gray-100 text-gray-500' : 'bg-gray-50 focus:ring-2 ring-emerald-100'}`}
                  placeholder="example@gmail.com"
                />
              </div>

              {role === UserRole.DRIVER && (
                <div className="animate-slideInDown">
                  <label className="block text-[10px] uppercase font-black text-gray-400 mb-1">{t.vNumLabel}</label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    className="w-full border-2 border-gray-50 bg-gray-50 rounded-2xl p-4 outline-none focus:ring-2 ring-emerald-100 uppercase font-bold tracking-widest"
                    placeholder={t.vNumPlaceholder}
                  />
                </div>
              )}
            </div>

            <div className="pt-4 space-y-3">
              <button
                onClick={handleNext}
                className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-bold shadow-xl shadow-emerald-100 active:scale-95 transition-all"
              >
                {t.next}
              </button>
              <button
                onClick={() => setLoginMethod(null)}
                className="w-full text-gray-400 font-bold py-2 text-xs uppercase tracking-widest"
              >
                {t.changeMethod}
              </button>
            </div>
          </div>
        ) : step === 2 ? (
          <div className="animate-fadeIn space-y-8">
            <div className="text-center">
              <label className="block text-lg font-bold text-gray-800 mb-2">{t.otpLabel}</label>
              <p className="text-xs text-gray-400">Sent to +91 {phone}</p>
            </div>
            <div className="flex justify-between gap-3 px-4">
              {[1, 2, 3, 4].map((i) => (
                <input
                  key={i}
                  type="text"
                  readOnly
                  className="w-full h-16 bg-gray-50 border-2 border-gray-100 rounded-2xl text-center text-3xl font-black text-emerald-600 outline-none"
                  defaultValue={i}
                />
              ))}
            </div>
            <div className="space-y-3">
              <button
                onClick={handleOtpSubmit}
                className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-bold shadow-xl shadow-emerald-100 active:scale-95 transition-all"
              >
                {role === UserRole.DRIVER ? t.next : t.login}
              </button>
              <button onClick={() => setStep(1)} className="w-full text-gray-400 font-bold py-2 text-xs uppercase tracking-widest">Back</button>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-8 animate-fadeIn">
            <div>
              <h3 className="text-2xl font-black text-gray-800">{t.selfieTitle}</h3>
              <p className="text-sm text-gray-500 mt-2">{t.selfieDesc}</p>
            </div>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative w-48 h-48 mx-auto rounded-[40px] border-8 border-emerald-50 bg-gray-50 overflow-hidden flex items-center justify-center cursor-pointer group hover:border-emerald-100 transition-all shadow-inner"
            >
              {selfie ? (
                <img src={selfie} alt="Selfie" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm text-emerald-600">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p className="text-[10px] font-black text-gray-400 tracking-tighter uppercase">Tap to Capture</p>
                </div>
              )}
            </div>

            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              capture="user"
              className="hidden"
            />

            <div className="space-y-3">
              <button
                disabled={!selfie}
                onClick={finalizeLogin}
                className={`w-full py-5 rounded-3xl font-bold shadow-xl transition-all ${selfie ? 'bg-emerald-600 text-white shadow-emerald-100 active:scale-95' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
              >
                {t.finish}
              </button>
              <button onClick={() => setStep(2)} className="w-full text-gray-400 font-bold py-2 text-xs uppercase tracking-widest">Back</button>
            </div>
          </div>
        )}
      </div>
      
      <p className="text-[10px] text-gray-400 text-center mt-auto pt-6 px-10 italic">
        🔒 Both Mobile and Google login are linked to your secure account.
      </p>
    </div>
  );
};
