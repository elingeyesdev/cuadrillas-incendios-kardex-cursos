import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/Api';

interface ChangePasswordModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
    visible,
    onClose,
    onSuccess,
}) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const resetForm = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const validatePassword = () => {
        if (!currentPassword.trim()) {
            Alert.alert('Error', 'Por favor ingresa tu contraseña actual');
            return false;
        }

        if (!newPassword.trim()) {
            Alert.alert('Error', 'Por favor ingresa una contraseña nueva');
            return false;
        }

        if (newPassword.length < 8) {
            Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres');
            return false;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden');
            return false;
        }

        return true;
    };

    const handleChangePassword = async () => {
        if (!validatePassword()) return;

        setIsLoading(true);

        try {
            await api.post('/cambiar-password', {
                current_password: currentPassword,
                new_password: newPassword,
                new_password_confirmation: confirmPassword,
            });

            Alert.alert(
                'Éxito',
                'Tu contraseña ha sido actualizada correctamente',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            resetForm();
                            onSuccess();
                        },
                    },
                ]
            );
        } catch (error: any) {
            const errorMessage =
                error.response?.data?.message ||
                'No se pudo cambiar la contraseña. Intenta nuevamente.';
            Alert.alert('Error', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Ionicons name="key" size={24} color="#fff" />
                        <Text style={styles.headerTitle}>Actualizar Contraseña</Text>
                    </View>

                    <ScrollView style={styles.content}>
                        {/* Current Password */}
                        <Text style={styles.label}>Contraseña Actual</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa tu contraseña actual"
                                placeholderTextColor="#999"
                                secureTextEntry={!showCurrentPassword}
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                editable={!isLoading}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                            >
                                <Ionicons
                                    name={showCurrentPassword ? 'eye-off' : 'eye'}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.helperText}>
                            Por seguridad, debes ingresar tu contraseña actual.
                        </Text>

                        {/* New Password */}
                        <Text style={styles.label}>Contraseña Nueva</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa tu nueva contraseña"
                                placeholderTextColor="#999"
                                secureTextEntry={!showNewPassword}
                                value={newPassword}
                                onChangeText={setNewPassword}
                                editable={!isLoading}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowNewPassword(!showNewPassword)}
                            >
                                <Ionicons
                                    name={showNewPassword ? 'eye-off' : 'eye'}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.helperText}>Mínimo 8 caracteres.</Text>

                        {/* Confirm Password */}
                        <Text style={styles.label}>Confirmar Contraseña Nueva</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Confirma tu nueva contraseña"
                                placeholderTextColor="#999"
                                secureTextEntry={!showConfirmPassword}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                editable={!isLoading}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                <Ionicons
                                    name={showConfirmPassword ? 'eye-off' : 'eye'}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.helperText}>
                            Debe ser idéntica a la contraseña nueva.
                        </Text>

                        {/* Security Tips */}
                        <View style={styles.tipsContainer}>
                            <View style={styles.tipsHeader}>
                                <Ionicons name="bulb" size={20} color="#fff" />
                                <Text style={styles.tipsTitle}>
                                    Consejos para una contraseña segura:
                                </Text>
                            </View>
                            <View style={styles.tipsList}>
                                <Text style={styles.tipItem}>• Usa al menos 8 caracteres</Text>
                                <Text style={styles.tipItem}>
                                    • Combina mayúsculas, minúsculas, números y símbolos
                                </Text>
                                <Text style={styles.tipItem}>
                                    • No uses información personal fácil de adivinar
                                </Text>
                                <Text style={styles.tipItem}>
                                    • No reutilices contraseñas antiguas
                                </Text>
                            </View>
                        </View>
                    </ScrollView>

                    {/* Footer Buttons */}
                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[styles.button, styles.successButton]}
                            onPress={handleChangePassword}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Ionicons name="checkmark" size={20} color="#fff" />
                                    <Text style={styles.buttonText}>Cambiar Contraseña</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.cancelButton]}
                            onPress={handleClose}
                            disabled={isLoading}
                        >
                            <Ionicons name="arrow-back" size={20} color="#fff" />
                            <Text style={styles.buttonText}>Volver</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default ChangePasswordModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: '#fff',
        borderRadius: 8,
        width: '90%',
        maxWidth: 500,
        maxHeight: '85%',
        overflow: 'hidden',
    },
    header: {
        backgroundColor: '#f39c12',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        gap: 10,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    content: {
        padding: 20,

    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        marginTop: 15,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffe6cc',
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#f39c12',
    },
    input: {
        flex: 1,
        padding: 12,
        fontSize: 14,
        color: '#333',
    },
    eyeButton: {
        padding: 12,
        paddingLeft: 0,
    },
    helperText: {
        fontSize: 12,
        color: '#666',
        marginTop: 5,
        fontStyle: 'italic',
    },
    tipsContainer: {
        backgroundColor: '#17a2b8',
        borderRadius: 4,
        marginTop: 20,
        overflow: 'hidden',
    },
    tipsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 8,
    },
    tipsTitle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    tipsList: {
        backgroundColor: '#fff',
        padding: 15,
    },
    tipItem: {
        fontSize: 13,
        color: '#17a2b8',
        marginBottom: 6,
        lineHeight: 20,
    },
    footer: {
        flexDirection: 'row',
        padding: 15,
        gap: 10,
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 4,
        gap: 8,
    },
    successButton: {
        backgroundColor: '#28a745',
    },
    cancelButton: {
        backgroundColor: '#6c757d',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
