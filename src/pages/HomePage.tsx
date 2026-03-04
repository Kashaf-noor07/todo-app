 
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { colors } from '../constants/colors';
import { Feather } from '@expo/vector-icons';

const HomePage = ({ navigation }: any) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
       
      <View style={styles.header}>
  
  <Text style={styles.appTitle}>taski</Text>
  <Image
    source={require('../assets/taski.jpg')}
    style={styles.logo}
    resizeMode="contain"
  />
</View>

      <View style={styles.content}>
  <View style={styles.iconContainer}>
    <Feather name="check-circle" size={80} color={colors.primary} />
  </View>
  <Text style={styles.welcomeText}>Start with taski</Text>
  <Text style={styles.subText}>
    Join us now and get your daily things right
  </Text>
</View>

    
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.loginButton]}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.registerButton]}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.registerText}>Register</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
 header: {
  paddingTop: 60,
  marginBottom: 40,
  flexDirection: 'row',      
  alignItems: 'center',      
  justifyContent: 'center',  
},
  appTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -80,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
    
  },
  subText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    paddingBottom: 50,
    gap: 16,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButton: {
    backgroundColor: colors.primary,
  },
  registerButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  loginText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  registerText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  iconContainer: {
  marginBottom: 30,
},
logo: {
  width: 42,    
  height: 45,
  
},
});

export default HomePage;