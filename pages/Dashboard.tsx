import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/api';
import { User } from '../types';
import toast from 'react-hot-toast';
import { Plus, Droplets, GlassWater, Pencil, Crown } from 'lucide-react';

const DAILY_GOAL = 3000;

const Dashboard: React.FC = () => {
  const { user, refreshUserStats } = useAuth();
  const [kingOfDay, setKingOfDay] = useState<User | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await dataService.getScoreboard();
        // Find user with max daily_water
        if (data.length > 0) {
          const king = data.reduce((prev, current) => 
            (prev.daily_water > current.daily_water) ? prev : current
          );
          setKingOfDay(king);
        }
      } catch (e) {
        console.error("Failed to fetch king", e);
      }
    };

    fetchLeaderboard();
    refreshUserStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddWater = async (amount: number) => {
    if (!user) return;
    setIsAdding(true);
    try {
      await dataService.addWater(user.user_name, amount);
      await refreshUserStats();
      toast.success(`+${amount}ml adicionados! Mantenha a hidratação!`, {
        icon: '💧',
        style: {
          background: '#0f172a',
          color: '#fff',
          border: '1px solid rgba(59, 130, 246, 0.3)',
        },
      });
      setShowCustomInput(false);
      setCustomAmount('');
    } catch (e) {
      toast.error("Falha ao adicionar água. Verifique a conexão.");
    } finally {
      setIsAdding(false);
    }
  };

  const percentage = Math.min(100, Math.max(0, ((user?.daily_water || 0) / DAILY_GOAL) * 100));
  
  // Gauge Calculation
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col gap-8 pt-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]">
          <img 
            src={user?.profile_picture_url || `https://ui-avatars.com/api/?name=${user?.user_name}&background=0f172a&color=3b82f6`} 
            alt="Perfil" 
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Olá, {user?.user_name}</h1>
          <p className="text-xs text-blue-400 font-medium tracking-wide uppercase">Nível de Hidratação: {percentage >= 100 ? 'MÁXIMO' : percentage > 50 ? 'ÓTIMO' : 'CRÍTICO'}</p>
        </div>
      </div>

      {/* Main Gauge */}
      <div className="relative flex items-center justify-center py-4">
        {/* Glow effect */}
        <div className="absolute w-48 h-48 bg-blue-600/20 rounded-full blur-2xl animate-pulse"></div>
        
        <div className="relative w-64 h-64">
           <svg className="w-full h-full transform -rotate-90">
             {/* Background Circle */}
             <circle
               cx="50%"
               cy="50%"
               r={radius}
               className="stroke-slate-800 fill-none"
               strokeWidth="12"
             />
             {/* Progress Circle */}
             <circle
               cx="50%"
               cy="50%"
               r={radius}
               className="stroke-blue-500 fill-none transition-all duration-1000 ease-out"
               strokeWidth="12"
               strokeDasharray={circumference}
               strokeDashoffset={strokeDashoffset}
               strokeLinecap="round"
               style={{ filter: 'drop-shadow(0 0 6px rgba(59, 130, 246, 0.8))' }}
             />
           </svg>
           {/* Center Text */}
           <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-white tracking-tighter drop-shadow-lg">
                {user?.daily_water || 0}
                <span className="text-base font-normal text-slate-400 ml-1">ml</span>
              </span>
              <span className="text-xs text-slate-500 mt-1 font-medium">META: {DAILY_GOAL}ml</span>
           </div>
        </div>
      </div>

      {/* King of the Day Widget */}
      {kingOfDay && (
        <div className="glass rounded-2xl p-4 flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/10 rounded-full blur-xl -mr-10 -mt-10"></div>
          
          <div className="flex items-center gap-4 z-10">
            <div className="relative">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-yellow-500/50">
                <img 
                   src={kingOfDay.profile_picture_url || `https://ui-avatars.com/api/?name=${kingOfDay.user_name}&background=0f172a&color=eab308`} 
                   alt="Rei" 
                   className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -top-3 -right-2 transform rotate-12">
                <Crown size={20} className="text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" />
              </div>
            </div>
            <div>
              <p className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider mb-0.5">Rei do Dia</p>
              <p className="text-sm font-bold text-white">{kingOfDay.user_name}</p>
            </div>
          </div>
          
          <div className="text-right z-10">
             <span className="text-xl font-bold text-yellow-400">{kingOfDay.daily_water}</span>
             <span className="text-xs text-yellow-500/80 ml-1">ml</span>
          </div>
        </div>
      )}

      {/* Actions Grid */}
      <div className="grid grid-cols-3 gap-4 mt-auto">
        <button 
          onClick={() => handleAddWater(200)}
          disabled={isAdding}
          className="glass hover:bg-slate-800/80 active:scale-95 transition-all p-4 rounded-2xl flex flex-col items-center gap-2 group border border-white/5 hover:border-blue-500/30"
        >
          <GlassWater size={24} className="text-blue-400 group-hover:text-blue-300 group-hover:drop-shadow-[0_0_8px_rgba(96,165,250,0.8)] transition-all" />
          <span className="text-sm font-bold text-white">200ml</span>
        </button>

        <button 
          onClick={() => handleAddWater(500)}
          disabled={isAdding}
          className="bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all p-4 rounded-2xl flex flex-col items-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] border border-blue-400"
        >
          <Droplets size={24} className="text-white fill-white" />
          <span className="text-sm font-bold text-white">500ml</span>
        </button>

        <button 
           onClick={() => setShowCustomInput(!showCustomInput)}
           className="glass hover:bg-slate-800/80 active:scale-95 transition-all p-4 rounded-2xl flex flex-col items-center gap-2 border border-white/5 hover:border-blue-500/30"
        >
          <Pencil size={24} className="text-slate-400" />
          <span className="text-sm font-bold text-slate-200">Outro</span>
        </button>
      </div>

      {/* Custom Input Modal/Area */}
      {showCustomInput && (
        <div className="glass p-4 rounded-2xl flex gap-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
           <input 
             type="number" 
             placeholder="Quantidade (ml)" 
             value={customAmount}
             onChange={(e) => setCustomAmount(e.target.value)}
             className="flex-1 bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
           />
           <button 
             onClick={() => {
                const val = parseInt(customAmount);
                if(val > 0) handleAddWater(val);
             }}
             disabled={!customAmount || isAdding}
             className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-4 py-2 font-bold"
           >
             <Plus size={20} />
           </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;