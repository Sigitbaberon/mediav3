import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { useTasks } from './contexts/TaskContext';
import { User, Task, ShopItem, AuditSuggestion } from './contexts/types';
import { UserBadge, EditIcon, MagicIcon } from './components/icons/GenericIcons';
import { Avatar, AVATARS_MAP } from './components/icons/AvatarIcons';
import { ProfileBanner } from './components/icons/BannerIcons';
import { SocialPlatformIcon, EngagementTypeIcon } from './components/icons/IconMap';
import { generateProfileAudit } from './pages/services/geminiService';

const AuditItem: React.FC<{ item: AuditSuggestion }> = ({ item }) => {
    const ratingStyles = {
        'Bagus': {
            icon: '✅',
            bg: 'bg-green-500/10',
            text: 'text-green-300',
        },
        'Perlu Ditingkatkan': {
            icon: '⚠️',
            bg: 'bg-yellow-500/10',
            text: 'text-yellow-300',
        },
        'Saran': {
            icon: '💡',
            bg: 'bg-blue-500/10',
            text: 'text-blue-300',
        }
    };
    
    const style = ratingStyles[item.rating];

    return (
        <div className={`p-4 rounded-lg flex items-start gap-4 ${style.bg} border border-white/5`}>
            <div className="text-2xl">{style.icon}</div>
            <div>
                <h4 className={`font-bold ${style.text}`}>{item.category} - <span className="italic">{item.rating}</span></h4>
                <p className="text-gray-300 text-sm">{item.suggestion}</p>
            </div>
        </div>
    );
}

