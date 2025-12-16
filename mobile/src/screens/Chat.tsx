import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import {
    subscribeToMessages,
    sendMessage,
    getMessageHistory,
    AblyMessage,
} from '../services/AblyService';
import {
    savePendingMessage,
    getPendingMessagesForReport,
    removePendingMessage,
    subscribeToNetworkChanges,
    isOnline,
    PendingMessage,
} from '../services/OfflineQueueService';

interface RouteParams {
    reportId: string;
    reportTitle: string;
    reportDate: string;
    reportStatus: string;
    reportColor: string;
    latitude?: number;
    longitude?: number;
}

interface MessageWithStatus extends AblyMessage {
    isCurrentUser: boolean;
    isPending?: boolean;
}

const Chat = () => {
    const navigation = useNavigation<any>();
    const route = useRoute();
    const { user } = useAuth();
    const params = route.params as RouteParams;

    const [messages, setMessages] = useState<MessageWithStatus[]>([]);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [isConnected, setIsConnected] = useState(true);
    const flatListRef = useRef<FlatList>(null);

    // Format location from coordinates
    const formatLocation = (lat?: number, lon?: number): string => {
        if (!lat || !lon) return 'Ubicación no disponible';

        const latDir = lat >= 0 ? 'N' : 'S';
        const lonDir = lon >= 0 ? 'E' : 'O';
        return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
    };

    // Load pending messages and merge with history
    const loadPendingMessages = async () => {
        const pending = await getPendingMessagesForReport(params.reportId);
        const pendingWithStatus: MessageWithStatus[] = pending.map(msg => ({
            id: msg.id,
            text: msg.text,
            userId: msg.userId,
            userName: msg.userName,
            timestamp: msg.timestamp,
            status: 'sending',
            isCurrentUser: true,
            isPending: true,
        }));

        return pendingWithStatus;
    };

    // Load message history and subscribe to new messages
    useEffect(() => {
        let unsubscribe: (() => void) | null = null;
        let networkUnsubscribe: (() => void) | null = null;

        const initializeChat = async () => {
            try {
                // Check connection status
                const online = await isOnline();
                setIsConnected(online);

                // Load message history
                const history = await getMessageHistory(params.reportId);
                const historyWithStatus = history.map((msg) => ({
                    ...msg,
                    isCurrentUser: user ? msg.userId === user.id : false,
                }));

                // Load pending messages
                const pendingMessages = await loadPendingMessages();

                // Merge history and pending messages
                setMessages([...historyWithStatus, ...pendingMessages]);
                setIsLoadingHistory(false);

                // Subscribe to new messages
                unsubscribe = subscribeToMessages(params.reportId, (newMessage) => {
                    const messageWithStatus: MessageWithStatus = {
                        ...newMessage,
                        isCurrentUser: user ? newMessage.userId === user.id : false,
                    };

                    // Add message only if it doesn't already exist (prevent duplicates)
                    setMessages((prev) => {
                        const exists = prev.some(msg => msg.id === newMessage.id);
                        if (exists) return prev;

                        // Remove pending message if this is the sent version
                        const pendingIndex = prev.findIndex(msg =>
                            msg.isPending &&
                            msg.text === newMessage.text &&
                            msg.userId === newMessage.userId
                        );

                        if (pendingIndex !== -1) {
                            const updated = [...prev];
                            updated.splice(pendingIndex, 1);
                            return [...updated, messageWithStatus];
                        }

                        return [...prev, messageWithStatus];
                    });

                    // Scroll to bottom when new message arrives
                    setTimeout(() => {
                        flatListRef.current?.scrollToEnd({ animated: true });
                    }, 100);
                });

                // Subscribe to network changes
                networkUnsubscribe = subscribeToNetworkChanges(async (connected) => {
                    setIsConnected(connected);

                    if (connected) {
                        // Reload pending messages to update UI
                        const pending = await loadPendingMessages();
                        setMessages(prev => {
                            // Remove old pending messages
                            const nonPending = prev.filter(msg => !msg.isPending);
                            return [...nonPending, ...pending];
                        });
                    }
                });
            } catch (error) {
                console.error('Error initializing chat:', error);
                setIsLoadingHistory(false);
            }
        };

        initializeChat();

        // Cleanup subscriptions on unmount
        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
            if (networkUnsubscribe) {
                networkUnsubscribe();
            }
        };
    }, [params.reportId, user]);

    // Send message
    const handleSendMessage = async () => {
        if (!inputText.trim() || !user || isSending) return;

        const messageText = inputText.trim();
        setInputText('');
        setIsSending(true);

        const messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const timestamp = Date.now();

        try {
            if (isConnected) {
                // Try to send immediately if online
                await sendMessage(params.reportId, {
                    text: messageText,
                    userId: user.id,
                    userName: `${user.nombre} ${user.apellido}`,
                });

                // Message will appear via the subscription callback
                setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: true });
                }, 200);
            } else {
                // Save to pending queue if offline
                const pendingMessage: PendingMessage = {
                    id: messageId,
                    reportId: params.reportId,
                    text: messageText,
                    userId: user.id,
                    userName: `${user.nombre} ${user.apellido}`,
                    timestamp,
                };

                await savePendingMessage(pendingMessage);

                // Add to UI as pending
                const pendingWithStatus: MessageWithStatus = {
                    id: messageId,
                    text: messageText,
                    userId: user.id,
                    userName: `${user.nombre} ${user.apellido}`,
                    timestamp,
                    status: 'sending',
                    isCurrentUser: true,
                    isPending: true,
                };

                setMessages(prev => [...prev, pendingWithStatus]);

                setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: true });
                }, 100);
            }
        } catch (error) {
            console.error('Error sending message:', error);

            // If sending failed, save as pending
            const pendingMessage: PendingMessage = {
                id: messageId,
                reportId: params.reportId,
                text: messageText,
                userId: user.id,
                userName: `${user.nombre} ${user.apellido}`,
                timestamp,
            };

            await savePendingMessage(pendingMessage);

            // Add to UI as pending
            const pendingWithStatus: MessageWithStatus = {
                id: messageId,
                text: messageText,
                userId: user.id,
                userName: `${user.nombre} ${user.apellido}`,
                timestamp,
                status: 'sending',
                isCurrentUser: true,
                isPending: true,
            };

            setMessages(prev => [...prev, pendingWithStatus]);
        } finally {
            setIsSending(false);
        }
    };

    // Format timestamp
    const formatTime = (timestamp: number): string => {
        const date = new Date(timestamp);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    // Render message status icon (WhatsApp-style checkmarks)
    const renderMessageStatus = (status: 'sending' | 'sent' | 'failed', isPending?: boolean) => {
        if (isPending || status === 'sending') {
            return (
                <View style={styles.pendingContainer}>
                    <Ionicons name="time-outline" size={14} color="rgba(255, 255, 255, 0.7)" />
                </View>
            );
        } else if (status === 'sent') {
            return (
                <View style={styles.checkmarksContainer}>
                    <Ionicons name="checkmark-done" size={16} color="rgba(255, 255, 255, 0.7)" />
                </View>
            );
        } else if (status === 'failed') {
            return <Ionicons name="alert-circle" size={16} color="#ff4444" />;
        }
        return null;
    };

    // Render message item
    const renderMessage = ({ item }: { item: MessageWithStatus }) => (
        <View
            style={[
                styles.messageContainer,
                item.isCurrentUser ? styles.currentUserMessage : styles.otherUserMessage,
            ]}
        >
            {!item.isCurrentUser && (
                <Text style={styles.messageSender}>{item.userName}</Text>
            )}
            <Text style={[
                styles.messageText,
                !item.isCurrentUser && styles.otherUserMessageText
            ]}>
                {item.text}
            </Text>
            {item.isPending && (
                <Text style={styles.pendingLabel}>Mensaje pendiente</Text>
            )}
            <View style={styles.messageFooter}>
                <Text style={[
                    styles.messageTime,
                    !item.isCurrentUser && styles.otherUserMessageTime
                ]}>
                    {formatTime(item.timestamp)}
                </Text>
                {item.isCurrentUser && renderMessageStatus(item.status, item.isPending)}
            </View>
        </View>
    );

    // Check if user is logged in
    const isLoggedIn = !!user;

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior="padding"
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Chat del Reporte</Text>
                {/* Connection indicator */}
                <View style={styles.connectionIndicator}>
                    <Ionicons
                        name={isConnected ? "wifi" : "wifi-outline"}
                        size={20}
                        color={isConnected ? "#4CAF50" : "#999"}
                    />
                </View>
            </View>

            {/* REPORT INFO CARD */}
            <View style={styles.reportCard}>
                <Text style={styles.reportTitle}>{params.reportTitle}</Text>

                <View style={styles.reportInfoRow}>
                    <Ionicons name="calendar-outline" size={16} color="#666" />
                    <Text style={styles.reportInfoText}>{params.reportDate}</Text>
                </View>

                <View style={styles.reportInfoRow}>
                    <Ionicons name="alert-circle-outline" size={16} color={params.reportColor} />
                    <Text style={[styles.reportInfoText, { color: params.reportColor }]}>
                        {params.reportStatus}
                    </Text>
                </View>

                <View style={styles.reportInfoRow}>
                    <Ionicons name="location-outline" size={16} color="#666" />
                    <Text style={styles.reportInfoText}>
                        {formatLocation(params.latitude, params.longitude)}
                    </Text>
                </View>
            </View>

            {/* MESSAGES LIST */}
            {isLoadingHistory ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4b545c" />
                    <Text style={styles.loadingText}>Cargando mensajes...</Text>
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.messagesList}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="chatbubbles-outline" size={60} color="#ccc" />
                            <Text style={styles.emptyText}>No hay mensajes aún</Text>
                            <Text style={styles.emptySubtext}>
                                {isLoggedIn
                                    ? 'Sé el primero en enviar un mensaje sobre este reporte'
                                    : 'Inicia sesión para enviar mensajes'}
                            </Text>
                        </View>
                    }
                />
            )}

            {/* MESSAGE INPUT BAR - Only show if user is logged in */}
            {isLoggedIn ? (
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Escribe un mensaje..."
                        placeholderTextColor="#999"
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                        maxLength={500}
                        editable={!isSending}
                    />
                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            (!inputText.trim() || isSending) && styles.sendButtonDisabled,
                        ]}
                        onPress={handleSendMessage}
                        disabled={!inputText.trim() || isSending}
                    >
                        {isSending ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Ionicons
                                name="send"
                                size={22}
                                color={inputText.trim() ? '#fff' : '#ccc'}
                            />
                        )}
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.guestNotice}>
                    <Ionicons name="lock-closed-outline" size={20} color="#666" />
                    <Text style={styles.guestNoticeText}>
                        Inicia sesión para enviar mensajes
                    </Text>
                </View>
            )}
        </KeyboardAvoidingView>
    );
};

