import { SystemConfig } from '../../contexts/types';
import { getSystemConfigFromFile, saveSystemConfigToFile } from './fileDatabaseService';

// Function to get the current configuration
export const getConfig = async (): Promise<SystemConfig> => {
    return await getSystemConfigFromFile();
};

// Function to save the configuration
export const saveConfig = async (newConfig: SystemConfig): Promise<void> => {
    await saveSystemConfigToFile(newConfig);
};
