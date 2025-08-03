import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useTasks } from './contexts/TaskContext';
import { useCommunity } from './contexts/CommunityContext';
import { User, Task, CommunityGoal, SystemConfig } from './contexts/types';
import { getConfig, saveConfig } from './pages/services/configService';
import { 
    AdminIcon, CoinIcon, UsersIcon, CreateIcon, 
    TrashIcon, ResetIcon, SettingsIcon, SaveIcon,
    WrenchScrewdriverIcon, ExclamationTriangleIcon, ChartBarIcon,
    ChevronUpIcon, ChevronDownIcon, UserBadge, EditIcon, CommunityIcon
} from './components/icons/GenericIcons';
import { SocialPlatformIcon, EngagementTypeIcon } from './components/icons/IconMap';
import { Avatar } from './components/icons/AvatarIcons';

// --- Reusable Hook for Sorting ---
const useSortableData = <T,>(items: T[], config: { key: keyof T; direction: 'ascending' | 'descending' } | null = null) => {
    const [sortConfig, setSortConfig] = useState(config);

    const sortedItems = useMemo(() => {
        let sortableItems = [...items];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [items, sortConfig]);

    const requestSort = (key: keyof T) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    return { items: sortedItems, requestSort, sortConfig };
};


// --- Reusable Components ---
const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="p-5 rounded-xl shadow-lg text-white bg-dark-card border border-dark-surface flex items-center space-x-4">
        <div className="p-3 bg-brand-primary/20 rounded-lg text-brand-primary">{icon}</div>
        <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <p className="text-2xl lg:text-3xl font-extrabold">{value}</p>
        </div>
    </div>
);

const TabButton: React.FC<{ name: string; label: string; activeTab: string; onClick: (name: string) => void; icon: React.ReactNode }> = ({ name, label, activeTab, onClick, icon }) => (
    <button
        onClick={() => onClick(name)}
        className={`flex items-center flex-shrink-0 gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-all duration-200 ${
            activeTab === name
                ? 'border-brand-primary text-white'
                : 'border-transparent text-gray-400 hover:border-brand-secondary/50 hover:text-gray-200'
        }`}
    >
        {icon}
        {label}
    </button>
);

