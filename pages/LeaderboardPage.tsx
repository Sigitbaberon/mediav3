

import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCommunity } from '../contexts/CommunityContext';
import { User } from '../contexts/types';
import { LeaderboardIcon, UserBadge } from '../components/icons/GenericIcons';
import { Avatar } from '../components/icons/AvatarIcons';


type LeaderboardTab = 'level' | 'tasks' | 'donors';

const TabButton: React.FC<{ name: LeaderboardTab; label: string; activeTab: LeaderboardTab; onClick: (name: LeaderboardTab) => void; }> = ({ name, label, activeTab, onClick }) => (
    <button
        onClick={() => onClick(name)}
        className={`px-4 sm:px-6 py-3 font-bold text-sm sm:text-base transition-all duration-300 rounded-t-lg ${
            activeTab === name
                ? 'bg-dark-card text-brand-primary border-b-2 border-brand-primary'
                : 'bg-dark-surface text-gray-400 hover:text-white'
        }`}
    >
        {label}
    </button>
);

const RankItem: React.FC<{ rank: number; user: any; value: string; isCurrentUser: boolean }> = ({ rank, user, value, isCurrentUser }) => {
    const rankColor = rank === 1 ? 'border-accent-gold' : rank === 2 ? 'border-gray-400' : rank === 3 ? 'border-yellow-700' : 'border-dark-surface';

    return (
        <div className={`flex items-center p-4 rounded-xl border-2 transition-all duration-300 ${isCurrentUser ? 'bg-brand-primary/20 border-brand-primary shadow-lg' : `bg-dark-surface/50 ${rankColor}`}`}>
            <div className="flex-shrink-0 w-16 flex items-center gap-4">
                <span className={`w-8 text-center text-2xl font-extrabold ${rank === 1 ? 'text-accent-gold' : 'text-gray-400'}`}>
                    {rank}
                </span>
                <Avatar avatarId={user.avatarId} className="w-12 h-12 rounded-full" />
            </div>
            <div className="flex-grow mx-4 min-w-0">
                 <Link to={`/profile/${user.username}`} className="font-bold text-white truncate text-lg hover:text-brand-primary hover:underline flex items-center gap-2">
                    {user.username}
                    <UserBadge badge={user.equippedBadge} />
                </Link>
            </div>
            <div className="text-right flex-shrink-0">
                <p className="font-extrabold text-white text-xl">{value}</p>
            </div>
        </div>
    )
};


const LeaderboardPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<LeaderboardTab>('level');
    const { user: currentUser, getAllUsers } = useAuth();
    const { goal } = useCommunity();

    const [allUsers, setAllUsers] = useState<User[]>([]);

    useEffect(() => {
        const fetchUsers = async () => {
            const users = await getAllUsers();
            setAllUsers(users.filter(u => u.role !== 'developer'));
        };
        fetchUsers();
    }, [getAllUsers]);

    const levelLeaderboard = useMemo(() => {
        return [...allUsers].sort((a, b) => {
            if (b.level !== a.level) return b.level - a.level;
            return b.xp - a.xp;
        }).slice(0, 50);
    }, [allUsers]);

    const taskLeaderboard = useMemo(() => {
        return [...allUsers].sort((a, b) => (b.tasksCompleted || 0) - (a.tasksCompleted || 0)).slice(0, 50);
    }, [allUsers]);

    const donorLeaderboard = useMemo(() => {
        if (!goal || !goal.donations) return [];
        
        const donorUserMap = allUsers.reduce((acc: Record<string, User>, u: User) => {
            acc[u.id] = u;
            return acc;
        }, {} as Record<string, User>);

        return [...goal.donations].map(donation => ({
            ...donation,
            username: donation.username,
            avatarId: donorUserMap[donation.userId]?.avatarId || 'avatar_1',
            equippedBadge: donorUserMap[donation.userId]?.equippedBadge || null,
        })).sort((a, b) => b.amount - a.amount).slice(0, 50);
    }, [goal, allUsers]);

    const renderLeaderboard = () => {
        let data: any[] = [];
        let valueKey: string = '';
        let valueSuffix = '';

        switch (activeTab) {
            case 'level':
                data = levelLeaderboard;
                valueKey = 'level';
                valueSuffix = ' LVL';
                break;
            case 'tasks':
                data = taskLeaderboard;
                valueKey = 'tasksCompleted';
                valueSuffix = ' Tugas';
                break;
            case 'donors':
                data = donorLeaderboard;
                valueKey = 'amount';
                valueSuffix = ' Koin';
                break;
        }

        return (
            <div className="space-y-3">
                {data.length > 0 ? data.map((item, index) => (
                    <RankItem
                        key={item.id || item.userId}
                        rank={index + 1}
                        user={item}
                        value={`${(item[valueKey] || 0).toLocaleString('id-ID')}${valueSuffix}`}
                        isCurrentUser={currentUser?.id === (item.id || item.userId)}
                    />
                )) : (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-bold text-lg">Data belum tersedia.</p>
                        <p>Jadilah yang pertama untuk mendominasi papan peringkat ini!</p>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <LeaderboardIcon className="w-10 h-10 text-brand-primary" />
                <div>
                    <h1 className="text-3xl font-extrabold text-white">Papan Peringkat</h1>
                    <p className="text-gray-400 mt-1">Lihat siapa yang teratas dan bersainglah untuk mendapatkan kemuliaan!</p>
                </div>
            </div>

            <div className="border-b-2 border-dark-surface flex items-center space-x-2">
                <TabButton name="level" label="Level Tertinggi" activeTab={activeTab} onClick={setActiveTab} />
                <TabButton name="tasks" label="Raja Tugas" activeTab={activeTab} onClick={setActiveTab} />
                <TabButton name="donors" label="Donatur Teratas" activeTab={activeTab} onClick={setActiveTab} />
            </div>

            <div className="bg-dark-card p-4 sm:p-6 rounded-xl shadow-lg border border-dark-surface animate-fade-in">
                {renderLeaderboard()}
            </div>
        </div>
    );
};

export default LeaderboardPage;