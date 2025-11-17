import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';


const ProfileScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
const [wishlistCount, setWishlistCount] = useState<number>(0);

 useEffect(() => {
  loadUser();
  loadWishlistCount();
}, []);

useEffect(() => {
  const unsubscribe = navigation.addListener('focus', () => {
    loadUser();
    loadWishlistCount();
  });

  return unsubscribe;
}, [navigation]);

const loadWishlistCount = async () => {
  try {
    const wishlist = await apiClient.getWishlist(); // number[]
    setWishlistCount(wishlist.length);
  } catch (err) {
    console.error("Failed to load wishlist count:", err);
  }
};

  const loadUser = async () => {
    const userData = await apiClient.getCurrentUser();
    setUser(userData);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await apiClient.logout();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const menuItems = [
    { icon: 'account-outline', title: 'Edit Profile', screen: null, color: COLORS.primary },
    { icon: 'map-marker-outline', title: 'My Addresses', screen: 'Address', color: COLORS.secondary },
    { icon: 'heart-outline', title: 'Wishlist', screen: 'Wishlist', color: COLORS.error },
    { icon: 'help-circle-outline', title: 'Help & Support', screen: null, color: COLORS.info },
    { icon: 'information-outline', title: 'About Us', screen: null, color: COLORS.success },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
          </View>
          <View style={styles.editIconContainer}>
            <Icon name="camera" size={16} color={COLORS.white} />
          </View>
        </View>
        
        <Text style={styles.userName}>{user?.name || 'Guest User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'email@example.com'}</Text>
        <View style={styles.phoneContainer}>
          <Icon name="phone" size={14} color={COLORS.textSecondary} />
          <Text style={styles.userPhone}>{user?.phone || '+91 XXXXXXXXXX'}</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Icon name="package-variant" size={24} color={COLORS.primary} />
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="heart" size={24} color={COLORS.error} />
         <Text style={styles.statNumber}>{wishlistCount}</Text>

          <Text style={styles.statLabel}>Wishlist</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="map-marker" size={24} color={COLORS.secondary} />
          <Text style={styles.statNumber}>3</Text>
          <Text style={styles.statLabel}>Addresses</Text>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        <Text style={styles.menuTitle}>Account Settings</Text>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => item.screen && navigation.navigate(item.screen)}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: item.color + '20' }]}>
              <Icon name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.menuText}>{item.title}</Text>
            <Icon name="chevron-right" size={22} color={COLORS.textLight} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Icon name="logout" size={20} color={COLORS.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* App Version */}
      <Text style={styles.versionText}>Version 1.0.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
  },
  profileHeader: {
    backgroundColor: COLORS.white,
    alignItems: 'center',
    padding: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  editIconContainer: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  userName: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userPhone: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.sm,
  },
  statNumber: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  statLabel: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  menuContainer: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  menuTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  menuText: {
    flex: 1,
    fontSize: FONTS.body,
    color: COLORS.text,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    margin: SPACING.md,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  logoutText: {
    fontSize: FONTS.body,
    color: COLORS.error,
    fontWeight: 'bold',
    marginLeft: SPACING.xs,
  },
  versionText: {
    textAlign: 'center',
    fontSize: FONTS.small,
    color: COLORS.textLight,
    paddingVertical: SPACING.lg,
  },
});

export default ProfileScreen;