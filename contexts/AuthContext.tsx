import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { User, Transaction, TransactionType, ShopItem } from './types';
import { SHOP_ITEMS, TRANSACTION_FEE_PERCENTAGE } from '../constants';
import {
    getUsersFromFile,
    saveUsersToFile,
    getTransactionsFromFile,
    addTransactionToFile,
    deleteAllCompletedTasksForUserFromFile,
    deleteAllTransactionsForUserFromFile
} from '../pages/services/fileDatabaseService';


// Constants for localStorage keys
const CURRENT_USER_USERNAME_KEY = 'raxnet-current-user-username';

export interface Notification {
  id: number;
  message: string;
  type: 'levelUp' | 'success' | 'error' | 'info';
  bonus?: number;
}

interface AuthContextType {
  user: User | null;
  notification: Notification | null;
  transactions: Transaction[];
  login: (username: string, password?: string, referralCode?: string) => Promise<string | null>;
  logout: () => void;
  updateCoinsBy: (delta: number, type: TransactionType, description: string) => Promise<void>;
  updateUserStreak: () => Promise<number>; // Returns coin bonus
  completeMainTask: (taskId: string, reward: number) => Promise<void>;
  addXp: (amount: number) => Promise<void>;
  clearNotification: () => void;
  showNotification: (message: string, type: Notification['type'], bonus?: number) => void;
  addTransaction: (type: TransactionType, description: string, amount: number, forUserId?: string) => Promise<void>;
  incrementTasksCompleted: () => Promise<void>;
  purchaseShopItem: (itemId: string) => Promise<string | null>;
  equipBadge: (badgeId: string | null) => Promise<void>;
  equipBanner: (bannerId: string | null) => Promise<void>;
  transferCoins: (recipientUsername: string, amount: number) => Promise<string | null>;
  consumeInventoryItem: (itemId: string) => Promise<void>;
  updateUserProfile: (updatedData: { username?: string, password?: string, avatarId?: string }) => Promise<string | null>;
  // User lookup function
  getUserByUsername: (username: string) => Promise<User | undefined>;
  // Developer functions
  getAllUsers: () => Promise<User[]>;
  updateUserForAdmin: (originalUsername: string, updatedUserData: User) => Promise<string | null>;
  deleteUserForAdmin: (username: string) => Promise<void>;
  deleteAllUsersForAdmin: (usernames: string[]) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // On initial app load, check for a logged-in user session.
  useEffect(() => {
    const loadInitialUser = async () => {
        setIsLoading(true);
        const currentUsername = localStorage.getItem(CURRENT_USER_USERNAME_KEY);
        if (currentUsername) {
            const users = await getUsersFromFile();
            const sessionUser = users[currentUsername];
            if (sessionUser) {
                // Data validation for users created before new features
                const validatedUser = validateUserData(sessionUser);
                setUser(validatedUser);
            } else {
                localStorage.removeItem(CURRENT_USER_USERNAME_KEY);
            }
        }
        setIsLoading(false);
    };
    loadInitialUser();
  }, []);

  // Effect to load transactions for the current user
  useEffect(() => {
    if (user) {
        const fetchTransactions = async () => {
            const userTransactions = await getTransactionsFromFile(user.id);
            setTransactions(userTransactions);
        };
        fetchTransactions();
    } else {
        setTransactions([]);
    }
  }, [user]);
  
  const showNotification = useCallback((message: string, type: Notification['type'], bonus?: number) => {
    setNotification({ id: Date.now(), message, type, bonus });
  }, []);

  const clearNotification = useCallback(() => setNotification(null), []);

  const updateUserStateAndStorage = useCallback(async (updatedUser: User) => {
    const users = await getUsersFromFile();
    users[updatedUser.username] = updatedUser;
    await saveUsersToFile(users);
    setUser(updatedUser);
  }, []);

  const addTransaction = useCallback(async (type: TransactionType, description: string, amount: number, forUserId?: string) => {
    const targetUserId = forUserId || (user ? user.id : null);
    if (!targetUserId) return;

    const newTransaction: Transaction = {
        id: `txn_${new Date().getTime()}`,
        userId: targetUserId,
        type,
        description,
        amount,
        timestamp: new Date().toISOString(),
    };
    
    await addTransactionToFile(newTransaction);

    if (targetUserId === user?.id) {
        setTransactions(currentTxs => [newTransaction, ...currentTxs]);
    }
  }, [user]);

