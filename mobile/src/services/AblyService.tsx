import * as Ably from 'ably';

// Initialize Ably client with your API key
const ABLY_API_KEY = 'lwFY6g.y043_g:u138TIhAxpOMnWAeOUgURwNvaReHXBMaJaq7o16EPLI';

// Create a singleton Ably client instance
let ablyClient: Ably.Realtime | null = null;

export const getAblyClient = (): Ably.Realtime => {
    if (!ablyClient) {
        ablyClient = new Ably.Realtime({
            key: ABLY_API_KEY,
            clientId: 'mobile-app-user', // Will be overridden per user
        });
    }
    return ablyClient;
};

// Get a channel for a specific fire report
export const getReportChannel = (reportId: string): Ably.RealtimeChannel => {
    const client = getAblyClient();
    return client.channels.get(`fire-report-${reportId}`);
};

// Message interface for type safety
export interface AblyMessage {
    id: string;
    text: string;
    userId: string;
    userName: string;
    timestamp: number;
    status: 'sending' | 'sent' | 'failed';
}

// Send a message to a specific report channel
export const sendMessage = async (
    reportId: string,
    message: Omit<AblyMessage, 'id' | 'timestamp' | 'status'>
): Promise<void> => {
    const channel = getReportChannel(reportId);

    const messageData: AblyMessage = {
        ...message,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        status: 'sent',
    };

    await channel.publish('chat-message', messageData);
};

// Subscribe to messages for a specific report
export const subscribeToMessages = (
    reportId: string,
    callback: (message: AblyMessage) => void
): (() => void) => {
    const channel = getReportChannel(reportId);

    const messageHandler = (message: Ably.Message) => {
        if (message.name === 'chat-message' && message.data) {
            callback(message.data as AblyMessage);
        }
    };

    channel.subscribe(messageHandler);

    // Return unsubscribe function
    return () => {
        channel.unsubscribe(messageHandler);
    };
};

// Get message history for a specific report
export const getMessageHistory = async (
    reportId: string,
    limit: number = 50
): Promise<AblyMessage[]> => {
    const channel = getReportChannel(reportId);

    try {
        const history = await channel.history({ limit });
        const messages: AblyMessage[] = [];

        history.items.forEach((message) => {
            if (message.name === 'chat-message' && message.data) {
                messages.push(message.data as AblyMessage);
            }
        });

        return messages.reverse(); // Oldest first
    } catch (error) {
        console.error('Error fetching message history:', error);
        return [];
    }
};

// Disconnect from Ably
export const disconnectAbly = (): void => {
    if (ablyClient) {
        ablyClient.close();
        ablyClient = null;
    }
};