import React, { useEffect, useState } from 'react';
import { dataService } from '../services/api';
import { ScoreboardEntry } from '../types';
import { Crown, Medal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type Tab = 'daily' | 'weekly' | 'total';

const Leaderboard: React.FC = () => {
  const [users, setUsers] = useState<ScoreboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('daily');
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const data = await dataService.getScoreboard();
        setUsers(data);
      } catch (error) {
        console.error("Fetch error", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const getSortedUsers = () => {
    const keyMap = {
      daily: 'daily_water',
      weekly: 'week_water',
      total: 'total_water'
    } as const;
    
    return [...users].sort((a, b) => b[keyMap[activeTab]] - a[keyMap[activeTab]]);
  };

  const sortedUsers = getSortedUsers();

  return (
    <div className="flex flex-col h-full pt-4">
      <h1 className="text-2xl font-black text-white italic tracking-tighter mb-6 neon-text text-center">
        RANKING
      </h1>

      {/* Tabs */}
      <div className="glass p-1 rounded-xl flex mb-6">
        {(['daily', 'weekly', 'total'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === tab 
                ? 'bg-blue-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab === 'daily' ? 'Hoje' : tab === 'weekly' ? 'Semana' : 'Total'}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto pb-4 space-y-3">
        {loading ? (
          <div className="text-center py-10 text-slate-500 animate-pulse">Carregando ranking...</div>
        ) : (
          sortedUsers.map((entry, index) => {
            const isTop1 = index === 0;
            const isTop3 = index < 3;
            const isMe = entry.user_name === currentUser?.user_name;
            
            let value = 0;
            if (activeTab === 'daily') value = entry.daily_water;
            if (activeTab === 'weekly') value = entry.week_water;
            if (activeTab === 'total') value = entry.total_water;

            return (
              <div 
                key={entry.user_name}
                className={`
                  relative flex items-center p-3 rounded-xl border transition-all
                  ${isMe ? 'bg-blue-900/20 border-blue-500/50' : 'glass border-white/5'}
                  ${isTop1 ? 'border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : ''}
                `}
              >
                {/* Rank Number */}
                <div className={`
                  w-8 flex justify-center font-black text-lg italic mr-3
                  ${isTop1 ? 'text-yellow-400' : isTop3 ? 'text-slate-200' : 'text-slate-500'}
                `}>
                  {index + 1}
                </div>

                {/* Avatar */}
                <div className="relative mr-4">
                  <div className={`w-10 h-10 rounded-full overflow-hidden border-2 ${isTop1 ? 'border-yellow-400' : 'border-slate-700'}`}>
                    <img 
                      src={entry.profile_picture_url || `https://ui-avatars.com/api/?name=${entry.user_name}&background=0f172a&color=fff`} 
                      alt={entry.user_name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {isTop1 && (
                    <Crown size={14} className="absolute -top-2 -right-1 text-yellow-400 fill-yellow-400" />
                  )}
                </div>

                {/* Name */}
                <div className="flex-1">
                  <p className={`font-bold text-sm ${isTop1 ? 'text-yellow-400' : 'text-white'}`}>
                    {entry.user_name}
                    {isMe && <span className="ml-2 text-[10px] bg-blue-600 px-1.5 py-0.5 rounded text-white font-normal uppercase">VOCÊ</span>}
                  </p>
                </div>

                {/* Score */}
                <div className="text-right">
                  <span className={`font-bold ${isTop1 ? 'text-white' : 'text-slate-200'}`}>{value}</span>
                  <span className="text-xs text-slate-500 ml-1">ml</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Leaderboard;