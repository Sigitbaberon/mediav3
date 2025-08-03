import { User, Task, Transaction, CommunityGoal, CommunityRewardClaim, SystemConfig } from '../../contexts/types';
import { WORKER_BASE_URL } from '../../constants';

// --- Helper for API calls ---
const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    try {
        const response = await fetch(`${WORKER_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });
        if (!response.ok) {
            console.error(`API Error on ${endpoint}: ${response.statusText}`);
            return null;
        }
        // Handle no content response
        if (response.status === 204) {
            return { success: true };
        }
        return response.json();
    } catch (error) {
        console.error(`Network error on calling ${endpoint}:`, error);
        // Show a user-friendly notification that the backend is unavailable
        // This could be done via a global state/context if needed.
        alert('Tidak dapat terhubung ke server. Silakan periksa koneksi Anda dan URL worker di constants.ts.');
        return null;
    }
};

// --- User "File" ---
export const getUsersFromFile = async (): Promise<Record<string, User>> => {
    return await apiFetch('/users') || {};
};
export const saveUsersToFile = async (users: Record<string, User>): Promise<void> => {
    await apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify(users),
    });
};

// --- Task "File" ---
export const getTasksFromFile = async (): Promise<Task[]> => {
    return await apiFetch('/tasks') || [];
};
export const saveTasksToFile = async (tasks: Task[]): Promise<void> => {
    await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify(tasks),
    });
};

// --- Completed Tasks "File" ---
export const getCompletedTasksFromFile = async (userId: string): Promise<string[]> => {
    return await apiFetch(`/completed-tasks/${userId}`) || [];
};
export const saveCompletedTasksToFile = async (userId: string, taskIds: string[]): Promise<void> => {
    await apiFetch(`/completed-tasks/${userId}`, {
        method: 'POST',
        body: JSON.stringify(taskIds),
    });
};
export const deleteAllCompletedTasksForUserFromFile = async (userId: string): Promise<void> => {
    await apiFetch(`/completed-tasks/${userId}`, { method: 'DELETE' });
};

// --- Transactions "File" ---
export const getTransactionsFromFile = async (userId: string): Promise<Transaction[]> => {
    return await apiFetch(`/transactions/${userId}`) || [];
};
export const addTransactionToFile = async (transaction: Transaction): Promise<void> => {
    await apiFetch('/transactions', {
        method: 'POST',
        body: JSON.stringify(transaction),
    });
};
export const deleteAllTransactionsForUserFromFile = async (userId: string): Promise<void> => {
    await apiFetch(`/transactions/${userId}`, { method: 'DELETE' });
};

// --- Community Goal "File" ---
export const getCommunityGoalFromFile = async (): Promise<CommunityGoal | null> => {
    return await apiFetch('/community-goal');
};
export const saveCommunityGoalToFile = async (goal: CommunityGoal): Promise<void> => {
    await apiFetch('/community-goal', {
        method: 'POST',
        body: JSON.stringify(goal),
    });
};

// --- Community Claim "File" ---
export const getCommunityRewardClaimFromFile = async (): Promise<CommunityRewardClaim | null> => {
    return await apiFetch('/community-claim');
};
export const saveCommunityRewardClaimToFile = async (claim: CommunityRewardClaim | null): Promise<void> => {
    await apiFetch('/community-claim', {
        method: 'POST',
        body: JSON.stringify(claim),
    });
};

// --- System Config "File" ---
export const getSystemConfigFromFile = async (): Promise<SystemConfig> => {
    const config = await apiFetch('/system-config');
    // Provide a fallback to prevent app crash if worker is down on first load
    return config || { coinRewards: {}, platformFee: 0.1 };
};
export const saveSystemConfigToFile = async (config: SystemConfig): Promise<void> => {
    await apiFetch('/system-config', {
        method: 'POST',
        body: JSON.stringify(config),
    });
};

// --- Admin/Reset Functions ---
export const resetCommunityGoalDataInFile = async (): Promise<CommunityGoal> => {
    return await apiFetch('/community-goal/reset', { method: 'POST' });
};
