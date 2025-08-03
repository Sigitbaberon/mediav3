import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTasks } from '../../contexts/TaskContext';
import { useCommunity } from '../../contexts/CommunityContext';
import { Link } from 'react-router-dom';
import { SocialPlatformIcon } from '../icons/IconMap';
import { Task } from '../../contexts/types';
import { CoinIcon, CommunityIcon, CreateIcon, GiftIcon, TrophyIcon, CopyIcon } from '../icons/GenericIcons';
import { FacebookIcon, YouTubeIcon } from '../icons/SocialIcons';

const XPBar: React.FC = () => {
    const { user } = useAuth();
    if (!user) return null;

    const xpForNextLevel = user.level * 150;
    const progressPercentage = xpForNextLevel > 0 ? (user.xp / xpForNextLevel) * 100 : 0;

    return (
        <div className="glassmorphism p-5 rounded-xl space-y-3">
            <div className="flex justify-between items-center">
                <p className="font-bold text-white text-lg">Level {user.level}</p>
                <p className="text-sm text-gray-400">
                    <span className="font-bold text-white">{(xpForNextLevel - user.xp).toLocaleString('id-ID')}</span> XP ke level selanjutnya
                </p>
            </div>
            <div className="w-full bg-black/20 rounded-full h-4 relative overflow-hidden border border-white/10">
                <div 
                    className="bg-gradient-to-r from-brand-primary to-fuchsia-500 h-full rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${progressPercentage}%` }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white/90 tracking-wider shadow-inner">
                    {user.xp.toLocaleString('id-ID')} / {xpForNextLevel.toLocaleString('id-ID')} XP
                </span>
            </div>
        </div>
    );
};


const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; gradient: string }> = ({ title, value, icon, gradient }) => (
    <div className={`p-6 rounded-xl shadow-lg text-white ${gradient} flex flex-col justify-between space-y-4 h-full transform hover:-translate-y-1 transition-transform duration-300 card-glow-border`}>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-white/80">{title}</p>
          <div className="p-2 bg-white/20 rounded-lg">{icon}</div>
        </div>
        <p className="text-4xl font-extrabold">{value}</p>
    </div>
);

