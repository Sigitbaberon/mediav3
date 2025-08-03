
import { Router, IRequest } from 'itty-router';
import { User, Task, Transaction, CommunityGoal, CommunityRewardClaim, SystemConfig, SocialPlatform, EngagementType } from '../contexts/types';

// These are copied from the frontend for default data generation.
const DEFAULT_COIN_REWARDS: Record<EngagementType, number> = {
  [EngagementType.Like]: 10,
  [EngagementType.Comment]: 25,
  [EngagementType.Share]: 20,
  [EngagementType.Follow]: 50,
  [EngagementType.Subscribe]: 50,
};
const DEFAULT_PLATFORM_FEE = 0.1; // 10%

// Helper to generate a new weekly goal
const generateNewGoal = (): CommunityGoal => {
    const now = new Date();
    const deadline = new Date(now.setDate(now.getDate() + 7)); // 7-day deadline
    return {
        id: `goal_${new Date().getTime()}`,
        title: 'Misi Komunitas Mingguan',
        description: 'Selesaikan tugas bersama untuk mendapatkan hadiah besar!',
        target: 1000,
        current: 0,
        reward: 1000,
        deadline: deadline.toISOString(),
        donations: [],
    }
};

// Initial tasks if the database is empty
const getInitialTasks = (): Task[] => ([
    { id: 'task_1', creatorId: 'user_abc', creatorUsername: 'KreatorKeren', creatorBadge: '👑', creatorAvatarId: 'avatar_2', platform: SocialPlatform.YouTube, engagementType: EngagementType.Subscribe, url: 'https://youtube.com', reward: 50, quantity: 10, completed: 3, totalCost: 550, boostedUntil: new Date(Date.now() + 3600000).toISOString() },
    { id: 'task_2', creatorId: 'user_def', creatorUsername: 'BintangInsta', creatorBadge: null, creatorAvatarId: 'avatar_3', platform: SocialPlatform.Instagram, engagementType: EngagementType.Like, url: 'https://instagram.com', reward: 10, quantity: 20, completed: 15, totalCost: 220 },
]);

// The KV Namespace binding. This must match the binding in your wrangler.toml or Cloudflare dashboard.
export interface Env {
	RAXNET_KV: any;
}

// Helper for JSON responses with CORS headers
const jsonResponse = (data: any, status = 200) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    return new Response(JSON.stringify(data), { status, headers });
};

const router = Router();

// Middleware to handle OPTIONS pre-flight requests for CORS
router.options('*', () => {
    return new Response(null, {
        status: 204, // Use 204 No Content for pre-flight
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
    });
});

// GET all data for a specific key
async function getData(env: Env, key: string, defaultValue: any) {
    let data = await env.RAXNET_KV.get(key, 'json');
    if (!data) {
        // If data doesn't exist, set it to default and return it
        await env.RAXNET_KV.put(key, JSON.stringify(defaultValue));
        return defaultValue;
    }
    // Specific check for community goal expiration
    if (key === 'communityGoal') {
        const goal = data as CommunityGoal;
        if (new Date(goal.deadline) < new Date()) {
            const newGoal = generateNewGoal();
            await env.RAXNET_KV.put('communityGoal', JSON.stringify(newGoal));
            await env.RAXNET_KV.put('communityRewardClaim', JSON.stringify(null)); // Reset claims too
            return newGoal;
        }
    }
    return data;
}

// --- API Routes ---

// USERS
router.get('/users', async (request: IRequest, env: Env) => {
    const users = await getData(env, 'users', {});
    return jsonResponse(users);
});
router.post('/users', async (request: IRequest, env: Env) => {
    const users = await request.json();
    await env.RAXNET_KV.put('users', JSON.stringify(users));
    return jsonResponse({ success: true });
});