const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText: string;
}> = ({ isOpen, onClose, onConfirm, title, message, confirmText }) => {
  const [inputText, setInputText] = useState('');
  if (!isOpen) return null;

  const canConfirm = inputText === confirmText;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]" onClick={onClose}>
      <div className="bg-dark-card p-8 rounded-2xl shadow-2xl border border-red-500/50 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-full bg-red-500/20 text-red-400">
                <ExclamationTriangleIcon className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-red-400">{title}</h2>
        </div>
        <p className="text-gray-300 mb-6">{message} Untuk melanjutkan, ketik <strong className="text-white font-mono bg-dark-surface px-2 py-1 rounded">{confirmText}</strong> di bawah ini.</p>
        <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            className="w-full bg-dark-bg border-dark-surface rounded-md p-3 text-center font-mono tracking-widest focus:ring-red-500 focus:border-red-500"
        />
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button onClick={onClose} className="w-full py-3 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-all duration-300">Batal</button>
          <button
            onClick={() => {
                if (canConfirm) {
                    onConfirm();
                    setInputText(''); // Reset for next use
                }
            }}
            disabled={!canConfirm}
            className="w-full py-3 font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300"
          >
            Konfirmasi
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---
const DeveloperDashboardPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('stats');
    const { getAllUsers } = useAuth();
    const { getAllTasks } = useTasks();
    const { goal } = useCommunity();
    const [isLoading, setIsLoading] = useState(true);

    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [communityGoal, setCommunityGoal] = useState<CommunityGoal | null>(null);

    const refreshAllData = useCallback(async () => {
        setIsLoading(true);
        const [users, tasks] = await Promise.all([getAllUsers(), getAllTasks()]);
        setAllUsers(users);
        setAllTasks(tasks);
        setCommunityGoal(goal); // Goal is from context, already loaded
        setIsLoading(false);
    }, [getAllUsers, getAllTasks, goal]);

    useEffect(() => {
        refreshAllData();
    }, [activeTab]); // Refresh data when tab changes
    
    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <AdminIcon className="w-10 h-10 text-brand-primary" />
                <div>
                    <h1 className="text-3xl font-extrabold text-white">Dasbor Developer</h1>
                    <p className="text-gray-400">Pusat kontrol dan analisis ekosistem aplikasi.</p>
                </div>
            </div>

            <div className="bg-dark-card border border-dark-surface rounded-xl shadow-lg">
                <div className="border-b border-dark-surface overflow-x-auto">
                    <div className="flex">
                      <TabButton name="stats" label="Statistik" activeTab={activeTab} onClick={setActiveTab} icon={<ChartBarIcon className="w-5 h-5"/>} />
                      <TabButton name="users" label="Pengguna" activeTab={activeTab} onClick={setActiveTab} icon={<UsersIcon className="w-5 h-5"/>} />
                      <TabButton name="tasks" label="Tugas" activeTab={activeTab} onClick={setActiveTab} icon={<CreateIcon className="w-5 h-5"/>} />
                      <TabButton name="system" label="Sistem" activeTab={activeTab} onClick={setActiveTab} icon={<WrenchScrewdriverIcon className="w-5 h-5"/>} />
                    </div>
                </div>
                
                <div className="p-4 md:p-6 animate-fade-in">
                    {isLoading ? <div className="text-center py-10">Memuat data...</div> : (
                        <>
                            {activeTab === 'stats' && <StatsPanel allUsers={allUsers} allTasks={allTasks} />}
                            {activeTab === 'users' && <UserManagementPanel allUsers={allUsers} onDataChange={refreshAllData} />}
                            {activeTab === 'tasks' && <TaskManagementPanel allTasks={allTasks} onDataChange={refreshAllData} />}
                            {activeTab === 'system' && <SystemManagementPanel communityGoal={communityGoal} onDataChange={refreshAllData} />}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Stats Panel ---
const StatsPanel: React.FC<{allUsers: User[], allTasks: Task[]}> = ({ allUsers, allTasks }) => {
    const totalCoinsInSystem = useMemo(() => allUsers.reduce((sum, user) => sum + user.coins, 0), [allUsers]);

    const platformDistribution = useMemo(() => {
        const counts = allTasks.reduce((acc: Record<string, number>, task) => {
            acc[task.platform] = (acc[task.platform] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).sort((a,b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
    }, [allTasks]);

    const engagementDistribution = useMemo(() => {
        const counts = allTasks.reduce((acc: Record<string, number>, task) => {
            acc[task.engagementType] = (acc[task.engagementType] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).sort((a,b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
    }, [allTasks]);

    const BarChart: React.FC<{ data: { label: string; value: number }[]; title: string; }> = ({ data, title }) => {
        const maxValue = Math.max(...data.map(d => d.value), 1);
        return (
            <div className="p-4 bg-dark-surface/50 rounded-lg border border-dark-surface h-full">
                <h3 className="font-bold text-white mb-4">{title}</h3>
                <div className="space-y-2">
                    {data.length > 0 ? data.map(item => (
                        <div key={item.label} className="flex items-center gap-2 text-sm">
                            <div className="w-24 truncate text-gray-400">{item.label}</div>
                            <div className="flex-1 bg-dark-surface rounded-full h-6 relative">
                                <div
                                    className="bg-gradient-to-r from-brand-primary to-brand-secondary h-6 rounded-full transition-all duration-300"
                                    style={{ width: `${(item.value / maxValue) * 100}%` }}
                                ></div>
                                <span className="absolute inset-0 right-2 flex items-center justify-end font-bold text-white text-xs">{item.value.toLocaleString('id-ID')}</span>
                            </div>
                        </div>
                    )) : <p className="text-gray-500 text-center py-4">Tidak ada data.</p>}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Pengguna Aktif" value={allUsers.length.toLocaleString('id-ID')} icon={<UsersIcon className="w-8 h-8"/>} />
                <StatCard title="Total Tugas di Sistem" value={allTasks.length.toLocaleString('id-ID')} icon={<CreateIcon className="w-8 h-8"/>} />
                <StatCard title="Total Koin Beredar" value={totalCoinsInSystem.toLocaleString('id-ID')} icon={<CoinIcon className="w-8 h-8"/>} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <BarChart data={platformDistribution} title="Distribusi Tugas per Platform" />
                <BarChart data={engagementDistribution} title="Distribusi Tugas per Engagement" />
            </div>
        </div>
    );
};


// --- User Management Panel ---
const UserManagementPanel: React.FC<{allUsers: User[], onDataChange: () => void}> = ({allUsers, onDataChange}) => {
    const { deleteUserForAdmin, deleteAllUsersForAdmin, updateUserForAdmin, showNotification } = useAuth();
    
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUsernames, setSelectedUsernames] = useState<string[]>([]);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<{ action: () => void, props: any } | null>(null);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    
    const filteredUsers = useMemo(() => 
        allUsers.filter((u) => u.username.toLowerCase().includes(searchTerm.toLowerCase())),
    [allUsers, searchTerm]);
    
    const { items: sortedUsers, requestSort, sortConfig } = useSortableData(filteredUsers, { key: 'coins', direction: 'descending' });

    const getSortIcon = (key: keyof User) => {
        if (!sortConfig || sortConfig.key !== key) return <ChevronDownIcon className="w-4 h-4 opacity-0 group-hover:opacity-50" />;
        if (sortConfig.direction === 'ascending') return <ChevronUpIcon className="w-4 h-4 text-brand-primary" />;
        return <ChevronDownIcon className="w-4 h-4 text-brand-primary" />;
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedUsernames(e.target.checked ? sortedUsers.filter(u => u.role !== 'developer').map(u => u.username) : []);
    };

    const handleSelectOne = (username: string) => {
        setSelectedUsernames(prev =>
            prev.includes(username) ? prev.filter(id => id !== username) : [...prev, username]
        );
    };
    
    const openDeleteConfirmation = (usernamesToDelete: string[]) => {
        const isSingle = usernamesToDelete.length === 1;
        const action = async () => {
             if (isSingle) {
                await deleteUserForAdmin(usernamesToDelete[0]);
            } else {
                await deleteAllUsersForAdmin(usernamesToDelete);
            }
            showNotification(`${usernamesToDelete.length} pengguna berhasil dihapus.`, 'success');
            setSelectedUsernames([]);
            onDataChange();
        };
        setConfirmAction({
            action,
            props: {
                title: isSingle ? "Hapus Pengguna" : "Hapus Pengguna Terpilih",
                message: isSingle ? `Anda akan menghapus pengguna ${usernamesToDelete[0]}.` : `Anda akan menghapus ${usernamesToDelete.length} pengguna.`,
                confirmText: isSingle ? usernamesToDelete[0] : "HAPUS PENGGUNA"
            }
        });
        setConfirmModalOpen(true);
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setEditModalOpen(true);
    };
    
    const handleUpdateUser = async (originalUsername: string, updatedUserData: User) => {
        const result = await updateUserForAdmin(originalUsername, updatedUserData);
        if(!result) {
            showNotification('Data pengguna berhasil diperbarui.', 'success');
            onDataChange();
            return null;
        }
        return result;
    };

    const SortableHeader: React.FC<{ sortKey: keyof User, children: React.ReactNode}> = ({ sortKey, children }) => (
        <th className="p-3">
            <button onClick={() => requestSort(sortKey)} className="flex items-center gap-1 group">
                {children} {getSortIcon(sortKey)}
            </button>
        </th>
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
                <input 
                    type="text"
                    placeholder="Cari pengguna..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary"
                />
                <button 
                    onClick={() => openDeleteConfirmation(selectedUsernames)} 
                    disabled={selectedUsernames.length === 0}
                    className="px-4 py-2 bg-red-600 text-white rounded-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 flex-shrink-0 transition-all duration-300"
                >
                    <TrashIcon className="w-5 h-5"/> Hapus ({selectedUsernames.length})
                </button>
            </div>
             <div className="overflow-x-auto rounded-lg border border-dark-surface">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-dark-surface sticky top-0">
                        <tr>
                            <th className="p-3 w-4"><input type="checkbox" onChange={handleSelectAll} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></th>
                            <SortableHeader sortKey="username">Pengguna</SortableHeader>
                            <SortableHeader sortKey="coins">Koin</SortableHeader>
                            <SortableHeader sortKey="level">Level</SortableHeader>
                            <SortableHeader sortKey="tasksCompleted">Tugas Selesai</SortableHeader>
                            <SortableHeader sortKey="role">Peran</SortableHeader>
                            <th className="p-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-surface">
                        {sortedUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-dark-surface/50 transition-all duration-200">
                                <td className="p-3">
                                    {user.role !== 'developer' && <input type="checkbox" checked={selectedUsernames.includes(user.username)} onChange={() => handleSelectOne(user.username)} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/>}
                                </td>
                                <td className="p-3 font-medium whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                        <Avatar avatarId={user.avatarId} className="w-8 h-8 rounded-full" />
                                        <span>{user.username}</span>
                                        <UserBadge badge={user.equippedBadge} />
                                    </div>
                                </td>
                                <td className="p-3 text-gray-300 whitespace-nowrap">{user.coins.toLocaleString('id-ID')}</td>
                                <td className="p-3 text-gray-300">{user.level}</td>
                                <td className="p-3 text-gray-300">{user.tasksCompleted}</td>
                                <td className="p-3 text-gray-300 capitalize">{user.role}</td>
                                <td className="p-3 text-right whitespace-nowrap space-x-4">
                                    <button onClick={() => handleEdit(user)} className="font-medium text-brand-primary hover:text-brand-secondary p-1"><EditIcon className="w-5 h-5"/></button>
                                    {user.role !== 'developer' && <button onClick={() => openDeleteConfirmation([user.username])} className="font-medium text-red-500 hover:text-red-400 p-1"><TrashIcon className="w-5 h-5"/></button>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {editingUser && <EditUserModal user={editingUser} isOpen={isEditModalOpen} onClose={() => {setEditModalOpen(false); setEditingUser(null);}} updateUser={handleUpdateUser} />}
            {confirmAction && <ConfirmationModal isOpen={isConfirmModalOpen} onClose={() => setConfirmModalOpen(false)} onConfirm={() => { confirmAction.action(); setConfirmModalOpen(false); }} {...confirmAction.props} />}
        </div>
    );
};

// --- Task Management Panel ---
const TaskManagementPanel: React.FC<{allTasks: Task[], onDataChange: () => void}> = ({allTasks, onDataChange}) => {
    const { deleteAllTasksForAdmin, deleteTaskForAdmin } = useTasks();
    const { showNotification } = useAuth();
    
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
    
    const filteredTasks = useMemo(() =>
        allTasks.filter((t) => 
            t.creatorUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.url.toLowerCase().includes(searchTerm.toLowerCase())
        ),
    [allTasks, searchTerm]);
    
    const { items: sortedTasks, requestSort, sortConfig } = useSortableData(filteredTasks, { key: 'totalCost', direction: 'descending' });

    const getSortIcon = (key: keyof Task) => {
        if (!sortConfig || sortConfig.key !== key) return <ChevronDownIcon className="w-4 h-4 opacity-0 group-hover:opacity-50" />;
        if (sortConfig.direction === 'ascending') return <ChevronUpIcon className="w-4 h-4 text-brand-primary" />;
        return <ChevronDownIcon className="w-4 h-4 text-brand-primary" />;
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedTaskIds(e.target.checked ? sortedTasks.map(t => t.id) : []);
    };
    
    const handleSelectOne = (taskId: string) => {
        setSelectedTaskIds(prev => prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]);
    };

    const handleDelete = async (taskIdsToDelete: string[]) => {
        if (window.confirm(`Anda yakin ingin menghapus ${taskIdsToDelete.length} tugas terpilih?`)) {
            if (taskIdsToDelete.length === 1) {
                await deleteTaskForAdmin(taskIdsToDelete[0]);
            } else {
                await deleteAllTasksForAdmin(taskIdsToDelete);
            }
            showNotification(`${taskIdsToDelete.length} tugas berhasil dihapus.`, 'success');
            setSelectedTaskIds([]);
            onDataChange();
        }
    };

    const SortableHeader: React.FC<{ sortKey: keyof Task, children: React.ReactNode}> = ({ sortKey, children }) => (
        <th className="p-3">
            <button onClick={() => requestSort(sortKey)} className="flex items-center gap-1 group">
                {children} {getSortIcon(sortKey)}
            </button>
        </th>
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
                <input 
                    type="text"
                    placeholder="Cari berdasarkan kreator atau URL..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary"
                />
                <button 
                    onClick={() => handleDelete(selectedTaskIds)} 
                    disabled={selectedTaskIds.length === 0}
                    className="px-4 py-2 bg-red-600 text-white rounded-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 flex-shrink-0 transition-all duration-300"
                >
                    <TrashIcon className="w-5 h-5"/> Hapus ({selectedTaskIds.length})
                </button>
            </div>
             <div className="overflow-x-auto rounded-lg border border-dark-surface">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-dark-surface sticky top-0">
                        <tr>
                            <th className="p-3 w-4"><input type="checkbox" onChange={handleSelectAll} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></th>
                            <SortableHeader sortKey="platform">Info Tugas</SortableHeader>
                            <SortableHeader sortKey="creatorUsername">Kreator</SortableHeader>
                            <th className="p-3">URL</th>
                            <SortableHeader sortKey="completed">Progres</SortableHeader>
                            <th className="p-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-surface">
                        {sortedTasks.map((task) => (
                             <tr key={task.id} className="hover:bg-dark-surface/50 transition-all duration-200">
                                <td className="p-3"><input type="checkbox" checked={selectedTaskIds.includes(task.id)} onChange={() => handleSelectOne(task.id)} className="bg-dark-bg border-gray-500 text-brand-primary focus:ring-brand-secondary"/></td>
                                <td className="p-3 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                        <SocialPlatformIcon platform={task.platform} />
                                        <EngagementTypeIcon type={task.engagementType} />
                                        <span>{task.engagementType}</span>
                                    </div>
                                </td>
                                <td className="p-3 font-medium truncate max-w-xs whitespace-nowrap">{task.creatorUsername}</td>
                                <td className="p-3 text-gray-300 truncate max-w-xs"><a href={task.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{task.url}</a></td>
                                <td className="p-3 text-gray-300 whitespace-nowrap">{task.completed} / {task.quantity}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => handleDelete([task.id])} className="font-medium text-red-500 hover:text-red-400 p-1"><TrashIcon className="w-5 h-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// --- System Management Panel ---
const SystemManagementPanel: React.FC<{communityGoal: CommunityGoal | null, onDataChange: () => void}> = ({communityGoal, onDataChange}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-8">
                <AppConfigCard onDataChange={onDataChange} />
                <CommunityGoalCard goal={communityGoal} onDataChange={onDataChange} />
            </div>
            <div className="space-y-8">
                <DataGeneratorCard onDataChange={onDataChange} />
                <DangerZoneCard onDataChange={onDataChange} />
            </div>
        </div>
    );
};

const AppConfigCard: React.FC<{onDataChange: () => void}> = ({onDataChange}) => {
    const { showNotification } = useAuth();
    const [config, setConfig] = useState<SystemConfig | null>(null);

    useEffect(() => {
        const loadConfig = async () => {
            const currentConfig = await getConfig();
            setConfig(currentConfig);
        }
        loadConfig();
    }, []);

    const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!config) return;
        const { name, value, dataset } = e.target;
        if (dataset.type === 'coinReward') {
            setConfig(prev => ({ ...prev!, coinRewards: { ...prev!.coinRewards, [name]: Number(value) } }));
        } else {
            setConfig(prev => ({ ...prev!, [name]: Number(value) }));
        }
    };
    
    const handleSaveConfig = async () => {
        if (config) {
            await saveConfig(config);
            showNotification("Konfigurasi sistem berhasil disimpan!", 'success');
            onDataChange();
        }
    };
    
    if (!config) return <div>Memuat konfigurasi...</div>;

    return (
        <div className="p-6 rounded-xl border border-dark-surface space-y-4">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-3"><SettingsIcon className="w-6 h-6 text-brand-primary"/> Konfigurasi Aplikasi</h3>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Biaya Platform (%)</label>
                <input type="number" name="platformFee" value={config.platformFee * 100} onChange={e => setConfig({...config, platformFee: Number(e.target.value) / 100})} className="w-full bg-dark-surface border-dark-surface rounded-md p-2"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Hadiah Koin per Aksi</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                    {Object.entries(config.coinRewards).map(([type, value]) => (
                        <div key={type} className="flex items-center gap-2">
                            <label htmlFor={type} className="w-24 text-gray-400 capitalize">{type}</label>
                            <input type="number" id={type} name={type} data-type="coinReward" value={value} onChange={handleConfigChange} className="w-full bg-dark-surface border-dark-surface rounded-md p-2"/>
                        </div>
                    ))}
                </div>
            </div>
            <button onClick={handleSaveConfig} className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-all duration-300">
                <SaveIcon className="w-5 h-5"/> Simpan Konfigurasi
            </button>
        </div>
    );
};

const CommunityGoalCard: React.FC<{goal: CommunityGoal | null, onDataChange: () => void}> = ({goal, onDataChange}) => {
    const { setCommunityGoalForAdmin, resetCommunityGoalForAdmin } = useCommunity();
    const { showNotification } = useAuth();
    const [editableGoal, setEditableGoal] = useState<CommunityGoal | null>(null);

    useEffect(() => {
        setEditableGoal(goal ? { ...goal } : null);
    }, [goal]);

    const handleGoalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!editableGoal) return;
        const { name, value } = e.target;
        setEditableGoal({ ...editableGoal, [name]: name === 'target' || name === 'reward' ? Number(value) : value });
    };

    const handleSave = async () => {
        if (editableGoal) {
            await setCommunityGoalForAdmin(editableGoal);
            showNotification('Misi Komunitas berhasil disimpan!', 'success');
            onDataChange();
        }
    };

    const handleReset = async () => {
        if (window.confirm('Anda yakin ingin mereset misi komunitas ke misi mingguan baru? Ini tidak bisa dibatalkan.')) {
            await resetCommunityGoalForAdmin();
            showNotification('Misi komunitas telah direset.', 'success');
            onDataChange();
        }
    };
    
    if (!editableGoal) return <div>Memuat misi...</div>

    return (
        <div className="p-6 rounded-xl border border-dark-surface space-y-4">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-3"><CommunityIcon className="w-6 h-6 text-brand-primary"/> Manajemen Misi Komunitas</h3>
            <ModalInput label="Judul Misi" name="title" value={editableGoal.title} onChange={handleGoalChange} />
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Deskripsi</label>
                <textarea name="description" value={editableGoal.description} onChange={handleGoalChange} rows={2} className="w-full bg-dark-surface border-dark-surface rounded-md p-2"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <ModalInput label="Target" name="target" type="number" value={editableGoal.target} onChange={handleGoalChange} />
                <ModalInput label="Hadiah" name="reward" type="number" value={editableGoal.reward} onChange={handleGoalChange} />
            </div>
            <div className="flex gap-4 pt-4 border-t border-dark-surface">
                 <button onClick={handleReset} className="w-full flex items-center justify-center gap-2 py-3 px-4 font-bold text-white bg-yellow-600/80 hover:bg-yellow-600 rounded-lg transition-all duration-300">
                    <ResetIcon className="w-5 h-5"/> Reset Misi
                </button>
                <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-all duration-300">
                    <SaveIcon className="w-5 h-5"/> Simpan Misi
                </button>
            </div>
        </div>
    );
};

const DataGeneratorCard: React.FC<{onDataChange: () => void}> = ({onDataChange}) => {
    const { createFakeTasks } = useTasks();
    const { showNotification } = useAuth();
    const [fakeTaskCount, setFakeTaskCount] = useState(10);
    
    const handleCreateFakeTasks = async () => {
        await createFakeTasks(fakeTaskCount);
        showNotification(`${fakeTaskCount} tugas palsu berhasil dibuat.`, 'success');
        onDataChange();
    };

    return (
        <div className="p-6 rounded-xl border border-dark-surface">
            <h3 className="text-xl font-bold mb-4">Generator Data</h3>
            <div className="flex flex-col sm:flex-row items-center gap-4">
                <input type="number" value={fakeTaskCount} onChange={e => setFakeTaskCount(Number(e.target.value))} min="1" max="100" className="w-full bg-dark-surface border-dark-surface rounded-md p-3"/>
                <button onClick={handleCreateFakeTasks} className="w-full sm:w-auto flex-shrink-0 py-3 px-4 font-bold text-white bg-brand-primary/80 rounded-lg hover:bg-brand-primary transition-all duration-300 whitespace-nowrap">
                    Buat Tugas Palsu
                </button>
            </div>
        </div>
    );
};

const DangerZoneCard: React.FC<{onDataChange: () => void}> = ({onDataChange}) => {
    const { deleteAllTasksForAdmin, getAllTasks } = useTasks();
    const { deleteAllUsersForAdmin, getAllUsers, showNotification } = useAuth();
    const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<{ action: () => void, props: any } | null>(null);
    
    const openConfirmation = (action: () => void, title: string, message: string, confirmText: string) => {
        setConfirmAction({
            action,
            props: { title, message, confirmText }
        });
        setConfirmModalOpen(true);
    };

    const executeConfirmedAction = async () => {
        if (confirmAction) {
            await confirmAction.action();
            onDataChange();
        }
        setConfirmModalOpen(false);
        setConfirmAction(null);
    };

    const handleDeleteAllTasks = () => {
        openConfirmation(
            async () => {
                const allTaskIds = (await getAllTasks()).map(t => t.id);
                await deleteAllTasksForAdmin(allTaskIds);
                showNotification("Semua tugas telah dihapus.", 'success');
            },
            "Hapus Semua Tugas", "Tindakan ini akan menghapus SEMUA tugas dari sistem secara permanen.", "DELETE ALL TASKS"
        );
    };

    const handleDeleteAllUsers = () => {
        openConfirmation(
            async () => {
                const allUsernames = (await getAllUsers()).filter(u => u.role !== 'developer').map(u => u.username);
                await deleteAllUsersForAdmin(allUsernames);
                showNotification("Semua pengguna (non-developer) telah dihapus.", 'success');
            },
            "Hapus Semua Pengguna", "Tindakan ini akan menghapus SEMUA pengguna kecuali akun developer Anda.", "DELETE ALL USERS"
        );
    };

    return (
        <>
            <div className="p-6 rounded-xl border border-red-500/50">
                <h3 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-3"><ExclamationTriangleIcon className="w-6 h-6"/> Zona Berbahaya</h3>
                <div className="space-y-3">
                    <button onClick={handleDeleteAllTasks} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-red-600/80 hover:bg-red-600 rounded-lg transition-all duration-300">
                        <TrashIcon className="w-5 h-5"/> Hapus Semua Tugas
                    </button>
                    <button onClick={handleDeleteAllUsers} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-red-600/80 hover:bg-red-600 rounded-lg transition-all duration-300">
                        <UsersIcon className="w-5 h-5"/> Hapus Semua Pengguna
                    </button>
                </div>
            </div>
             {confirmAction && <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                onConfirm={executeConfirmedAction}
                {...confirmAction.props}
            />}
        </>
    );
};


// --- Edit User Modal ---
const EditUserModal: React.FC<{ user: User; isOpen: boolean; onClose: () => void; updateUser: (originalUsername: string, data: User) => Promise<string | null>; }> = 
({ user, isOpen, onClose, updateUser }) => {
    const [userData, setUserData] = useState<User>(user);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setUserData(user); // Sync state if user prop changes
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const numValue = ['coins', 'dailyStreak', 'level', 'xp', 'tasksCompleted'].includes(name) ? parseInt(value, 10) || 0 : value;
        setUserData(prev => ({ ...prev, [name]: numValue }));
    };

    const handleSave = async () => {
        setError(null);
        if(!userData.username) {
            setError("Username tidak boleh kosong.");
            return;
        }
        const result = await updateUser(user.username, userData);
        if (result) {
            setError(result);
        } else {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-dark-card p-8 rounded-2xl shadow-lg border border-dark-surface w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-6">Edit Pengguna: {user.username}</h2>
                {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-center">{error}</div>}
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                    <ModalInput label="Username" name="username" value={userData.username} onChange={handleChange} />
                    <ModalInput label="Password" name="password" value={userData.password || ''} onChange={handleChange} placeholder="Kosongkan jika tidak ingin mengubah" />
                    <div className="grid grid-cols-2 gap-4">
                        <ModalInput label="Koin" name="coins" type="number" value={userData.coins} onChange={handleChange} />
                        <ModalInput label="Streak Harian" name="dailyStreak" type="number" value={userData.dailyStreak} onChange={handleChange} />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <ModalInput label="Level" name="level" type="number" value={userData.level} onChange={handleChange} />
                        <ModalInput label="XP" name="xp" type="number" value={userData.xp} onChange={handleChange} />
                    </div>
                     <ModalInput label="Tugas Selesai" name="tasksCompleted" type="number" value={userData.tasksCompleted} onChange={handleChange} />
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Peran</label>
                        <select name="role" value={userData.role} onChange={handleChange} className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary">
                            <option value="user">User</option>
                            <option value="developer">Developer</option>
                        </select>
                    </div>
                </div>
                 <div className="flex flex-col sm:flex-row gap-4 pt-6">
                    <button onClick={onClose} className="w-full py-3 px-4 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-dark-surface/70 transition-colors">Batal</button>
                    <button onClick={handleSave} className="w-full py-3 px-4 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary transition-colors">Simpan Perubahan</button>
                </div>
            </div>
        </div>
    );
};

const ModalInput: React.FC<{label: string, name: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void, type?: string, placeholder?: string}> = 
({ label, name, value, onChange, type = 'text', placeholder }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
        <input 
            id={name} 
            name={name} 
            type={type} 
            value={value} 
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary"
        />
    </div>
);


export default DeveloperDashboardPage;
