import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Trophy, User } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-24 relative overflow-hidden">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-md mx-auto min-h-screen relative flex flex-col">
        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-50">
           <div className="max-w-md mx-auto">
             <div className="glass backdrop-blur-xl border-t border-white/10 px-6 py-4 flex justify-between items-center pb-8 pt-4">
                <Link to="/" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/') ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}>
                  <Home size={24} strokeWidth={isActive('/') ? 2.5 : 2} />
                  <span className="text-[10px] font-medium tracking-wide">INÍCIO</span>
                </Link>
                
                <Link to="/leaderboard" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/leaderboard') ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}>
                  <Trophy size={24} strokeWidth={isActive('/leaderboard') ? 2.5 : 2} />
                  <span className="text-[10px] font-medium tracking-wide">RANKING</span>
                </Link>
                
                <Link to="/profile" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/profile') ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}>
                  <User size={24} strokeWidth={isActive('/profile') ? 2.5 : 2} />
                  <span className="text-[10px] font-medium tracking-wide">PERFIL</span>
                </Link>
             </div>
           </div>
        </nav>
      </div>
    </div>
  );
};

export default Layout;