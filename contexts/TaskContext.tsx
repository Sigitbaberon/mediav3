import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { Task, SocialPlatform, EngagementType, TransactionType } from './types';
import { useAuth } from './AuthContext';
import { useCommunity } from './CommunityContext';
import { PLATFORM_ENGAGEMENTS, SOCIAL_PLATFORMS } from '../constants';
import { getConfig } from '../pages/services/configService';
import { getTasksFromFile, saveTasksToFile, getCompletedTasksFromFile, saveCompletedTasksToFile } from '../pages/services/fileDatabaseService';


interface TaskContextType {
  tasks: Task[];
  userTasks: Task[];
  createTask: (platform: SocialPlatform, engagementType: EngagementType, url: string, quantity: number) => Promise<string | null>;
  completeTask: (taskId: string) => Promise<{ success: boolean; bonus: number }>;
  getCompletedTaskIds: () => Promise<string[]>;
  boostTask: (taskId: string) => Promise<void>;
  // Developer functions
  getAllTasks: () => Promise<Task[]>;
  createFakeTasks: (count: number) => Promise<void>;
  deleteTaskForAdmin: (taskId: string) => Promise<void>;
  deleteAllTasksForAdmin: (taskIds: string[]) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | null>(null);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateCoinsBy, updateUserStreak, addXp, incrementTasksCompleted } = useAuth();
  const { incrementCommunityProgress } = useCommunity();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const allTasks = await getTasksFromFile();
      setTasks(allTasks);
      if(user) {
        const completedIds = await getCompletedTasksFromFile(user.id);
        setCompletedTaskIds(completedIds);
      }
    };
    loadData();
  }, [user]);

  const userTasks = tasks.filter(task => task.creatorId === user?.id);

  const getCompletedTaskIds = useCallback(async () => {
    if (!user) return [];
    // Use state for sync access, but also allow fetching
    return await getCompletedTasksFromFile(user.id);
  }, [user]);

  const createTask = useCallback(async (platform: SocialPlatform, engagementType: EngagementType, url: string, quantity: number): Promise<string | null> => {
    if (!user) return "Pengguna belum masuk";
    
    const { coinRewards, platformFee } = await getConfig();
    const rewardPerAction = coinRewards[engagementType];
    const costPerAction = Math.ceil(rewardPerAction * (1 + platformFee));
    const totalCost = costPerAction * quantity;

    if (user.coins < totalCost) {
      return "Koin tidak cukup!";
    }

    const newTask: Task = {
      id: `task_${new Date().getTime()}`,
      creatorId: user.id,
      creatorUsername: user.username,
      creatorBadge: user.equippedBadge,
      creatorAvatarId: user.avatarId,
      platform,
      engagementType,
      url,
      quantity,
      completed: 0,
      reward: rewardPerAction,
      totalCost,
    };

    const updatedTasks = [newTask, ...tasks];
    setTasks(updatedTasks);
    await saveTasksToFile(updatedTasks);
    await updateCoinsBy(-totalCost, TransactionType.TASK_CREATION, `Buat tugas ${engagementType} untuk ${platform}`);
    return null; // Success
  }, [user, tasks, updateCoinsBy]);

  const completeTask = useCallback(async (taskId: string): Promise<{ success: boolean; bonus: number }> => {
    if (!user) return { success: false, bonus: 0 };

    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return { success: false, bonus: 0 };
    
    const taskToComplete = tasks[taskIndex];
    if (taskToComplete.creatorId === user.id) return { success: false, bonus: 0 };
    if (completedTaskIds.includes(taskId)) return { success: false, bonus: 0 };

    const streakBonus = await updateUserStreak();
    
    await updateCoinsBy(taskToComplete.reward, TransactionType.TASK_COMPLETION, `Selesaikan tugas ${taskToComplete.engagementType}`);
    
    const xpGained = Math.ceil(taskToComplete.reward / 4);
    await addXp(xpGained);
    await incrementTasksCompleted();

    const newCompletedIds = [...completedTaskIds, taskId];
    setCompletedTaskIds(newCompletedIds);
    await saveCompletedTasksToFile(user.id, newCompletedIds);
    
    await incrementCommunityProgress();

    const newTasks = [...tasks];
    const taskToUpdate = { ...newTasks[taskIndex] };
    taskToUpdate.completed += 1;
    newTasks[taskIndex] = taskToUpdate;
    setTasks(newTasks);
    await saveTasksToFile(newTasks);

    return { success: true, bonus: streakBonus };
  }, [user, tasks, completedTaskIds, updateCoinsBy, updateUserStreak, incrementCommunityProgress, addXp, incrementTasksCompleted]);
  
  const boostTask = useCallback(async (taskId: string) => {
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return;
      
      const newTasks = [...tasks];
      const taskToBoost = { ...newTasks[taskIndex] };
      
      const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      taskToBoost.boostedUntil = oneHourFromNow;
      
      newTasks[taskIndex] = taskToBoost;
      setTasks(newTasks);
      await saveTasksToFile(newTasks);
  }, [tasks]);

  // --- Admin Functions ---
  const getAllTasks = async () => {
    return await getTasksFromFile();
  };

  const deleteTaskForAdmin = async (taskId: string) => {
    if(user?.role !== 'developer') return;
    const currentTasks = await getTasksFromFile();
    const newTasks = currentTasks.filter(t => t.id !== taskId);
    setTasks(newTasks);
    await saveTasksToFile(newTasks);
  };

  const deleteAllTasksForAdmin = async (taskIds: string[]) => {
    if (user?.role !== 'developer') return;
    const currentTasks = await getTasksFromFile();
    const newTasks = currentTasks.filter(t => !taskIds.includes(t.id));
    setTasks(newTasks);
    await saveTasksToFile(newTasks);
  };

  const createFakeTasks = async (count: number) => {
    if (user?.role !== 'developer') return;
    
    const { coinRewards, platformFee } = await getConfig();
    const fakeUsernames = ['SultanSosmed', 'RatuKonten', 'EngageMaster', 'ViralVibes', 'ProPlayer'];
    const fakeBadges = ['👑', '💖', '✔️', null];
    const newFakeTasks: Task[] = [];
    
    for (let i = 0; i < count; i++) {
        const platform = SOCIAL_PLATFORMS[Math.floor(Math.random() * SOCIAL_PLATFORMS.length)];
        const availableEngagements = PLATFORM_ENGAGEMENTS[platform];
        const engagementType = availableEngagements[Math.floor(Math.random() * availableEngagements.length)];
        const quantity = Math.floor(Math.random() * 91) + 10;
        const completed = Math.floor(Math.random() * quantity);
        const reward = coinRewards[engagementType];
        const totalCost = Math.ceil(reward * (1 + platformFee)) * quantity;
        
        newFakeTasks.push({
            id: `fake_task_${new Date().getTime()}_${i}`,
            creatorId: `fake_user_${i}`,
            creatorUsername: fakeUsernames[Math.floor(Math.random() * fakeUsernames.length)],
            creatorBadge: fakeBadges[Math.floor(Math.random() * fakeBadges.length)],
            creatorAvatarId: `avatar_${(Math.floor(Math.random() * 6) + 1)}`,
            platform,
            engagementType,
            url: `https://www.${platform.toLowerCase()}.com/fakelink${i}`,
            quantity,
            completed,
            reward,
            totalCost,
            boostedUntil: Math.random() > 0.8 ? new Date(Date.now() + 1800000).toISOString() : undefined,
        });
    }
    const currentTasks = await getTasksFromFile();
    const allTasks = [...newFakeTasks, ...currentTasks];
    setTasks(allTasks);
    await saveTasksToFile(allTasks);
  };

  const availableTasksForUser = tasks.filter(t => {
      if (!user) return true;
      if (user.role === 'developer') return true;
      if (t.creatorId === user.id) return false;
      if (t.completed >= t.quantity) return false;
      if (completedTaskIds.includes(t.id)) return false;
      return true;
  });

  return (
    <TaskContext.Provider value={{ tasks: availableTasksForUser, userTasks, createTask, completeTask, getCompletedTaskIds, boostTask, getAllTasks, createFakeTasks, deleteTaskForAdmin, deleteAllTasksForAdmin }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
