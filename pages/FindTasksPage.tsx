import React, { useState, useMemo } from 'react';
import { useTasks } from '../contexts/TaskContext';
import { Task } from '../contexts/types';
import { SocialPlatformIcon, EngagementTypeIcon } from '../components/icons/IconMap';
import { CoinIcon, UserBadge } from '../components/icons/GenericIcons';
import { Avatar } from '../components/icons/AvatarIcons';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const TaskItem: React.FC<{ task: Task, onComplete: (taskId: string, url: string) => void, isDisabled: boolean }> = ({ task, onComplete, isDisabled }) => {
    const isBoosted = task.boostedUntil && new Date(task.boostedUntil) > new Date();
    return (
        <div className={`glassmorphism rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all duration-300 relative ${isDisabled ? 'opacity-40' : 'hover:bg-dark-card/50'} ${isBoosted ? 'border-brand-primary/80 border-2 shadow-lg shadow-brand-primary/20' : 'border-white/10 border'}`}>
            {isBoosted && <div className="absolute -top-2 -left-2 text-2xl animate-pulse">🚀</div>}
            <div className="flex items-center gap-4 w-full md:w-auto min-w-0">
                <div className="p-3 bg-dark-surface rounded-lg">
                    <SocialPlatformIcon platform={task.platform} className="w-8 h-8" />
                </div>
                <div className="min-w-0">
                     <h3 className="text-lg font-bold text-white truncate flex items-center gap-2">
                        <EngagementTypeIcon type={task.engagementType} className="w-5 h-5 text-gray-300" />
                        {task.engagementType}
                    </h3>
                    <div className="text-sm text-gray-400 truncate flex items-center gap-2">
                        oleh
                        <Link to={`/profile/${task.creatorUsername}`} className="font-semibold text-gray-300 hover:text-brand-primary hover:underline flex items-center gap-1.5">
                            <Avatar avatarId={task.creatorAvatarId} className="w-5 h-5 rounded-full" />
                            {task.creatorUsername}
                             <UserBadge badge={task.creatorBadge} />
                        </Link>
                    </div>
                </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                 <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-dark-surface whitespace-nowrap border border-white/10">
                    <CoinIcon className="w-5 h-5 text-accent-gold" />
                    <span className="font-bold text-white">{task.reward}</span>
                </div>
                <button 
                    onClick={() => onComplete(task.id, task.url)}
                    disabled={isDisabled}
                    className="w-full sm:w-auto px-6 py-2.5 font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:shadow-lg hover:shadow-brand-primary/40 transition-all duration-300 transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Mulai
                </button>
            </div>
        </div>
    );
};


const FindTasksPage: React.FC = () => {
    const { tasks, completeTask } = useTasks();
    const { showNotification } = useAuth();
    const [disabledTasks, setDisabledTasks] = useState<string[]>([]);
    const [sort, setSort] = useState<'boost' | 'reward' | 'newest'>('boost');

    const sortedTasks = useMemo(() => {
        const now = new Date();
        return [...tasks].sort((a, b) => {
            const aIsBoosted = a.boostedUntil && new Date(a.boostedUntil) > now;
            const bIsBoosted = b.boostedUntil && new Date(b.boostedUntil) > now;
            
            if (sort === 'boost') {
                if (aIsBoosted && !bIsBoosted) return -1;
                if (!aIsBoosted && bIsBoosted) return 1;
                 // if both boosted or not boosted, sort by reward
                if (b.reward !== a.reward) return b.reward - a.reward;
                return b.id.localeCompare(a.id);
            }

            if (sort === 'reward') {
                if (b.reward !== a.reward) return b.reward - a.reward;
                 // if reward is same, boosted comes first
                if (aIsBoosted && !bIsBoosted) return -1;
                if (!aIsBoosted && bIsBoosted) return 1;
                return b.id.localeCompare(a.id);
            }
            
            // newest is default, id is timestamp based
            return b.id.localeCompare(a.id);
        });
    }, [tasks, sort]);


    const handleCompleteTask = async (taskId: string, url: string) => {
        setDisabledTasks(prev => [...prev, taskId]);
        window.open(url, '_blank', 'noopener,noreferrer');
        
        // Instant feedback
        const result = await completeTask(taskId);
        if (result.success) {
            let successMessage = 'Tugas selesai! Koin telah ditambahkan.';
            if (result.bonus > 0) {
                showNotification(successMessage, 'success', result.bonus);
            } else {
                 showNotification(successMessage, 'success');
            }
        } else {
            showNotification('Tidak dapat menyelesaikan tugas.', 'error');
            // Re-enable the button if completion failed
            setDisabledTasks(prev => prev.filter(id => id !== taskId));
        }
    };

    const SortButton: React.FC<{ sortType: typeof sort, label: string }> = ({ sortType, label }) => (
        <button onClick={() => setSort(sortType)} className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${sort === sortType ? 'bg-brand-primary text-white' : 'bg-dark-surface text-gray-300 hover:bg-dark-surface/70'}`}>
            {label}
        </button>
    )

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-white">Cari Tugas</h1>
                    <p className="text-gray-400 mt-1">Selesaikan tugas dari pengguna lain untuk mendapatkan koin.</p>
                </div>
                 <div className="flex items-center gap-2 p-1 bg-dark-card rounded-full border border-white/10">
                    <SortButton sortType="boost" label="🔥 Populer" />
                    <SortButton sortType="reward" label="💰 Hadiah Tinggi" />
                    <SortButton sortType="newest" label="🆕 Terbaru" />
                </div>
            </div>
            
            {sortedTasks.length > 0 ? (
                 <div className="space-y-4">
                    {sortedTasks.map(task => (
                        <TaskItem key={task.id} task={task} onComplete={handleCompleteTask} isDisabled={disabledTasks.includes(task.id)} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 glassmorphism rounded-xl">
                    <p className="text-3xl font-bold">🚀</p>
                    <p className="text-2xl font-bold text-gray-300 mt-4">Semua tugas selesai!</p>
                    <p className="text-gray-500 mt-2">Cek kembali nanti untuk kesempatan lain mendapatkan koin.</p>
                </div>
            )}
        </div>
    );
};

export default FindTasksPage;