const ProfilePage: React.FC = () => {
    const { username } = useParams<{ username: string }>();
    const navigate = useNavigate();
    const { 
        user: currentUser, 
        getUserByUsername, 
        transferCoins, 
        equipBadge, 
        equipBanner,
        showNotification, 
        consumeInventoryItem,
        updateUserProfile 
    } = useAuth();
    const { getAllTasks, boostTask } = useTasks();
    
    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [userTasks, setUserTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isTransferModalOpen, setTransferModalOpen] = useState(false);
    const [isBoostModalOpen, setBoostModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [selectedBoost, setSelectedBoost] = useState<ShopItem | null>(null);
    const [auditResult, setAuditResult] = useState<AuditSuggestion[] | null>(null);
    const [isAuditing, setIsAuditing] = useState(false);
    const [auditError, setAuditError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfileData = async () => {
            if (username) {
                setIsLoading(true);
                const foundUser = await getUserByUsername(username);
                if (foundUser) {
                    setProfileUser(foundUser);
                    const allTasks = await getAllTasks();
                    const ownedTasks = allTasks.filter(task => task.creatorId === foundUser.id);
                    setUserTasks(ownedTasks);
                } else {
                    showNotification('Pengguna tidak ditemukan.', 'error');
                    navigate('/dashboard');
                }
                setIsLoading(false);
            }
        };
        fetchProfileData();
    }, [username, getUserByUsername, getAllTasks, navigate, showNotification, currentUser]); // Rerun if currentUser changes to reflect updates

    const handleGetAudit = async () => {
        if (!profileUser) return;
        setIsAuditing(true);
        setAuditError(null);
        setAuditResult(null);
        try {
            const result = await generateProfileAudit(profileUser, userTasks);
            setAuditResult(result);
        } catch (err: any) {
            setAuditError(err.message || 'Terjadi kesalahan saat membuat analisis.');
        } finally {
            setIsAuditing(false);
        }
    };

    if (isLoading || !profileUser) {
        return <div className="text-center p-10">Memuat profil...</div>;
    }

    const isOwnProfile = currentUser?.id === profileUser.id;

    const handleEquipBadge = async (badge: ShopItem) => {
        if(isOwnProfile) {
            const newBadge = currentUser?.equippedBadge === badge.icon ? null : badge.icon;
            await equipBadge(newBadge);
        }
    };
    
    const handleEquipBanner = async (banner: ShopItem) => {
        if(isOwnProfile) {
            const newBannerId = currentUser?.equippedBannerId === banner.id ? null : banner.id;
            await equipBanner(newBannerId);
        }
    };
    
    const handleBoostTask = async (taskId: string) => {
        if (selectedBoost) {
            await consumeInventoryItem(selectedBoost.id);
            await boostTask(taskId);
            setBoostModalOpen(false);
            showNotification('Tugas berhasil ditingkatkan!', 'success');
        }
    };

    const boostInventory = profileUser.inventory.filter(item => item.type === 'boost');
    const badgeInventory = profileUser.inventory.filter(item => item.type === 'badge');
    const bannerInventory = profileUser.inventory.filter(item => item.type === 'banner');

    const xpForNextLevel = profileUser.level * 150;
    const progressPercentage = xpForNextLevel > 0 ? (profileUser.xp / xpForNextLevel) * 100 : 0;

    return (
        <div className="space-y-8 animate-fade-in-up">
            <div className="glassmorphism rounded-2xl overflow-hidden">
                <div className="relative h-48 md:h-64 group">
                    <ProfileBanner bannerId={profileUser.equippedBannerId} />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                </div>
                <div className="p-8">
                  <div className="flex flex-col md:flex-row gap-8 -mt-24 relative">
                    <div className="flex-shrink-0">
                      <Avatar avatarId={profileUser.avatarId} className="w-32 h-32 md:w-40 md:h-40 rounded-full ring-8 ring-dark-card" />
                    </div>
                    <div className="flex-grow pt-16 md:pt-4">
                      <div className="flex flex-col md:flex-row justify-between items-start">
                          <div className="flex items-center gap-3">
                              <h1 className="text-4xl font-extrabold text-white">{profileUser.username}</h1>
                              <UserBadge badge={profileUser.equippedBadge} className="text-2xl" />
                          </div>
                          {isOwnProfile ? (
                              <button onClick={() => setEditModalOpen(true)} className="w-full mt-4 md:mt-0 md:w-auto flex-shrink-0 px-5 py-2 font-bold text-white bg-white/10 rounded-lg hover:bg-white/20 transition-colors flex items-center justify-center gap-2">
                                <EditIcon className="w-5 h-5" /> Edit Profil
                              </button>
                          ) : (
                              <button onClick={() => setTransferModalOpen(true)} className="w-full mt-4 md:mt-0 md:w-auto flex-shrink-0 px-6 py-2 font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity">
                                  Kirim Koin
                              </button>
                          )}
                      </div>
                       <div className="mt-4 space-y-2">
                          <p className="font-bold text-gray-300">Level {profileUser.level}</p>
                          <div className="w-full bg-black/20 rounded-full h-3 relative overflow-hidden border border-white/10">
                              <div className="bg-gradient-to-r from-brand-primary to-fuchsia-500 h-full rounded-full" style={{ width: `${progressPercentage}%` }} />
                          </div>
                      </div>
                    </div>
                  </div>
                </div>
            </div>

            {isOwnProfile && (
                <div className="glassmorphism p-6 rounded-2xl">
                    <h2 className="text-2xl font-bold text-white mb-4">Inventaris Saya</h2>
                    <div className="space-y-6">
                        {badgeInventory.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">Lencana</h3>
                                <div className="flex flex-wrap gap-4">
                                    {badgeInventory.map(badge => (
                                        <button key={badge.id} onClick={() => handleEquipBadge(badge)} className={`p-4 rounded-xl border-2 transition-all duration-300 text-center ${currentUser?.equippedBadge === badge.icon ? 'border-brand-primary bg-brand-primary/20' : 'border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50'}`}>
                                            <div className="text-4xl">{badge.icon === '✔️' ? <UserBadge badge="✔️" /> : badge.icon}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {bannerInventory.length > 0 && (
                             <div>
                                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">🖼️ Banner</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {bannerInventory.map(banner => (
                                        <button key={banner.id} onClick={() => handleEquipBanner(banner)} className={`rounded-xl border-4 transition-all duration-300 relative overflow-hidden h-32 group ${currentUser?.equippedBannerId === banner.id ? 'border-brand-primary' : 'border-transparent hover:border-brand-secondary/50'}`}>
                                            <ProfileBanner bannerId={banner.id} />
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <p className="font-bold text-white text-lg">{banner.name}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {boostInventory.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">🚀 Peningkat</h3>
                                <div className="flex flex-wrap gap-4">
                                    {boostInventory.map((boost, index) => (
                                        <button key={`${boost.id}-${index}`} onClick={() => { setSelectedBoost(boost); setBoostModalOpen(true); }} className="p-4 rounded-xl border-2 border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50 transition-all text-left">
                                            <div className="text-4xl">{boost.icon}</div>
                                            <p className="text-md font-bold mt-2">{boost.name}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                         {(badgeInventory.length === 0 && bannerInventory.length === 0 && boostInventory.length === 0) && (
                            <p className="text-center text-gray-500 py-4">Inventaris Anda kosong. Kunjungi toko untuk membeli item!</p>
                        )}
                    </div>
                </div>
            )}

            {isOwnProfile && (
                <div className="glassmorphism p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                <MagicIcon className="w-7 h-7 text-brand-primary" />
                                Analisis Profil AI
                            </h2>
                            <p className="text-gray-400">Dapatkan saran yang dipersonalisasi untuk tumbuh lebih cepat.</p>
                        </div>
                        {(!auditResult && !isAuditing) && (
                            <button
                                onClick={handleGetAudit}
                                className="flex-shrink-0 px-5 py-2 font-bold text-white bg-white/10 rounded-lg hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
                            >
                                Mulai Analisis
                            </button>
                        )}
                        {(auditResult || auditError) && !isAuditing && (
                             <button
                                onClick={() => { setAuditResult(null); setAuditError(null); }}
                                className="flex-shrink-0 px-5 py-2 font-bold text-white bg-white/10 rounded-lg hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
                            >
                                Ulangi
                            </button>
                        )}
                    </div>
                    
                    {isAuditing && (
                        <div className="space-y-4 animate-pulse">
                            <div className="h-16 bg-dark-surface rounded-lg w-full"></div>
                            <div className="h-16 bg-dark-surface rounded-lg w-full"></div>
                            <div className="h-16 bg-dark-surface rounded-lg w-full"></div>
                        </div>
                    )}
                    
                    {auditError && <p className="text-red-400 text-center bg-red-500/10 p-4 rounded-lg">{auditError}</p>}

                    {auditResult && (
                        <div className="space-y-3 animate-fade-in">
                            {auditResult.map((item, index) => (
                                <AuditItem key={index} item={item} />
                            ))}
                        </div>
                    )}
                </div>
            )}
            
            <div className="glassmorphism p-6 rounded-2xl">
                 <h2 className="text-2xl font-bold text-white mb-4">Tugas Aktif oleh {profileUser.username}</h2>
                  {userTasks.length > 0 ? (
                     <div className="space-y-3">
                        {userTasks.map(task => (
                            <div key={task.id} className="flex items-center justify-between p-4 bg-dark-surface/50 rounded-lg border border-white/10">
                                <div className="flex items-center space-x-4 min-w-0">
                                    <SocialPlatformIcon platform={task.platform} className="w-8 h-8"/>
                                    <div className="min-w-0">
                                        <p className="font-bold text-white truncate flex items-center gap-2"><EngagementTypeIcon type={task.engagementType} className="w-5 h-5 text-gray-400"/>Tugas {task.engagementType}</p>
                                        <p className="text-xs text-gray-400">{task.completed} / {task.quantity} selesai</p>
                                    </div>
                                </div>
                                <Link to="/find-tasks" className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-secondary">
                                    Lihat
                                </Link>
                            </div>
                        ))}
                     </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed border-dark-surface rounded-lg">
                        <p className="text-gray-400">{profileUser.username} tidak memiliki tugas aktif saat ini.</p>
                    </div>
                )}
            </div>

            {isTransferModalOpen && <CoinTransferModal recipient={profileUser} onClose={() => setTransferModalOpen(false)} onTransfer={async (amount) => {const error = await transferCoins(profileUser.username, amount); if(error){ showNotification(error, 'error'); } else { setTransferModalOpen(false); } }} />}
            {isBoostModalOpen && selectedBoost && <BoostTaskModal tasks={userTasks} onClose={() => setBoostModalOpen(false)} onBoost={handleBoostTask} />}
            {isEditModalOpen && isOwnProfile && currentUser && <EditProfileModal user={currentUser} onClose={() => setEditModalOpen(false)} onSave={async (data) => { const error = await updateUserProfile(data); if (error) { return error; } else { if(data.username && data.username !== currentUser.username) { navigate(`/profile/${data.username}`, { replace: true }); } setEditModalOpen(false); return null; } }} />}
        </div>
    );
};

const ModalBase: React.FC<{onClose: () => void; children: React.ReactNode; title: string}> = ({onClose, children, title}) => (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] animate-fade-in" onClick={onClose}>
        <div className="glassmorphism p-8 rounded-2xl w-full max-w-lg mx-4 animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
            {children}
        </div>
    </div>
);

const EditProfileModal: React.FC<{ user: User; onClose: () => void; onSave: (data: { username?: string, password?: string, avatarId?: string }) => Promise<string | null>; }> = ({ user, onClose, onSave }) => {
    const [username, setUsername] = useState(user.username);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(user.avatarId);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSave = async () => {
        setError(null);
        if (password && password !== confirmPassword) { setError("Kata sandi tidak cocok."); return; }
        const dataToUpdate: { username?: string, password?: string, avatarId?: string } = {};
        if (username !== user.username) dataToUpdate.username = username;
        if (password) dataToUpdate.password = password;
        if (selectedAvatar !== user.avatarId) dataToUpdate.avatarId = selectedAvatar;
        if (Object.keys(dataToUpdate).length === 0) { onClose(); return; }
        setIsLoading(true);
        const saveError = await onSave(dataToUpdate);
        if (saveError) { setError(saveError); }
        setIsLoading(false);
    };

    return (
        <ModalBase onClose={onClose} title="Edit Profil">
            {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-lg mb-4 text-center">{error}</div>}
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Pilih Avatar</label>
                     <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-8 gap-3 bg-dark-surface/50 p-3 rounded-lg">
                        {Object.keys(AVATARS_MAP).map(id => (
                            <button key={id} onClick={() => setSelectedAvatar(id)} className={`p-1 rounded-full transition-all duration-200 ${selectedAvatar === id ? 'ring-2 ring-brand-primary' : 'hover:ring-2 ring-brand-secondary/50'}`}>
                                <Avatar avatarId={id} />
                            </button>
                        ))}
                     </div>
                </div>
                <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">Nama Pengguna</label>
                    <input id="username" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-dark-surface border-white/10 rounded-lg p-3" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">Kata Sandi Baru</label><input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-dark-surface border-white/10 rounded-lg p-3" /></div>
                    <div><label htmlFor="confirmPassword"  className="block text-sm font-medium text-gray-300 mb-2">Konfirmasi Kata Sandi</label><input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-dark-surface border-white/10 rounded-lg p-3" /></div>
                </div>
            </div>
            <div className="flex gap-4 pt-6 mt-4 border-t border-white/10">
                <button onClick={onClose} className="w-full py-3 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-white/10">Batal</button>
                <button onClick={handleSave} disabled={isLoading} className="w-full py-3 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary disabled:opacity-50">{isLoading ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
        </ModalBase>
    );
};

const CoinTransferModal: React.FC<{ recipient: User; onClose: () => void; onTransfer: (amount: number) => void; }> = ({ recipient, onClose, onTransfer }) => {
    const [amount, setAmount] = useState(0);
    const { user } = useAuth();
    const fee = Math.ceil(amount * 0.05);
    const total = amount + fee;
    const canAfford = user && user.coins >= total;

    return (
        <ModalBase onClose={onClose} title={`Transfer Koin ke ${recipient.username}`}>
            <div className="space-y-4">
                <input type="number" value={amount === 0 ? '' : amount} onChange={e => setAmount(Math.max(0, parseInt(e.target.value) || 0))} className="w-full bg-dark-surface border-white/10 rounded-lg p-3 text-2xl font-bold text-center" placeholder="0" />
                <div className="bg-dark-surface/50 p-4 rounded-lg text-sm space-y-1 border border-white/10">
                    <div className="flex justify-between"><span className="text-gray-400">Biaya Transfer (5%):</span> <span>{fee.toLocaleString('id-ID')}</span></div>
                    <div className="flex justify-between font-bold text-lg"><span className="text-white">Total Debit:</span> <span className="text-accent-gold">{total.toLocaleString('id-ID')}</span></div>
                </div>
                {!canAfford && amount > 0 && <p className="text-red-400 text-sm text-center">Saldo Anda tidak mencukupi.</p>}
            </div>
             <div className="flex gap-4 pt-6 mt-4 border-t border-white/10">
                <button onClick={onClose} className="w-full py-3 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-white/10">Batal</button>
                <button onClick={() => onTransfer(amount)} disabled={!canAfford || amount <= 0} className="w-full py-3 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary disabled:opacity-50">Kirim</button>
            </div>
        </ModalBase>
    );
};

const BoostTaskModal: React.FC<{ tasks: Task[], onClose: () => void, onBoost: (taskId: string) => void }> = ({ tasks, onClose, onBoost }) => {
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const activeTasks = tasks.filter(t => t.completed < t.quantity);

    return (
        <ModalBase onClose={onClose} title="Gunakan Peningkat Tugas">
            <p className="text-gray-400 mb-6 -mt-4">Pilih tugas yang ingin Anda dorong ke puncak daftar selama 1 jam.</p>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {activeTasks.length > 0 ? activeTasks.map(task => (
                    <button key={task.id} onClick={() => setSelectedTaskId(task.id)} className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${selectedTaskId === task.id ? 'border-brand-primary bg-brand-primary/10' : 'border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50'}`}>
                        <p className="font-bold">{task.engagementType} di {task.platform}</p>
                        <p className="text-xs text-gray-400 truncate">{task.url}</p>
                    </button>
                )) : (<p className="text-center text-gray-400 py-8">Anda tidak memiliki tugas aktif.</p>)}
            </div>
            <div className="flex gap-4 pt-6 mt-4 border-t border-white/10">
                <button onClick={onClose} className="w-full py-3 font-semibold text-gray-300 bg-dark-surface rounded-lg hover:bg-white/10">Batal</button>
                <button onClick={() => selectedTaskId && onBoost(selectedTaskId)} disabled={!selectedTaskId} className="w-full py-3 font-bold text-white bg-brand-primary rounded-lg hover:bg-brand-secondary disabled:opacity-50">Tingkatkan</button>
            </div>
        </ModalBase>
    );
};

export default ProfilePage;
