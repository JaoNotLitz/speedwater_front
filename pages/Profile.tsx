import React, { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/api';
import toast from 'react-hot-toast';
import { Camera, LogOut, Droplet } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, logout, refreshUserStats } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && user) {
      const file = e.target.files[0];
      setUploading(true);
      const toastId = toast.loading('Enviando foto de perfil...');
      
      try {
        // 1. Upload to Cloudinary
        const secureUrl = await dataService.uploadImage(file);
        
        // 2. Update Backend
        await dataService.updateProfilePicture(user.user_name, secureUrl);
        
        // 3. Refresh Local Data
        await refreshUserStats();
        
        toast.success('Foto de perfil atualizada!', { id: toastId });
      } catch (error) {
        console.error(error);
        toast.error('Falha no envio', { id: toastId });
      } finally {
        setUploading(false);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="flex flex-col items-center pt-8 h-full">
      {/* Avatar Section */}
      <div className="relative mb-6 group">
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-800 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
          <img 
            src={user.profile_picture_url || `https://ui-avatars.com/api/?name=${user.user_name}&background=0f172a&color=3b82f6`} 
            alt="Perfil" 
            className="w-full h-full object-cover"
          />
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-full shadow-lg border-2 border-slate-950 transition-transform active:scale-95"
        >
          <Camera size={20} />
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*"
        />
      </div>

      <h2 className="text-2xl font-bold text-white mb-1">{user.user_name}</h2>
      <p className="text-slate-400 text-sm mb-8">Hidratador Cibernético</p>

      {/* Stats Grid */}
      <div className="w-full grid grid-cols-2 gap-4 mb-8">
        <div className="glass p-4 rounded-2xl flex flex-col items-center justify-center border border-white/5">
          <div className="mb-2 p-2 bg-blue-500/10 rounded-lg text-blue-400">
             <Droplet size={20} />
          </div>
          <span className="text-2xl font-black text-white">{user.total_water / 1000}L</span>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total</span>
        </div>
        <div className="glass p-4 rounded-2xl flex flex-col items-center justify-center border border-white/5">
           <div className="mb-2 p-2 bg-yellow-500/10 rounded-lg text-yellow-400">
             <Droplet size={20} />
          </div>
          <span className="text-2xl font-black text-white">{user.week_water / 1000}L</span>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Semana</span>
        </div>
      </div>

      <div className="w-full mt-auto mb-8">
        <button 
          onClick={logout}
          className="w-full glass hover:bg-red-500/10 hover:border-red-500/30 text-red-400 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
        >
          <LogOut size={18} />
          Sair
        </button>
      </div>
    </div>
  );
};

export default Profile;