  const addXp = useCallback(async (amount: number) => {
    if (!user) return;
        
    let newXp = user.xp + amount;
    let newLevel = user.level;
    let xpForNextLevel = newLevel * 150;
    let levelUpBonus = 0;

    if(newXp >= xpForNextLevel && newLevel < 99) { // Cap level at 99
        newLevel += 1;
        newXp -= xpForNextLevel;
        levelUpBonus = newLevel * 100;
        showNotification(`Anda naik ke Level ${newLevel}!`, 'levelUp', levelUpBonus);
        await addTransaction(TransactionType.LEVEL_UP_BONUS, `Bonus mencapai Level ${newLevel}`, levelUpBonus);
    }
    
    const updatedUser: User = {
        ...user,
        level: newLevel,
        xp: newXp,
        coins: user.coins + levelUpBonus,
    };
    
    await updateUserStateAndStorage(updatedUser);
  }, [user, updateUserStateAndStorage, showNotification, addTransaction]);
  
  const updateCoinsBy = useCallback(async (delta: number, type: TransactionType, description: string) => {
      if (!user) return;
      const updatedUser = { ...user, coins: user.coins + delta };
      await updateUserStateAndStorage(updatedUser);
      await addTransaction(type, description, delta);
  }, [user, updateUserStateAndStorage, addTransaction]);

