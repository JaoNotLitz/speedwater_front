import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import toast from 'react-hot-toast';
import { Droplets } from 'lucide-react';

const Login: React.FC = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();

  // On mount, check if credentials exist in local storage and autofill
  useEffect(() => {
    const storedUser = localStorage.getItem('speedwater_username');
    const storedPass = localStorage.getItem('speedwater_password');
    if (storedUser) setUserName(storedUser);
    if (storedPass) setPassword(storedPass);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isSignup) {
        await authService.signup(userName, password, email);
        toast.success("Conta criada! Iniciando sessão...");
        // Auto-login flow
        const user = await authService.login(userName, password);
        
        // Persist credentials
        localStorage.setItem('speedwater_username', userName);
        localStorage.setItem('speedwater_password', password);
        
        login(user);
      } else {
        const user = await authService.login(userName, password);
        
        // Persist credentials
        localStorage.setItem('speedwater_username', userName);
        localStorage.setItem('speedwater_password', password);
        
        login(user);
        toast.success("Bem-vindo de volta!");
      }
    } catch (error) {
      console.error(error);
      toast.error(isSignup ? "Falha no cadastro." : "Credenciais inválidas.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-slate-950">
       {/* Background Effects */}
       <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
       
       <div className="w-full max-w-sm z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(37,99,235,0.6)] mb-4 rotate-3">
              <Droplets size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter italic">SPEED<span className="text-blue-500">WATER</span></h1>
            <p className="text-slate-400 text-sm mt-1">Hidrate-se ou Desidrate-se.</p>
          </div>

          <div className="glass p-8 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl">
             <h2 className="text-xl font-bold text-white mb-6 text-center">{isSignup ? 'Criar Conta' : 'Acessar Terminal'}</h2>
             
             <form onSubmit={handleSubmit} className="flex flex-col gap-4">
               <div>
                 <input 
                   type="text" 
                   placeholder="Usuário" 
                   value={userName}
                   onChange={(e) => setUserName(e.target.value)}
                   className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                   required
                 />
               </div>
               
               {isSignup && (
                 <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                   <input 
                     type="email" 
                     placeholder="Email de Recuperação" 
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                     required
                   />
                 </div>
               )}

               <div>
                 <input 
                   type="password" 
                   placeholder="Senha" 
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                   required
                 />
               </div>

               <button 
                 type="submit" 
                 disabled={loading}
                 className="mt-2 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
               >
                 {loading ? 'Processando...' : (isSignup ? 'INICIAR PROTOCOLO' : 'ENTRAR NO SISTEMA')}
               </button>
             </form>

             <div className="mt-6 text-center">
               <button 
                 onClick={() => setIsSignup(!isSignup)}
                 className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
               >
                 {isSignup ? "Já tem um ID? Entrar" : "Novo Recruta? Cadastre-se"}
               </button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default Login;