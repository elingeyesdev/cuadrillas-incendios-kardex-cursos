import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface LogInSuccessfulProps {
    visible: boolean;
    userName: string;
    onComplete: () => void;
}

const LogInSuccessful: React.FC<LogInSuccessfulProps> = ({
    visible,
    userName,
    onComplete,
}) => {
    const scaleAnim = new Animated.Value(0);

    useEffect(() => {
        if (visible) {

            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }).start();

            const timer = setTimeout(() => {
                onComplete();
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [visible]);

    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <Animated.View
                    style={[
                        styles.modalContent,
                        {
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <View style={styles.iconContainer}>
                        <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
                    </View>

                    <Text style={styles.title}>Inicio de sesión exitoso</Text>
                    <Text style={styles.message}>
                        Bienvenido <Text style={styles.userName}>{userName}</Text>
                    </Text>
                </Animated.View>
            </View>
        </Modal>
    );
};

export default LogInSuccessful;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        width: '85%',
        maxWidth: 400,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    iconContainer: {
        marginBottom: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#333',
        marginBottom: 10,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 24,
    },
    userName: {
        fontWeight: '700',
        color: '#ff470a',
    },
});
