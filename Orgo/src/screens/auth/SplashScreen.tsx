import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS, FONTS, SPACING } from '../../theme';

const SplashScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>🌿</Text>
        <Text style={styles.appName}>OrgoBasket</Text>
        <Text style={styles.tagline}>Fresh & Organic</Text>
      </View>
      
      <ActivityIndicator 
        size="large" 
        color={COLORS.primary} 
        style={styles.loader}
      />
      
      <Text style={styles.footer}>Delivering Health to Your Doorstep</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logo: {
    fontSize: 80,
    marginBottom: SPACING.md,
  },
  appName: {
    fontSize: FONTS.h1,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  tagline: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
  },
  loader: {
    marginTop: SPACING.xl,
  },
  footer: {
    position: 'absolute',
    bottom: SPACING.xl,
    fontSize: FONTS.small,
    color: COLORS.textLight,
  },
});

export default SplashScreen;