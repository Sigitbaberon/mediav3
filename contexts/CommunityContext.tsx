import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { CommunityGoal, CommunityRewardClaim, TransactionType } from './types';
import { useAuth } from './AuthContext';
import { getCommunityGoalFromFile, saveCommunityGoalToFile, getCommunityRewardClaimFromFile, saveCommunityRewardClaimToFile, resetCommunityGoalDataInFile } from '../pages/services/fileDatabaseService';

interface CommunityContextType {
  goal: CommunityGoal | null;
  isCompleted: boolean;
  isClaimed: boolean;
  incrementCommunityProgress: () => Promise<void>;
  claimReward: () => Promise<void>;
  donateToGoal: (amount: number) => Promise<void>;
  // Admin functions
  setCommunityGoalForAdmin: (newGoal: CommunityGoal) => Promise<void>;
  resetCommunityGoalForAdmin: () => Promise<void>;
}

const CommunityContext = createContext<CommunityContextType | null>(null);

export const CommunityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, updateCoinsBy, showNotification } = useAuth();
    const [goal, setGoal] = useState<CommunityGoal | null>(null);
    const [claim, setClaim] = useState<CommunityRewardClaim | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadCommunityData = async () => {
            setIsLoading(true);
            const [fetchedGoal, fetchedClaim] = await Promise.all([
                getCommunityGoalFromFile(),
                getCommunityRewardClaimFromFile()
            ]);
            setGoal(fetchedGoal);
            setClaim(fetchedClaim);
            setIsLoading(false);
        };
        // AuthProvider must load first
        if (user !== undefined) {
          loadCommunityData();
        }
    }, [user]);

    const isCompleted = goal ? goal.current >= goal.target : false;
    const isClaimed = isCompleted && user && claim ? claim.goalId === goal.id && claim.claimedBy.includes(user.id) : false;

    const incrementCommunityProgress = useCallback(async () => {
        if (!goal || goal.current >= goal.target) return;
        
        const updatedGoal = { ...goal, current: goal.current + 1 };
        setGoal(updatedGoal); // Optimistic update
        await saveCommunityGoalToFile(updatedGoal);
    }, [goal]);

    const claimReward = useCallback(async () => {
        if (!user || !goal || !isCompleted || isClaimed) return;

        await updateCoinsBy(goal.reward, TransactionType.COMMUNITY_GOAL_REWARD, `Hadiah dari Misi: ${goal.title}`);

        const newClaim: CommunityRewardClaim = claim && claim.goalId === goal.id 
            ? { ...claim, claimedBy: [...claim.claimedBy, user.id] }
            : { goalId: goal.id, claimedBy: [user.id] };
        
        setClaim(newClaim);
        await saveCommunityRewardClaimToFile(newClaim);
    }, [user, goal, isCompleted, isClaimed, updateCoinsBy, claim]);

    const donateToGoal = useCallback(async (amount: number) => {
        if (!user || !goal || user.coins < amount || amount <= 0 || isCompleted) {
            showNotification('Donasi gagal, periksa jumlah atau saldo koin Anda.', 'error');
            return;
        }

        await updateCoinsBy(-amount, TransactionType.COMMUNITY_DONATION, `Donasi untuk Misi Komunitas`);
        
        const contribution = Math.ceil(amount * 0.5); // 1 coin = 0.5 progress

        if (!goal) return;

        // Update donations list
        const existingDonationIndex = goal.donations.findIndex(d => d.userId === user.id);
        let newDonations = [...goal.donations];

        if (existingDonationIndex > -1) {
            newDonations[existingDonationIndex].amount += amount;
        } else {
            newDonations.push({ userId: user.id, username: user.username, amount });
        }

        const updatedGoal = { 
            ...goal, 
            current: goal.current + contribution,
            donations: newDonations
        };
        
        setGoal(updatedGoal); // Optimistic update
        await saveCommunityGoalToFile(updatedGoal);
        showNotification(`Terima kasih atas donasi ${amount} koin Anda!`, 'success')

    }, [user, goal, isCompleted, updateCoinsBy, showNotification]);
    
    // --- Admin Functions ---
    const setCommunityGoalForAdmin = useCallback(async (newGoal: CommunityGoal) => {
        if(user?.role !== 'developer') return;
        setGoal(newGoal);
        await saveCommunityGoalToFile(newGoal);
    }, [user]);

    const resetCommunityGoalForAdmin = useCallback(async () => {
        if(user?.role !== 'developer') return;
        const newGoal = await resetCommunityGoalDataInFile();
        setGoal(newGoal);
        setClaim(null);
    }, [user]);

    if (isLoading) {
        return null; // Don't render children until context is ready. AuthProvider handles the main loading screen.
    }

    return (
        <CommunityContext.Provider value={{ goal, isCompleted, isClaimed, incrementCommunityProgress, claimReward, donateToGoal, setCommunityGoalForAdmin, resetCommunityGoalForAdmin }}>
            {children}
        </CommunityContext.Provider>
    );
};


export const useCommunity = (): CommunityContextType => {
    const context = useContext(CommunityContext);
    if (!context) {
        throw new Error('useCommunity must be used within a CommunityProvider');
    }
    return context;
};