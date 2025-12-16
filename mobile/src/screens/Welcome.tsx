import React from 'react';
import {
  ImageBackground,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const backgroundImage = require('../../assets/Alas_Background.png');
const logoImage = require('../../assets/Logo_alas.png');

const Welcome = () => {
  const navigation = useNavigation<any>();

  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>

        {/* LOGO Y TEXTOS */}
        <View style={styles.logoContainer}>
          <Image source={logoImage} style={styles.logo} resizeMode="contain" />
          <Text style={styles.appTitle}>Alas Chiquitanas</Text>
          <Text style={styles.appSubtitle}>Información que salva vidas</Text>
        </View>

        {/* TARJETA */}
        <View style={styles.card}>

          {/* Iniciar Sesión */}
          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.cardButtonText}>Iniciar Sesión</Text>
          </TouchableOpacity>

          {/* Invitado */}
          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => navigation.navigate('HomeTabs')}
          >
            <Text style={styles.cardButtonText}>Continuar como Invitado</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 70,
    paddingTop: 80,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },
  appTitle: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 40,
    color: '#fff',
    textAlign: 'center',
  },
  appSubtitle: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 20,
    color: '#fff',
    textAlign: 'center',
    marginTop: 6,
  },

  card: {
    width: '90%',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },

  cardButton: {
    width: '100%',
    backgroundColor: '#4b545c',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  cardButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
