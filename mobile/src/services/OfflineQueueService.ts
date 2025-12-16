import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { sendMessage, AblyMessage } from './AblyService';

const PENDING_MESSAGES_KEY = '@pending_messages';

export interface PendingMessage {
    id: string;
    reportId: string;
    text: string;
    userId: string;
    userName: string;
    timestamp: number;
}

// Save a pending message to local storage
export const savePendingMessage = async (message: PendingMessage): Promise<void> => {
    try {
        const existingMessages = await getPendingMessages();
        const updatedMessages = [...existingMessages, message];
        await AsyncStorage.setItem(PENDING_MESSAGES_KEY, JSON.stringify(updatedMessages));
    } catch (error) {
        console.error('Error saving pending message:', error);
    }
};

// Get all pending messages from local storage
export const getPendingMessages = async (): Promise<PendingMessage[]> => {
    try {
        const messagesJson = await AsyncStorage.getItem(PENDING_MESSAGES_KEY);
        return messagesJson ? JSON.parse(messagesJson) : [];
    } catch (error) {
        console.error('Error getting pending messages:', error);
        return [];
    }
};

// Remove a pending message after it's been sent
export const removePendingMessage = async (messageId: string): Promise<void> => {
    try {
        const existingMessages = await getPendingMessages();
        const updatedMessages = existingMessages.filter(msg => msg.id !== messageId);
        await AsyncStorage.setItem(PENDING_MESSAGES_KEY, JSON.stringify(updatedMessages));
    } catch (error) {
        console.error('Error removing pending message:', error);
    }
};

// Get pending messages for a specific report
export const getPendingMessagesForReport = async (reportId: string): Promise<PendingMessage[]> => {
    try {
        const allPending = await getPendingMessages();
        return allPending.filter(msg => msg.reportId === reportId);
    } catch (error) {
        console.error('Error getting pending messages for report:', error);
        return [];
    }
};

// Try to send all pending messages
export const sendPendingMessages = async (): Promise<void> => {
    try {
        const netInfo = await NetInfo.fetch();

        // Only try to send if we have internet
        if (!netInfo.isConnected) {
            console.log('No internet connection, skipping pending messages');
            return;
        }

        const pendingMessages = await getPendingMessages();

        if (pendingMessages.length === 0) {
            return;
        }

        console.log(`Attempting to send ${pendingMessages.length} pending messages`);

        // Try to send each pending message
        for (const pendingMsg of pendingMessages) {
            try {
                await sendMessage(pendingMsg.reportId, {
                    text: pendingMsg.text,
                    userId: pendingMsg.userId,
                    userName: pendingMsg.userName,
                });

                // Remove from pending queue after successful send
                await removePendingMessage(pendingMsg.id);
                console.log(`Successfully sent pending message: ${pendingMsg.id}`);
            } catch (error) {
                console.error(`Failed to send pending message ${pendingMsg.id}:`, error);
                // Keep it in the queue to retry later
            }
        }
    } catch (error) {
        console.error('Error sending pending messages:', error);
    }
};

// Check if device is online
export const isOnline = async (): Promise<boolean> => {
    try {
        const netInfo = await NetInfo.fetch();
        return netInfo.isConnected ?? false;
    } catch (error) {
        console.error('Error checking online status:', error);
        return false;
    }
};

// Subscribe to network state changes and auto-send pending messages when online
export const subscribeToNetworkChanges = (callback: (isConnected: boolean) => void): (() => void) => {
    const unsubscribe = NetInfo.addEventListener(state => {
        const isConnected = state.isConnected ?? false;
        callback(isConnected);

        // Auto-send pending messages when connection is restored
        if (isConnected) {
            sendPendingMessages();
        }
    });

    return unsubscribe;
};