export default Chat;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f3f3',
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingTop: 50,
        paddingBottom: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },

    backButton: {
        padding: 5,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
    },

    connectionIndicator: {
        width: 28,
        alignItems: 'flex-end',
    },

    reportCard: {
        backgroundColor: '#fff',
        padding: 15,
        marginHorizontal: 15,
        marginTop: 10,
        marginBottom: 10,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },

    reportTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 10,
        color: '#000',
    },

    reportInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 8,
    },

    reportInfoText: {
        fontSize: 14,
        color: '#666',
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: '#666',
    },

    messagesList: {
        paddingHorizontal: 15,
        paddingVertical: 10,
    },

    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 80,
    },

    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#999',
        marginTop: 15,
    },

    emptySubtext: {
        fontSize: 14,
        color: '#bbb',
        marginTop: 5,
        textAlign: 'center',
        paddingHorizontal: 40,
    },

    messageContainer: {
        maxWidth: '75%',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
    },

    currentUserMessage: {
        alignSelf: 'flex-end',
        backgroundColor: '#4b545c',
    },

    otherUserMessage: {
        alignSelf: 'flex-start',
        backgroundColor: '#fff',
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
    },

    messageSender: {
        fontSize: 12,
        fontWeight: '600',
        color: '#4b545c',
        marginBottom: 4,
    },

    messageText: {
        fontSize: 15,
        color: '#fff',
        lineHeight: 20,
    },

    otherUserMessageText: {
        color: '#333',
    },

    pendingLabel: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.8)',
        fontStyle: 'italic',
        marginTop: 2,
    },

    messageFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 4,
        gap: 4,
    },

    messageTime: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.7)',
    },

    otherUserMessageTime: {
        color: '#999',
    },

    checkmarksContainer: {
        marginLeft: 2,
    },

    pendingContainer: {
        marginLeft: 2,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        gap: 10,
    },

    input: {
        flex: 1,
        backgroundColor: '#f3f3f3',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 10,
        fontSize: 15,
        maxHeight: 100,
        color: '#000',
    },

    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#4b545c',
        justifyContent: 'center',
        alignItems: 'center',
    },

    sendButtonDisabled: {
        backgroundColor: '#e0e0e0',
    },

    guestNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        gap: 8,
    },

    guestNoticeText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
});
