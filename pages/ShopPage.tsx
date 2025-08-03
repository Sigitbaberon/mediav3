

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SHOP_ITEMS } from '../constants';
import { ShopItem } from '../contexts/types';
import { ShopIcon, CoinIcon } from '../components/icons/GenericIcons';

const ShopItemCard: React.FC<{ item: ShopItem }> = ({ item }) => {
    const { user, purchaseShopItem, showNotification } = useAuth();

    const handlePurchase = async () => {
        const error = await purchaseShopItem(item.id);
        if (error) {
            showNotification(error, 'error');
        }
    };

    const hasItem = user?.inventory.some(invItem => invItem.id === item.id);
    const canAfford = user && user.coins >= item.price;

    return (
        <div className="bg-dark-card border border-dark-surface rounded-xl p-6 flex flex-col h-full shadow-lg hover:border-brand-primary/50 transition-all duration-300">
            <div className="text-5xl mb-4">{item.icon}</div>
            <h3 className="text-xl font-bold text-white">{item.name}</h3>
            <p className="text-gray-400 text-sm flex-grow mb-4">{item.description}</p>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 font-bold text-lg text-accent-gold">
                    <CoinIcon className="w-6 h-6" />
                    {item.price.toLocaleString('id-ID')}
                </div>
            </div>
            <button
                onClick={handlePurchase}
                disabled={hasItem || !canAfford}
                className="w-full mt-auto py-2.5 px-4 font-bold text-white rounded-lg transition-all duration-300 bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-600 disabled:from-gray-600"
            >
                {hasItem ? 'Sudah Dimiliki' : !canAfford ? 'Koin Tidak Cukup' : 'Beli Sekarang'}
            </button>
        </div>
    );
};

const ShopPage: React.FC = () => {
    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <ShopIcon className="w-10 h-10 text-brand-primary" />
                <div>
                    <h1 className="text-3xl font-extrabold text-white">Toko Premium</h1>
                    <p className="text-gray-400 mt-1">Gunakan koin Anda untuk mendapatkan item eksklusif dan tingkatkan status Anda!</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {SHOP_ITEMS.map(item => (
                    <ShopItemCard key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
};

export default ShopPage;