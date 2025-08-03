import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogoIcon } from '../components/icons/GenericIcons';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Anti-bot state
  const [botCheck, setBotCheck] = useState({ num1: 0, num2: 0, answer: '' });

  const generateBotCheck = () => {
    setBotCheck({
      num1: Math.floor(Math.random() * 10),
      num2: Math.floor(Math.random() * 10),
      answer: ''
    });
  };

  useEffect(() => {
    generateBotCheck();
    if (auth.user) {
      navigate(auth.user.role === 'developer' ? '/developer' : '/dashboard');
    }
  }, [auth.user, navigate]);

  const isBotCheckCorrect = useMemo(() => {
    return parseInt(botCheck.answer, 10) === botCheck.num1 + botCheck.num2;
  }, [botCheck]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Nama pengguna dan kata sandi harus diisi.");
      return;
    }
    if (!isBotCheckCorrect) {
      setError("Jawaban verifikasi salah. Silakan coba lagi.");
      generateBotCheck();
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
        const loginError = await auth.login(username.trim(), password, referralCode.trim());
        if (loginError) {
            setError(loginError);
            generateBotCheck();
            setIsLoading(false);
        } else {
            // Navigation will be handled by the useEffect hook
        }
    } catch (err) {
        setError("Terjadi kesalahan tak terduga.");
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg p-4 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-dark-bg via-gray-900 to-brand-secondary/30 animate-aurora z-0"></div>
      <div className="relative z-10 w-full max-w-md p-8 space-y-6 glassmorphism rounded-2xl shadow-2xl animate-fade-in-up">
        <div className="text-center">
            <div className="inline-block bg-gradient-to-r from-brand-primary to-brand-secondary p-4 rounded-full mb-4 shadow-lg">
                <LogoIcon className="w-12 h-12 text-white"/>
            </div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
                Selamat Datang di Raxnet
            </h1>
            <p className="mt-2 text-gray-400">Masuk untuk melanjutkan atau daftar jika Anda baru.</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-lg text-center font-semibold">{error}</div>}
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="username" className="sr-only">Nama Pengguna</label>
              <input id="username" name="username" type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
                className="appearance-none relative block w-full px-4 py-3 border border-white/10 placeholder-gray-500 text-white bg-dark-surface rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition-all"
                placeholder="Nama pengguna"
              />
            </div>
            <div>
              <label htmlFor="password-input" className="sr-only">Kata Sandi</label>
              <input id="password-input" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="appearance-none relative block w-full px-4 py-3 border border-white/10 placeholder-gray-500 text-white bg-dark-surface rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition-all"
                placeholder="Kata Sandi"
              />
            </div>
             <div>
              <label htmlFor="referral-code" className="sr-only">Kode Referral</label>
              <input id="referral-code" name="referral" type="text" value={referralCode} onChange={(e) => setReferralCode(e.target.value)}
                className="appearance-none relative block w-full px-4 py-3 border border-white/10 placeholder-gray-500 text-white bg-dark-surface rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition-all"
                placeholder="Kode Referral (Opsional)"
              />
            </div>
          </div>

          <div>
             <label htmlFor="bot-check" className="block text-sm font-medium text-gray-400 mb-2 text-center">
                Verifikasi: Berapa {botCheck.num1} + {botCheck.num2}?
             </label>
             <input id="bot-check" name="bot-check" type="number" required value={botCheck.answer} onChange={e => setBotCheck({...botCheck, answer: e.target.value})}
                className="appearance-none text-center relative block w-full px-4 py-3 border border-white/10 placeholder-gray-500 text-white bg-dark-surface rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition-all"
                placeholder="Jawaban Anda"
             />
          </div>

          <div>
            <button type="submit" disabled={isLoading || !username.trim() || !password.trim()}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:shadow-lg hover:shadow-brand-primary/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-card focus:ring-brand-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1"
            >
              <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                 <svg className={`h-5 w-5 text-purple-300 group-hover:text-purple-200 transition-all ${isLoading ? 'animate-spin' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                 </svg>
              </span>
              {isLoading ? 'Memproses...' : 'Masuk / Daftar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;