import React, { useState, useMemo, useEffect } from 'react';
import { useTasks } from './TaskContext';
import { useAuth } from './AuthContext';
import { SocialPlatform, EngagementType, SystemConfig } from './types';
import { SOCIAL_PLATFORMS, PLATFORM_ENGAGEMENTS } from '../constants';
import { SocialPlatformIcon } from '../components/icons/IconMap';
import { getConfig } from '../pages/services/configService';

const CreateTaskPage: React.FC = () => {
    const { createTask } = useTasks();
    const { user, showNotification } = useAuth();
    const [platform, setPlatform] = useState<SocialPlatform>(SocialPlatform.Facebook);
    const [engagementType, setEngagementType] = useState<EngagementType>(PLATFORM_ENGAGEMENTS[SocialPlatform.Facebook][0]);
    const [url, setUrl] = useState('');
    const [quantity, setQuantity] = useState(10);
    const [isLoading, setIsLoading] = useState(false);
    const [appConfig, setAppConfig] = useState<SystemConfig | null>(null);

    useEffect(() => {
        const fetchConfig = async () => {
            const config = await getConfig();
            setAppConfig(config);
        };
        fetchConfig();
    }, []);

    useEffect(() => {
        // Reset engagement type when platform changes
        setEngagementType(PLATFORM_ENGAGEMENTS[platform][0]);
    }, [platform]);

    const availableEngagements = PLATFORM_ENGAGEMENTS[platform];

    const { costPerAction, totalCost } = useMemo(() => {
        if (!appConfig) return { costPerAction: 0, totalCost: 0 };
        const reward = appConfig.coinRewards[engagementType] || 0;
        const cost = Math.ceil(reward * (1 + appConfig.platformFee));
        return {
            costPerAction: cost,
            totalCost: cost * quantity,
        };
    }, [engagementType, quantity, appConfig]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            showNotification('Harap masukkan URL yang valid (dimulai dengan http:// atau https://).', 'error');
            setIsLoading(false);
            return;
        }

        const result = await createTask(platform, engagementType, url, quantity);
        if (result) {
            showNotification(result, 'error');
        } else {
            showNotification(`Tugas berhasil dibuat!`, 'success');
            setUrl('');
            setQuantity(10);
        }
        setIsLoading(false);
    };
    
    if (!appConfig) {
        return <div className="text-center p-10">Memuat konfigurasi...</div>;
    }

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-dark-card p-8 rounded-2xl shadow-lg border border-dark-surface">
                <h1 className="text-3xl font-extrabold text-white mb-2">Buat Tugas Baru</h1>
                <p className="text-gray-400 mb-8">Dapatkan engagement nyata dengan menawarkan koin kepada pengguna lain.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Platform Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Platform Media Sosial</label>
                        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                            {SOCIAL_PLATFORMS.map(p => (
                                <button key={p} type="button" onClick={() => setPlatform(p)} className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-300 ${platform === p ? 'border-brand-primary bg-brand-primary/10' : 'border-dark-surface bg-dark-surface/50 hover:border-brand-secondary/50'}`}>
                                    <SocialPlatformIcon platform={p} className="w-8 h-8 mb-2" />
                                    <span className="text-sm font-semibold">{p}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Engagement Type Selection */}
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Jenis Engagement</label>
                        <select value={engagementType} onChange={e => setEngagementType(e.target.value as EngagementType)} className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary transition-all duration-300">
                            {availableEngagements.map((type: EngagementType) => (
                                <option key={type} value={type}>{type} (Hadiah: {appConfig.coinRewards[type]} Koin)</option>
                            ))}
                        </select>
                    </div>

                    {/* URL Input */}
                    <div>
                        <label htmlFor="url" className="block text-sm font-medium text-gray-300 mb-2">URL Konten</label>
                        <input type="url" id="url" value={url} onChange={e => setUrl(e.target.value)} required placeholder="https://..." className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary transition-all duration-300" />
                    </div>

                    {/* Quantity Input */}
                    <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-gray-300 mb-2">Kuantitas (Jumlah aksi yang diinginkan)</label>
                        <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" required className="w-full bg-dark-surface border-dark-surface rounded-md p-3 focus:ring-brand-primary focus:border-brand-primary transition-all duration-300" />
                    </div>
                    
                    {/* Cost Summary */}
                    <div className="bg-dark-surface/50 p-4 rounded-lg border border-dark-surface text-center transition-all duration-300">
                        <p className="text-gray-400">Biaya per aksi: {costPerAction} koin (Termasuk {appConfig.platformFee * 100}% biaya platform)</p>
                        <p className="text-xl font-bold text-white mt-1">Total Biaya: <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">{totalCost.toLocaleString('id-ID')}</span> koin</p>
                        <p className="text-xs text-gray-500 mt-2">Saldo Anda saat ini: {user?.coins.toLocaleString('id-ID') || 0} koin</p>
                    </div>

                    {/* Submit Button */}
                    <button type="submit" disabled={!user || user.coins < totalCost || isLoading} className="w-full py-3 px-4 font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg transition-all duration-300 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoading ? 'Memproses...' : 'Buat Tugas'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateTaskPage;
