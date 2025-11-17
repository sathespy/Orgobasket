import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Order, Address } from '../types';


const ProfileScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
<<<<<<< HEAD
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ orders: 0, wishlist: 0, addresses: 0 });

  useEffect(() => {
    // Refreshes data every time the screen is focused
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });

    return unsubscribe;
  }, []);
=======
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
>>>>>>> b8ab0ebf55c6e077f625dcdc44bb5b576aad5df1

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel for better performance
      const [userData, ordersData, wishlistData, addressesData] = await Promise.all([
        apiClient.getCurrentUser(),
        apiClient.getOrders(),
        apiClient.getWishlist(),
        apiClient.getAddresses(),
      ]);

      setUser(userData);
      setStats({
        orders: ordersData.length,
        wishlist: wishlistData.length,
        addresses: addressesData.length,
      });

    } catch (error) {
      console.error("Failed to load profile data:", error);
      Alert.alert("Error", "Could not load your profile. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.logout();
            // Replace the current navigation state with the Auth stack
            navigation.replace('Auth'); 
          } catch (error) {
            console.error("Logout failed:", error);
            Alert.alert("Error", "Logout failed. Please try again.");
          }
        },
      },
    ]);
  };

  const menuItems = [
    { icon: 'account-cog-outline', title: 'Account Settings', screen: 'Account', color: COLORS.primary }, // Navigate to the new Account screen
    { icon: 'map-marker-outline', title: 'My Addresses', screen: 'Address', color: COLORS.secondary },
    { icon: 'heart-outline', title: 'My Wishlist', screen: 'Wishlist', color: COLORS.error },
    { icon: 'package-variant-closed', title: 'My Orders', screen: 'Orders', color: COLORS.info },
    { icon: 'shield-check-outline', title: 'Privacy Policy', screen: 'PrivacyPolicy', color: COLORS.success }, // Example screen
    { icon: 'help-circle-outline', title: 'Help & Support', screen: 'Support', color: COLORS.warning }, // Example screen
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'G'}</Text>
          </View>
        </View>
        
        <Text style={styles.userName}>{user?.name || 'Guest User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'email@example.com'}</Text>
        {user?.phone && (
          <View style={styles.phoneContainer}>
            <Icon name="phone" size={14} color={COLORS.textSecondary} />
            <Text style={styles.userPhone}>{user.phone}</Text>
          </View>
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statCard} onPress={() => navigation.navigate('Orders')}>
          <Icon name="package-variant-closed" size={24} color={COLORS.primary} />
          <Text style={styles.statNumber}>{stats.orders}</Text>
          <Text style={styles.statLabel}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statCard} onPress={() => navigation.navigate('Wishlist')}>
          <Icon name="heart" size={24} color={COLORS.error} />
<<<<<<< HEAD
          <Text style={styles.statNumber}>{stats.wishlist}</Text>
=======
         <Text style={styles.statNumber}>{wishlistCount}</Text>

>>>>>>> b8ab0ebf55c6e077f625dcdc44bb5b576aad5df1
          <Text style={styles.statLabel}>Wishlist</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statCard} onPress={() => navigation.navigate('Address')}>
          <Icon name="map-marker" size={24} color={COLORS.secondary} />
          <Text style={styles.statNumber}>{stats.addresses}</Text>
          <Text style={styles.statLabel}>Addresses</Text>
        </TouchableOpacity>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.menuItem, index === menuItems.length - 1 && { borderBottomWidth: 0 }]}
            onPress={() => {
              if (item.screen) {
                navigation.navigate(item.screen);
              } else {
                Alert.alert("Coming Soon", "This feature is under development.");
              }
            }}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: item.color + '20' }]}>
              <Icon name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.menuText}>{item.title}</Text>
            <Icon name="chevron-right" size={24} color={COLORS.textLight} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Icon name="logout" size={22} color={COLORS.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* App Version */}
      <Text style={styles.versionText}>v1.0.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
  },
  profileHeader: {
    backgroundColor: COLORS.white,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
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
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
    justifyContent: 'space-around',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.sm,
  },
  statNumber: {
    fontSize: FONTS.h4,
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
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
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
    backgroundColor: COLORS.error + '15',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: FONTS.body,
    color: COLORS.error,
    fontWeight: 'bold',
    marginLeft: SPACING.sm,
  },
  versionText: {
    textAlign: 'center',
    fontSize: FONTS.small,
    color: COLORS.textLight,
    marginVertical: SPACING.xl,
  },
});

export default ProfileScreen;