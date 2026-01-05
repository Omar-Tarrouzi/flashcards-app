import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const XpContext = createContext();

export function useXp() {
    return useContext(XpContext);
}

export const RANK_TIERS = [
    { id: 'NOVICE', name: 'Novice', minWeeklyXp: 0, color: '#888888' },
    { id: 'IRON', name: 'Iron', minWeeklyXp: 20, color: '#434343' },
    { id: 'BRONZE', name: 'Bronze', minWeeklyXp: 40, color: '#cd7f32' },
    { id: 'GOLD', name: 'Gold', minWeeklyXp: 60, color: '#FFD700' },
    { id: 'DIAMOND', name: 'Diamond', minWeeklyXp: 80, color: '#b9f2ff' },
];

export const DAILY_GOALS = [10, 20, 30, 50];

export function XpProvider({ children }) {
    const { user } = useAuth();

    const [weeklyXp, setWeeklyXp] = useState(0);
    const [totalXp, setTotalXp] = useState(0);
    const [dailyGoal, setDailyGoal] = useState(10);
    const [dailyProgress, setDailyProgress] = useState(0);
    const [streak, setStreak] = useState(0);
    const [lastActiveDate, setLastActiveDate] = useState(null);
    const [questsProgress, setQuestsProgress] = useState({});
    const [currentRank, setCurrentRank] = useState(RANK_TIERS[0]);

    useEffect(() => {
        if (user) {
            loadUserData();
        }
    }, [user]);

    useEffect(() => {
        updateRank();
    }, [weeklyXp]);

    const loadUserData = async () => {
        try {
            const storedData = await AsyncStorage.getItem(`xp_data_${user.uid}`);
            if (storedData) {
                const data = JSON.parse(storedData);
                const now = new Date();

                // Weekly Reset logic (simplified)
                const lastReset = data.lastReset ? new Date(data.lastReset) : new Date(0);
                if (isNewWeek(lastReset, now)) {
                    setWeeklyXp(0);
                    data.lastReset = now.toISOString();
                } else {
                    setWeeklyXp(data.weeklyXp || 0);
                }

                // Daily Reset logic
                const lastDaily = data.lastDailyReset ? new Date(data.lastDailyReset) : new Date(0);
                if (!isSameDay(lastDaily, now)) {
                    setDailyProgress(0);
                    data.lastDailyReset = now.toISOString();
                } else {
                    setDailyProgress(data.dailyProgress || 0);
                }

                setTotalXp(data.totalXp || 0);
                setDailyGoal(data.dailyGoal || 10);
                setStreak(data.streak || 0);
                setQuestsProgress(data.questsProgress || {});
                setLastActiveDate(data.lastActiveDate || null);
            }
        } catch (error) {
            console.error('Failed to load XP data', error);
        }
    };

    const saveData = async (newData) => {
        if (!user) return;
        try {
            const currentData = await AsyncStorage.getItem(`xp_data_${user.uid}`);
            const parsed = currentData ? JSON.parse(currentData) : {};
            const merged = { ...parsed, ...newData };
            await AsyncStorage.setItem(`xp_data_${user.uid}`, JSON.stringify(merged));
        } catch (error) {
            console.error('Failed to save XP data', error);
        }
    };

    const updateRank = () => {
        let newRank = RANK_TIERS[0];
        for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
            if (weeklyXp >= RANK_TIERS[i].minWeeklyXp) {
                newRank = RANK_TIERS[i];
                break;
            }
        }
        setCurrentRank(newRank);
    };

    const addXp = (amount) => {
        const now = new Date();
        const newWeekly = weeklyXp + amount;
        const newTotal = totalXp + amount;
        const newDaily = dailyProgress + amount;

        setWeeklyXp(newWeekly);
        setTotalXp(newTotal);
        setDailyProgress(newDaily);
        setLastActiveDate(now.toISOString());

        saveData({
            weeklyXp: newWeekly,
            totalXp: newTotal,
            dailyProgress: newDaily,
            lastActiveDate: now.toISOString()
        });
    };

    const updateQuestProgress = (questId, value = 1, operation = 'ADD') => {
        const todayKey = new Date().toISOString().split('T')[0];
        const today = questsProgress[todayKey] || {};
        const current = today[questId] || 0;
        let next = current;

        if (operation === 'ADD') next += value;
        if (operation === 'SET') next = value;
        if (operation === 'MAX') next = Math.max(current, value);

        if (next !== current) {
            const newQuests = { ...questsProgress, [todayKey]: { ...today, [questId]: next } };
            setQuestsProgress(newQuests);
            saveData({ questsProgress: newQuests });
        }
    };

    const resetProgress = async () => {
        const now = new Date().toISOString();
        setWeeklyXp(0);
        setTotalXp(0);
        setDailyProgress(0);
        setStreak(0);
        setQuestsProgress({});
        setCurrentRank(RANK_TIERS[0]);
        await saveData({
            weeklyXp: 0,
            totalXp: 0,
            dailyProgress: 0,
            streak: 0,
            questsProgress: {},
            lastReset: now,
            lastDailyReset: now
        });
    };

    function isNewWeek(last, now) {
        const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;
        return (now.getTime() - last.getTime()) > ONE_WEEK;
    }

    function isSameDay(d1, d2) {
        return d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate();
    }

    return (
        <XpContext.Provider value={{
            weeklyXp, totalXp, dailyGoal, setDailyGoal,
            dailyProgress, streak, currentRank, addXp,
            updateQuestProgress, questsProgress, RANK_TIERS, resetProgress
        }}>
            {children}
        </XpContext.Provider>
    );
}