const TaskRow: React.FC<{ task: Task }> = ({ task }) => (
    <div className="flex items-center justify-between p-3 bg-dark-surface/50 rounded-lg hover:bg-dark-surface/80 transition-colors border border-white/5">
        <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2 bg-black/20 rounded-md"><SocialPlatformIcon platform={task.platform} className="w-6 h-6"/></div>
            <div className="min-w-0">
                <p className="font-semibold text-white truncate">Tugas {task.engagementType}</p>
                <a href={task.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-primary hover:underline truncate block">{task.url}</a>
            </div>
        </div>
        <div className="text-right flex-shrink-0 ml-4">
             <p className="font-bold text-white">{task.completed}/{task.quantity}</p>
             <p className="text-xs text-gray-400">Selesai</p>
        </div>
    </div>
);

interface MainTask {
    id: string;
    title: string;
    description: string;
    url: string;
    reward: number;
    icon: React.ReactNode;
    gradient: string;
}

const mainTasks: MainTask[] = [
    {
        id: 'dev_follow_facebook',
        title: 'Ikuti Developer',
        description: 'Dukung developer di Facebook.',
        url: 'https://www.facebook.com/share/16cUaXXLjy/',
        reward: 500,
        icon: <FacebookIcon className="w-7 h-7 text-white"/>,
        gradient: 'from-blue-500 to-blue-700',
    },
    {
        id: 'dev_subscribe_youtube',
        title: 'Subscribe Developer',
        description: 'Dapatkan update via YouTube.',
        url: 'https://youtube.com/@sigit_setiadi?si=AuOKVeoZc19x0-bJ',
        reward: 500,
        icon: <YouTubeIcon className="w-7 h-7 text-white"/>,
        gradient: 'from-red-500 to-red-700',
    }
];

const MainTaskCard: React.FC<{ task: MainTask }> = ({ task }) => {
    const { user, completeMainTask } = useAuth();
    
    const isClaimed = useMemo(() => user?.completedMainTasks?.includes(task.id) ?? false, [user?.completedMainTasks, task.id]);
    const [isConfirmed, setIsConfirmed] = useState(false);

    const handleClaim = () => {
        if (isConfirmed && !isClaimed) {
            completeMainTask(task.id, task.reward);
        }
    };
    
    if (isClaimed) {
        return (
            <div className={`bg-gradient-to-br ${task.gradient} p-5 rounded-xl shadow-lg flex items-center justify-between h-full opacity-60`}>
                <div className="flex items-center gap-4">
                    {task.icon}
                    <div>
                        <h3 className="text-lg font-bold text-white line-through">{task.title}</h3>
                        <p className="text-white/70 text-sm">{task.description}</p>
                    </div>
                </div>
                <div className="text-center p-2 bg-white/20 rounded-lg">
                    <p className="font-bold text-white text-sm">✅</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className={`bg-gradient-to-br ${task.gradient} p-5 rounded-xl shadow-lg flex flex-col h-full transition-all duration-300 transform hover:-translate-y-1`}>
            <div className="flex items-center gap-4">
                {task.icon}
                <div>
                    <h3 className="text-lg font-bold text-white">{task.title}</h3>
                    <p className="text-white/70 text-sm">{task.description}</p>
                </div>
            </div>
            <div className="flex-grow"></div>
             <div className="mt-4 space-y-3">
                 <a
                    href={task.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-center block px-4 py-2 font-semibold text-white bg-white/10 hover:bg-white/20 rounded-lg transition-all"
                >
                    Buka Tautan
                </a>
                <div className="flex items-center p-2 bg-black/20 rounded-lg gap-3">
                    <input
                        id={`confirm-${task.id}`}
                        type="checkbox"
                        checked={isConfirmed}
                        onChange={(e) => setIsConfirmed(e.target.checked)}
                        className="h-5 w-5 rounded bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"
                    />
                    <label htmlFor={`confirm-${task.id}`} className="text-sm text-gray-200 select-none cursor-pointer">
                        Saya sudah menyelesaikan.
                    </label>
                </div>
                <button
                    onClick={handleClaim}
                    disabled={!isConfirmed}
                    className="w-full px-5 py-2 font-bold text-white bg-white/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/30"
                >
                    Klaim Hadiah {task.reward} Koin
                </button>
            </div>
        </div>
    );
};

const CommunityGoalCard: React.FC = () => {
    const { user, showNotification } = useAuth();
    const { goal, isCompleted, isClaimed, claimReward, donateToGoal } = useCommunity();
    const [donationAmount, setDonationAmount] = useState(10);

    if (!goal) {
        return (
            <div className="glassmorphism p-6 rounded-xl text-center">
                <div className="animate-pulse">
                    <div className="h-8 bg-dark-surface rounded w-3/4 mx-auto mb-4"></div>
                    <div className="h-4 bg-dark-surface rounded w-1/2 mx-auto"></div>
                </div>
            </div>
        );
    }

    const progress = Math.min((goal.current / goal.target) * 100, 100);

    const handleDonation = () => {
        if (donationAmount > 0 && user && user.coins >= donationAmount) {
            donateToGoal(donationAmount);
            showNotification(`Terima kasih atas donasi ${donationAmount} koin Anda!`, 'success')
            setDonationAmount(10);
        } else {
            showNotification('Donasi gagal, periksa jumlah atau saldo koin Anda.', 'error')
        }
    };
    
    const timeRemaining = new Date(goal.deadline).getTime() - new Date().getTime();
    const daysRemaining = Math.max(0, Math.ceil(timeRemaining / (1000 * 60 * 60 * 24)));

    return (
        <div className="glassmorphism p-6 rounded-xl space-y-4">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3"><CommunityIcon className="w-7 h-7"/> {goal.title}</h2>
                    <p className="text-gray-400 text-sm">{goal.description}</p>
                </div>
                 <div className="text-right flex-shrink-0 bg-dark-surface/50 px-3 py-1 rounded-lg">
                     <p className="text-sm text-gray-400">Berakhir dalam</p>
                     <p className="font-bold text-lg">{daysRemaining} Hari</p>
                </div>
            </div>
            
            <div>
                <div className="flex justify-between text-sm font-medium text-gray-300 mb-1">
                    <span>{goal.current.toLocaleString('id-ID')} / {goal.target.toLocaleString('id-ID')}</span>
                    <span className="font-bold">{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-3 border border-white/10"><div className="bg-gradient-to-r from-brand-primary to-fuchsia-500 h-full rounded-full transition-all duration-500" style={{width: `${progress}%`}}></div></div>
            </div>

            <div className="pt-4 border-t border-white/10">
                {isCompleted ? (
                    isClaimed ? (
                        <div className="text-center p-3 rounded-lg bg-green-500/20 text-green-300 font-bold">🎉 Hadiah sudah diklaim!</div>
                    ) : (
                        <button onClick={claimReward} className="w-full h-full py-3 font-bold text-black bg-gradient-to-r from-accent-gold to-yellow-400 rounded-lg hover:opacity-90 transition-transform transform hover:scale-105 flex items-center justify-center gap-2">
                        <GiftIcon className="w-6 h-6"/> Klaim Hadiah {goal.reward.toLocaleString('id-ID')} Koin!
                        </button>
                    )
                ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <p className="flex-grow text-gray-400 text-sm">Bantu capai target lebih cepat!</p>
                        <div className="flex items-center w-full sm:w-auto">
                            <input type="number" value={donationAmount} onChange={e => setDonationAmount(Number(e.target.value))} min="1" max={user?.coins} className="w-full sm:w-24 bg-dark-surface rounded-l-md p-2 text-center font-bold border-y border-l border-white/10"/>
                            <button onClick={handleDonation} disabled={!user || user.coins < donationAmount || donationAmount <= 0} className="px-4 py-2 font-semibold text-white bg-brand-primary rounded-r-md hover:bg-brand-secondary disabled:opacity-50 border-y border-r border-brand-primary whitespace-nowrap">Donasi</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const ReferralCard: React.FC = () => {
    const { user, showNotification } = useAuth();
    const [isCopied, setIsCopied] = useState(false);
    
    if (!user || !user.referralCode) return null;

    const handleCopy = () => {
        navigator.clipboard.writeText(user.referralCode);
        showNotification('Kode referral disalin!', 'success');
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="glassmorphism p-6 rounded-xl space-y-4">
            <h2 className="text-2xl font-bold text-white">Undang Teman & Dapatkan Koin</h2>
            <p className="text-gray-400">Bagikan kode unik Anda! Anda mendapat <span className="font-bold text-white">500</span> koin, teman Anda mendapat <span className="font-bold text-white">250</span> koin.</p>
            <div className="flex flex-col sm:flex-row items-stretch gap-2 p-2 bg-dark-surface/50 rounded-lg border border-white/10">
                <div className="flex-grow flex items-center justify-center sm:justify-start px-4 py-2 font-mono text-lg tracking-widest text-accent-gold">
                    {user.referralCode}
                </div>
                <button 
                    onClick={handleCopy}
                    className="flex-shrink-0 flex items-center justify-center gap-2 px-6 py-2.5 font-semibold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-all transform hover:scale-105"
                >
                    <CopyIcon className="w-5 h-5"/>
                    {isCopied ? 'Tersalin!' : 'Salin Kode'}
                </button>
            </div>
        </div>
    );
};


const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const { userTasks } = useTasks();

    return (
        <div className="space-y-8 animate-fade-in-up">
            <XPBar />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Koin Anda" value={user?.coins.toLocaleString('id-ID') || 0} icon={<CoinIcon className="w-7 h-7"/>} gradient="bg-gradient-to-br from-yellow-500 to-amber-700" />
                <StatCard title="Tugas Aktif Anda" value={userTasks.length} icon={<CreateIcon className="w-7 h-7"/>} gradient="bg-gradient-to-br from-blue-500 to-indigo-700" />
                <StatCard title="Tugas Selesai" value={`${user?.tasksCompleted || 0}`} icon={<TrophyIcon className="w-7 h-7"/>} gradient="bg-gradient-to-br from-green-500 to-emerald-700" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-2 space-y-6">
                    <ReferralCard />
                    <CommunityGoalCard />
                 </div>
                 <div className="lg:col-span-1 glassmorphism p-6 rounded-xl space-y-4 flex flex-col">
                     <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-white">Tugas Aktif Anda</h2>
                        <Link to="/create-task" className="p-2 text-sm font-medium text-white bg-white/10 rounded-full hover:bg-white/20 transition-opacity">
                            <CreateIcon className="w-5 h-5" />
                        </Link>
                    </div>
                     {userTasks.length > 0 ? (
                         <div className="space-y-2 flex-grow overflow-y-auto pr-2">
                            {userTasks.map(task => <TaskRow key={task.id} task={task} />)}
                         </div>
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center text-center py-12 border-2 border-dashed border-dark-surface rounded-lg">
                            <p className="text-gray-400">Anda tidak memiliki tugas aktif. 😴</p>
                            <Link to="/create-task" className="mt-4 inline-block px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity">
                                Buat Tugas
                            </Link>
                        </div>
                    )}
                 </div>
            </div>

            {mainTasks.length > 0 && (
                 <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3"><TrophyIcon className="w-7 h-7 text-accent-gold"/> Misi Utama</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {mainTasks.map(task => <MainTaskCard key={task.id} task={task} />)}
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;