  const login = async (username: string, password?: string, referralCode?: string): Promise<string | null> => {
    const users = await getUsersFromFile();
    let userToLogin = users[username];

    if (username === 'Sigit' && password === 'Setiadi') {
        userToLogin = users['Sigit'] || {
            id: 'user_sigit', username: 'Sigit', password: 'Setiadi', role: 'developer', coins: 999999, dailyStreak: 99,
            level: 99, xp: 0, lastCompletionDate: '', completedMainTasks: [], referralCode: 'DEV001',
            tasksCompleted: 999, inventory: [], equippedBadge: '👑', avatarId: 'avatar_dev', equippedBannerId: 'banner_galaxy',
        };
    } else if (userToLogin) {
        if (!userToLogin.password) {
            if (!password) return "Pengguna lama harus mengatur kata sandi.";
            userToLogin.password = password;
        } else if (userToLogin.password !== password) {
            return "Kata sandi salah.";
        }
    } else {
        if (!password) return "Pendaftaran memerlukan kata sandi.";
        userToLogin = { 
            id: `user_${new Date().getTime()}`, username, password, role: 'user', coins: 1000, dailyStreak: 0,
            lastCompletionDate: '', completedMainTasks: [], level: 1, xp: 0,
            referralCode: username.toUpperCase() + new Date().getTime().toString(36).slice(-4),
            tasksCompleted: 0, inventory: [], equippedBadge: null, avatarId: `avatar_${(Math.floor(Math.random() * 6) + 1)}`, equippedBannerId: null,
        };
        
        if (referralCode) {
            const trimmedCode = referralCode.trim();
            const referrer = Object.values(users).find(u => u.referralCode === trimmedCode);
            if (referrer && referrer.id !== userToLogin.id) {
                userToLogin.coins += 250;
                userToLogin.referredBy = referrer.id;
                await addTransaction(TransactionType.REFERRAL_BONUS, `Bonus pendaftaran dari ${referrer.username}`, 250, userToLogin.id);
                referrer.coins += 500;
                await addTransaction(TransactionType.REFERRAL_BONUS, `Bonus referral dari ${username}`, 500, referrer.id);
            }
        }
    }
    
    const validatedUser = validateUserData(userToLogin);
    users[validatedUser.username] = validatedUser;
    await saveUsersToFile(users);
    
    localStorage.setItem(CURRENT_USER_USERNAME_KEY, validatedUser.username);
    setUser(validatedUser);
    return null;
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_USERNAME_KEY);
    setUser(null);
  };

  const updateUserStreak = useCallback(async () => {
    if (!user) return 0;

    let coinBonus = 0;
    const today = new Date().toDateString();
    if (user.lastCompletionDate === today) return 0;

    const yesterday = new Date(Date.now() - 86400000).toDateString();
    let newStreak = user.dailyStreak ?? 0;

    if (user.lastCompletionDate === yesterday) newStreak += 1;
    else newStreak = 1;

    if (newStreak >= 7) coinBonus = 50;
    else if (newStreak >= 3) coinBonus = 20;
    
    const updatedUser: User = { ...user, dailyStreak: newStreak, lastCompletionDate: today, coins: user.coins + coinBonus };
    await updateUserStateAndStorage(updatedUser);
    
    if (coinBonus > 0) {
        showNotification(`Bonus rentetan harian!`, 'success', coinBonus);
        await addTransaction(TransactionType.STREAK_BONUS, `Bonus rentetan ${newStreak} hari`, coinBonus);
    }
    
    return coinBonus;
  }, [user, updateUserStateAndStorage, showNotification, addTransaction]);
  
  const completeMainTask = useCallback(async (taskId: string, reward: number) => {
    if (!user || user.completedMainTasks?.includes(taskId)) return;

    const updatedUser = { 
        ...user, 
        coins: user.coins + reward, 
        completedMainTasks: [...(user.completedMainTasks || []), taskId] 
    };
    await updateUserStateAndStorage(updatedUser);
    await addTransaction(TransactionType.MAIN_TASK_BONUS, `Bonus dari misi utama`, reward);
    await addXp(Math.round(reward / 2));
    showNotification(`Misi Utama Selesai!`, 'success', reward);
  }, [user, addXp, updateUserStateAndStorage, showNotification, addTransaction]);

  const incrementTasksCompleted = useCallback(async () => {
    if (!user) return;
    const updatedUser = { ...user, tasksCompleted: (user.tasksCompleted || 0) + 1 };
    await updateUserStateAndStorage(updatedUser);
  }, [user, updateUserStateAndStorage]);
  
  const purchaseShopItem = useCallback(async (itemId: string): Promise<string | null> => {
    if (!user) return "Anda harus login untuk membeli.";
    
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return "Item tidak ditemukan.";
    if (user.coins < item.price) return "Koin Anda tidak cukup.";
    if(item.type !== 'boost' && user.inventory.some(invItem => invItem.id === itemId)) return "Anda sudah memiliki item ini."

    const updatedUser: User = {
        ...user,
        coins: user.coins - item.price,
        inventory: [...user.inventory, item]
    };
    
    await updateUserStateAndStorage(updatedUser);
    await addTransaction(TransactionType.SHOP_PURCHASE, `Membeli ${item.name}`, -item.price);
    showNotification(`${item.name} berhasil dibeli!`, 'success');
    
    return null;
  }, [user, updateUserStateAndStorage, addTransaction, showNotification]);

  const equipBadge = useCallback(async (badgeIcon: string | null) => {
    if (!user) return;
    const updatedUser: User = { ...user, equippedBadge: badgeIcon };
    await updateUserStateAndStorage(updatedUser);
  }, [user, updateUserStateAndStorage]);

  const equipBanner = useCallback(async (bannerId: string | null) => {
    if (!user) return;
    const updatedUser: User = { ...user, equippedBannerId: bannerId };
    await updateUserStateAndStorage(updatedUser);
  }, [user, updateUserStateAndStorage]);

  const transferCoins = useCallback(async (recipientUsername: string, amount: number): Promise<string | null> => {
      if (!user) return "Anda harus login.";
      if (user.username === recipientUsername) return "Anda tidak bisa mengirim koin ke diri sendiri.";
      if (amount <= 0) return "Jumlah harus lebih dari nol.";

      const users = await getUsersFromFile();
      const recipient = users[recipientUsername];
      if (!recipient) return "Pengguna penerima tidak ditemukan.";
      
      const fee = Math.ceil(amount * TRANSACTION_FEE_PERCENTAGE);
      const totalDebit = amount + fee;
      if (user.coins < totalDebit) return "Koin Anda tidak cukup untuk transfer dan biaya.";

      // Create a single transaction block for atomicity on the backend
      user.coins -= totalDebit;
      recipient.coins += amount;
      
      await saveUsersToFile({ ...users, [user.username]: user, [recipient.username]: recipient });
      setUser({ ...user }); // update local state immediately
      
      await addTransaction(TransactionType.USER_TRANSFER_SEND, `Transfer ke ${recipientUsername}`, -amount);
      await addTransaction(TransactionType.USER_TRANSFER_SEND, `Biaya transfer`, -fee);
      await addTransaction(TransactionType.USER_TRANSFER_RECEIVE, `Transfer dari ${user.username}`, amount, recipient.id);

      showNotification(`Berhasil mentransfer ${amount} koin ke ${recipientUsername}`, 'success');
      return null;
  }, [user, addTransaction, showNotification]);

  const consumeInventoryItem = useCallback(async (itemId: string) => {
    if (!user) return;
    const itemIndex = user.inventory.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;

    const newInventory = [...user.inventory];
    newInventory.splice(itemIndex, 1);
    
    const updatedUser = { ...user, inventory: newInventory };
    await updateUserStateAndStorage(updatedUser);
    showNotification('Item berhasil digunakan!', 'success');
  }, [user, updateUserStateAndStorage, showNotification]);

  const updateUserProfile = useCallback(async (updatedData: { username?: string, password?: string, avatarId?: string }): Promise<string | null> => {
    if (!user) return "Pengguna tidak ditemukan.";
    
    const users = await getUsersFromFile();
    const originalUsername = user.username;

    if (updatedData.username && updatedData.username !== originalUsername && users[updatedData.username]) {
        return "Nama pengguna sudah digunakan.";
    }

    const updatedUser = { ...user, ...updatedData };

    delete users[originalUsername];
    users[updatedUser.username] = updatedUser;
    await saveUsersToFile(users);

    localStorage.setItem(CURRENT_USER_USERNAME_KEY, updatedUser.username);
    setUser(updatedUser);
    
    showNotification('Profil berhasil diperbarui!', 'success');
    return null;
  }, [user, showNotification]);

  const getUserByUsername = useCallback(async (username: string): Promise<User | undefined> => {
      const users = await getUsersFromFile();
      return users[username];
  }, []);

  // --- Admin Functions ---
  const getAllUsers = useCallback(async () => {
    if (user?.role !== 'developer') return [];
    const users = await getUsersFromFile();
    return Object.values(users);
  }, [user]);

  const updateUserForAdmin = useCallback(async (originalUsername: string, updatedUserData: User) => {
    if (user?.role !== 'developer') return "Hanya developer yang bisa mengubah data.";
    const users = await getUsersFromFile();
    
    const originalUser = users[originalUsername];
    if (!originalUser) return `Pengguna dengan nama ${originalUsername} tidak ditemukan.`;

    if (originalUsername !== updatedUserData.username && users[updatedUserData.username]) {
        return `Username ${updatedUserData.username} sudah digunakan.`;
    }
    
    const coinDifference = updatedUserData.coins - originalUser.coins;
    if (coinDifference !== 0) {
        await addTransaction(TransactionType.ADMIN_ADJUSTMENT, `Admin mengubah koin`, coinDifference, originalUser.id);
    }

    if (originalUsername !== updatedUserData.username) {
        delete users[originalUsername];
    }
    users[updatedUserData.username] = updatedUserData;
    await saveUsersToFile(users);
    
    if (user.username === originalUsername && originalUsername !== updatedUserData.username) {
        localStorage.setItem(CURRENT_USER_USERNAME_KEY, updatedUserData.username);
        setUser(updatedUserData);
    }
    
    return null;
  }, [user, addTransaction]);

  const deleteUserForAdmin = useCallback(async (username: string) => {
    if (user?.role !== 'developer' || user.username === username) return;
    const users = await getUsersFromFile();
    const userToDelete = users[username];

    if (userToDelete) {
        await deleteAllCompletedTasksForUserFromFile(userToDelete.id);
        await deleteAllTransactionsForUserFromFile(userToDelete.id);
        delete users[username];
        await saveUsersToFile(users);
    }
  }, [user]);
  
  const deleteAllUsersForAdmin = useCallback(async (usernames: string[]) => {
    if (user?.role !== 'developer') return;
    const users = await getUsersFromFile();
    
    for(const username of usernames) {
        if (user.username !== username && users[username]) {
            const userToDelete = users[username];
            await deleteAllCompletedTasksForUserFromFile(userToDelete.id);
            await deleteAllTransactionsForUserFromFile(userToDelete.id);
            delete users[username];
        }
    }
    await saveUsersToFile(users);
  }, [user]);

  const validateUserData = (user: User) => {
      user.dailyStreak = user.dailyStreak ?? 0;
      user.lastCompletionDate = user.lastCompletionDate ?? '';
      user.completedMainTasks = user.completedMainTasks ?? [];
      user.role = user.role ?? 'user';
      user.level = user.level ?? 1;
      user.xp = user.xp ?? 0;
      user.referralCode = user.referralCode ?? user.username.toUpperCase() + new Date().getTime().toString(36).slice(-4);
      user.tasksCompleted = user.tasksCompleted ?? 0;
      user.inventory = user.inventory ?? [];
      user.equippedBadge = user.equippedBadge ?? null;
      user.avatarId = user.avatarId ?? 'avatar_1';
      user.equippedBannerId = user.equippedBannerId ?? null;
      return user;
  };

  const contextValue = { 
    user, notification, transactions, login, logout, updateCoinsBy, updateUserStreak, completeMainTask, 
    addXp, clearNotification, showNotification, addTransaction, incrementTasksCompleted, purchaseShopItem, 
    equipBadge, equipBanner, transferCoins, consumeInventoryItem, updateUserProfile, getUserByUsername, 
    getAllUsers, updateUserForAdmin, deleteUserForAdmin, deleteAllUsersForAdmin 
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-dark-bg text-white">
        Memuat Sesi Pengguna...
      </div>
    );
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};