// TASKS
router.get('/tasks', async (request: IRequest, env: Env) => {
    const tasks = await getData(env, 'tasks', getInitialTasks());
    return jsonResponse(tasks);
});
router.post('/tasks', async (request: IRequest, env: Env) => {
    const tasks = await request.json();
    await env.RAXNET_KV.put('tasks', JSON.stringify(tasks));
    return jsonResponse({ success: true });
});

// COMPLETED TASKS
router.get('/completed-tasks/:userId', async (request: IRequest, env: Env) => {
    const { userId } = request.params;
    const completedTasks = await getData(env, `completedTasks_${userId}`, []);
    return jsonResponse(completedTasks);
});
router.post('/completed-tasks/:userId', async (request: IRequest, env: Env) => {
    const { userId } = request.params;
    const taskIds = await request.json();
    await env.RAXNET_KV.put(`completedTasks_${userId}`, JSON.stringify(taskIds));
    return jsonResponse({ success: true });
});
router.delete('/completed-tasks/:userId', async (request: IRequest, env: Env) => {
    const { userId } = request.params;
    await env.RAXNET_KV.delete(`completedTasks_${userId}`);
    return jsonResponse({ success: true });
});

// TRANSACTIONS
router.get('/transactions/:userId', async (request: IRequest, env: Env) => {
    const { userId } = request.params;
    const transactions = await getData(env, `transactions_${userId}`, []);
    return jsonResponse(transactions);
});
router.post('/transactions', async (request: IRequest, env: Env) => {
    const transaction: Transaction = await request.json();
    const userTransactions = await getData(env, `transactions_${transaction.userId}`, []);
    const updatedTransactions = [transaction, ...userTransactions];
    await env.RAXNET_KV.put(`transactions_${transaction.userId}`, JSON.stringify(updatedTransactions));
    return jsonResponse({ success: true });
});
router.delete('/transactions/:userId', async (request: IRequest, env: Env) => {
    const { userId } = request.params;
    await env.RAXNET_KV.delete(`transactions_${userId}`);
    return jsonResponse({ success: true });
});

// COMMUNITY GOAL
router.get('/community-goal', async (request: IRequest, env: Env) => {
    const goal = await getData(env, 'communityGoal', generateNewGoal());
    return jsonResponse(goal);
});
router.post('/community-goal', async (request: IRequest, env: Env) => {
    const goal = await request.json();
    await env.RAXNET_KV.put('communityGoal', JSON.stringify(goal));
    return jsonResponse({ success: true });
});
router.post('/community-goal/reset', async (request: IRequest, env: Env) => {
    const newGoal = generateNewGoal();
    await env.RAXNET_KV.put('communityGoal', JSON.stringify(newGoal));
    await env.RAXNET_KV.put('communityRewardClaim', JSON.stringify(null));
    return jsonResponse(newGoal);
});

// COMMUNITY CLAIM
router.get('/community-claim', async (request: IRequest, env: Env) => {
    const claim = await getData(env, 'communityRewardClaim', null);
    return jsonResponse(claim);
});
router.post('/community-claim', async (request: IRequest, env: Env) => {
    const claim = await request.json();
    await env.RAXNET_KV.put('communityRewardClaim', JSON.stringify(claim));
    return jsonResponse({ success: true });
});

// SYSTEM CONFIG
router.get('/system-config', async (request: IRequest, env: Env) => {
    const config = await getData(env, 'systemConfig', {
        coinRewards: DEFAULT_COIN_REWARDS,
        platformFee: DEFAULT_PLATFORM_FEE,
    });
    return jsonResponse(config);
});
router.post('/system-config', async (request: IRequest, env: Env) => {
    const config = await request.json();
    await env.RAXNET_KV.put('systemConfig', JSON.stringify(config));
    return jsonResponse({ success: true });
});


// 404 for everything else
router.all('*', () => new Response('Not Found.', { status: 404 }));

export default {
	async fetch(request: Request, env: Env, ctx: any): Promise<Response> {
		return router.handle(request, env, ctx);
	},
};
