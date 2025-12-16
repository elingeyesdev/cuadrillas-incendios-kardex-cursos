import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import LogInSuccessful from '../components/LogInSuccesful';

const logoImage = require('../../assets/Logo_alas.png');

const Login = () => {
  const navigation = useNavigation<any>();
  const { login, user } = useAuth();

  // Estados
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [identifierError, setIdentifierError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleModalComplete = () => {
    setShowSuccessModal(false);
    navigation.navigate('HomeTabs');
  };

  const handleLogin = async () => {
    setIdentifierError('');
    setPasswordError('');

    let hasError = false;

    if (!identifier.trim()) {
      setIdentifierError('Este campo es obligatorio');
      hasError = true;
    }

    if (!password.trim()) {
      setPasswordError('Este campo es obligatorio');
      hasError = true;
    }

    if (hasError) return;

    setIsLoading(true);

    try {
      await login(identifier, password);
      // Show success modal immediately after successful login
      setShowSuccessModal(true);
    } catch (error: any) {
      Alert.alert(
        'Error de autenticación',
        error.message || 'No se pudo iniciar sesión. Intenta nuevamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* ← BOTÓN DE REGRESO */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('Welcome')}
      >
        <Ionicons name="chevron-back" size={30} color="#fff" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.innerContainer}>

          <Image source={logoImage} style={styles.logo} resizeMode="contain" />

          <Text style={styles.title}>INICIAR SESIÓN</Text>
          <Text style={styles.subtitle}>
            Gracias por tu compromiso. Inicia sesión aquí.
          </Text>

          <Text style={styles.label}>Correo:</Text>

          <TextInput
            style={[styles.input, identifierError ? styles.inputError : null]}
            placeholder="Por favor ingresa tu correo"
            placeholderTextColor="#C7C7C7"
            value={identifier}
            onChangeText={(text) => {
              setIdentifier(text);
              if (identifierError) setIdentifierError('');
            }}
            editable={!isLoading}
            autoCapitalize="none"
          />
          {identifierError ? <Text style={styles.errorText}>{identifierError}</Text> : null}

          <Text style={styles.label}>Contraseña:</Text>

          <TextInput
            style={[styles.input, passwordError ? styles.inputError : null]}
            placeholder="Por favor ingresa tu contraseña"
            placeholderTextColor="#C7C7C7"
            secureTextEntry
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError('');
            }}
            editable={!isLoading}
          />
          {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.inviteText}>Quieres continuar como invitado?</Text>

          <TouchableOpacity
            onPress={() => navigation.navigate('HomeTabs')}
            disabled={isLoading}
          >
            <Text style={styles.inviteButton}>Haz Click Aquí</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* SUCCESS MODAL */}
      <LogInSuccessful
        visible={showSuccessModal}
        userName={user?.nombre || ''}
        onComplete={handleModalComplete}
      />
    </View>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4b545c',
  },

  // ← BOTÓN BACK
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 5,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 80,
  },

  innerContainer: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginTop: 40,
  },

  logo: {
    width: 110,
    height: 110,
    marginBottom: 25,
  },

  title: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
    width: '80%',
  },

  label: {
    alignSelf: 'flex-start',
    color: '#fff',
    fontWeight: '600',
    marginBottom: 5,
    marginTop: 15,
  },

  input: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.8)',
    padding: 12,
    borderRadius: 8,
    color: '#000',
  },

  loginButton: {
    width: '100%',
    backgroundColor: '#007BFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },

  loginButtonDisabled: {
    opacity: 0.6,
  },

  loginButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  inviteText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 5,
  },

  inviteButton: {
    color: '#ffffffff',
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  inputError: {
    borderWidth: 2,
    borderColor: '#ff4444',
  },

  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
