import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import { GraduationCap, User, AlertCircle, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import campusImg from '../assets/mu-campus-1.jpg';
import logoImg from '../assets/mu-logo-white.png';

export default function StudentLoginPage() {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const loginWithId = async (targetId) => {
    const idToUse = (targetId || studentId || '').trim();
    if (!idToUse) {
      setError('Please enter your Metropolitan University Student ID Number.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await authApi.studentLogin({ studentId: idToUse });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        navigate('/student');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Student ID not found. Please verify your Student ID number.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    await loginWithId(studentId);
  };

  const handleQuickDemoLogin = (id) => {
    setStudentId(id);
    loginWithId(id);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-slate-950 overflow-hidden">
      {/* Background Campus Photo with Deep Blue Gradient */}
      <div className="absolute inset-0 z-0">
        <img
          src={campusImg}
          alt="Metropolitan University Bateshwar Campus"
          className="w-full h-full object-cover object-center opacity-25 filter blur-[1px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-[#0f2b5c]/80" />
      </div>

      <div className="relative z-10 max-w-md w-full bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-blue-500/30 overflow-hidden text-white">
        {/* Banner Header */}
        <div className="bg-gradient-to-b from-[#0f2b5c] to-blue-950 p-6 text-center border-b border-white/10 relative">
          <div className="flex justify-center mb-2">
            <img src={logoImg} alt="Metropolitan University" className="h-12 w-auto object-contain drop-shadow" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">METROPOLITAN UNIVERSITY</h1>
          <p className="text-blue-200 text-xs mt-0.5">Student Academic & Financial Portal</p>
          <div className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-0.5 rounded-full uppercase tracking-wider">
            <CheckCircle2 className="w-3 h-3" />
            Direct Student ID Access • No Password Required
          </div>
        </div>

        {/* 1-Click Fast Student Demo Accounts */}
        <div className="p-4 bg-slate-950/60 border-b border-white/10">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              1-Click Demo Students (8 Distinct Scenarios)
            </span>
            <span className="text-[10px] text-slate-400 lowercase font-normal">Click any student to log in directly</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs max-h-56 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('231-115-115')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-emerald-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Chaity Koiry</span>
                <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded">CSE</span>
              </div>
              <div className="text-[10px] text-emerald-400 font-mono mt-0.5">ID: 231-115-115</div>
              <div className="text-[9px] text-slate-400 truncate">10% Waiver • All 8 Sem Cleared</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('231-115-042')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-blue-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Clara Oswald</span>
                <span className="text-[9px] text-blue-400 bg-blue-500/10 px-1 py-0.2 rounded">CSE</span>
              </div>
              <div className="text-[10px] text-blue-300 font-mono mt-0.5">ID: 231-115-042</div>
              <div className="text-[9px] text-amber-300 font-semibold truncate">20% VC Waiver • 4-Installment</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('232-118-055')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-purple-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Tanvir Ahmed</span>
                <span className="text-[9px] text-purple-400 bg-purple-500/10 px-1 py-0.2 rounded">SWE</span>
              </div>
              <div className="text-[10px] text-purple-300 font-mono mt-0.5">ID: 232-118-055</div>
              <div className="text-[9px] text-amber-400 truncate">25% Waiver • Pending Slip Queue</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('233-112-019')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-pink-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Sadia Jahan</span>
                <span className="text-[9px] text-pink-400 bg-pink-500/10 px-1 py-0.2 rounded">BBA</span>
              </div>
              <div className="text-[10px] text-pink-300 font-mono mt-0.5">ID: 233-112-019</div>
              <div className="text-[9px] text-rose-400 truncate">15% Waiver • 8 Days Late Fine</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('223-116-088')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-amber-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Mahdi Al-Razi</span>
                <span className="text-[9px] text-amber-400 bg-amber-500/10 px-1 py-0.2 rounded">EEE</span>
              </div>
              <div className="text-[10px] text-amber-300 font-mono mt-0.5">ID: 223-116-088</div>
              <div className="text-[9px] text-amber-300 truncate">50% Need Aid • Library Book Hold</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('231-120-007')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-teal-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Nusrat Jahan</span>
                <span className="text-[9px] text-teal-400 bg-teal-500/10 px-1 py-0.2 rounded">ENG</span>
              </div>
              <div className="text-[10px] text-teal-300 font-mono mt-0.5">ID: 231-120-007</div>
              <div className="text-[9px] text-emerald-400 truncate">10% Waiver • Bangla QR Cleared</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('241-114-033')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-indigo-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Rashedul Karim</span>
                <span className="text-[9px] text-indigo-400 bg-indigo-500/10 px-1 py-0.2 rounded">LAW</span>
              </div>
              <div className="text-[10px] text-indigo-300 font-mono mt-0.5">ID: 241-114-033</div>
              <div className="text-[9px] text-slate-300 truncate">0% Waiver • Fresh Intake (Batch 60)</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('232-125-012')}
              className="p-2 bg-slate-900/90 hover:bg-blue-900/50 border border-slate-700 hover:border-emerald-400 rounded-xl text-left transition"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span className="truncate">Farhana Akhter</span>
                <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded">ECO</span>
              </div>
              <div className="text-[10px] text-emerald-300 font-mono mt-0.5">ID: 232-125-012</div>
              <div className="text-[9px] text-emerald-400 truncate">100% Full Waiver • Freedom Fighter</div>
            </button>
          </div>
        </div>

        {/* Login Form (Student ID Only) */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-950/80 border border-rose-500/50 text-rose-200 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Enter Your Student ID Number
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. 231-115-115"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-700 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-xl text-sm font-mono font-bold text-white placeholder-slate-500 outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Simply enter your official Student ID (Batch-Intake-Roll, e.g. <span className="font-mono text-amber-300">231-115-115</span>) to access your portal immediately.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-[#0f2b5c] hover:from-blue-500 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              'Opening Student Portal...'
            ) : (
              <>
                Enter Student Portal with Student ID
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </>
            )}
          </button>
        </form>

        {/* Footer Links */}
        <div className="p-4 bg-slate-950/80 border-t border-white/5 text-center text-xs text-slate-400 flex flex-col gap-2">
          <div>
            Are you a Faculty Member or University Officer?{' '}
            <Link to="/admin/login" className="text-amber-400 hover:text-amber-300 font-bold underline">
              Go to Administration Portal
            </Link>
          </div>
          <div className="text-[10px] text-slate-500">
            Accounts Section Helpline: 01757535844 • NRBC Bank Campus Branch, Bateshwar
          </div>
        </div>
      </div>
    </div>
  );
}
