import React, { useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { CoinIcon } from '../icons/GenericIcons';

const ToastNotification: React.FC = () => {
    const { notification, clearNotification } = useAuth();

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                clearNotification();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [notification, clearNotification]);

    if (!notification) return null;

    const isLevelUp = notification.type === 'levelUp';
    const bgColor = isLevelUp 
        ? 'bg-gradient-to-br from-yellow-800/40 to-dark-card' 
        : notification.type === 'success' 
        ? 'bg-gradient-to-br from-green-800/40 to-dark-card'
        : notification.type === 'error'
        ? 'bg-gradient-to-br from-red-800/40 to-dark-card'
        : 'bg-gradient-to-br from-blue-800/40 to-dark-card';
    const borderColor = isLevelUp 
        ? 'border-accent-gold/50' 
        : notification.type === 'success' 
        ? 'border-accent-success/50'
        : notification.type === 'error'
        ? 'border-accent-danger/50'
        : 'border-blue-500/50';
    const icon = isLevelUp ? '🎉' : notification.type === 'success' ? '✅' : notification.type === 'error' ? '❌' : 'ℹ️';


    return (
        <div className="fixed top-5 right-5 z-[100] w-full max-w-sm animate-fade-in-up" onClick={clearNotification} style={{ cursor: 'pointer' }}>
            <div className={`glassmorphism p-4 rounded-xl shadow-2xl border ${borderColor} ${bgColor}`}>
                 <div className="flex items-start gap-4">
                     <div className="text-3xl">{icon}</div>
                     <div className="flex-1">
                        <p className={`font-extrabold text-lg text-white`}>{notification.message}</p>
                        {notification.bonus && (
                             <p className="text-sm text-green-300 font-semibold flex items-center gap-1.5 mt-1">
                                 Bonus: +{notification.bonus.toLocaleString('id-ID')}
                                 <CoinIcon className="w-4 h-4 text-accent-gold" />
                             </p>
                        )}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); clearNotification(); }} className="text-gray-500 hover:text-white text-2xl leading-none">&times;</button>
                 </div>
            </div>
        </div>
    );
};


const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen bg-transparent text-gray-200">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-transparent p-4 md:p-8 pb-24 md:pb-8">
            <div className="animate-fade-in">
                {children}
            </div>
        </main>
      </div>
      <ToastNotification />
    </div>
  );
};

export default Layout;