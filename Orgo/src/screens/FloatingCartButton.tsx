
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import apiClient from '../api/apiClient';
import { COLORS, SIZES, SHADOWS, SPACING, FONTS } from '../theme';

const FloatingCartButton = () => {
  const navigation = useNavigation();
  const [itemCount, setItemCount] = useState(0);

  // const fetchCartCount = async () => {
  //   try {
  //     const isAuthenticated = await apiClient.isAuthenticated();
  //     if (!isAuthenticated) {
  //       setItemCount(0);
  //       return;
  //     }
  //     const cartItems = await apiClient.getCart();
  //     const totalCount = (cartItems || []).reduce(
  //       (sum: number, item: any) => sum + item.quantity,
  //       0
  //     );
  //     setItemCount(totalCount);
  //   } catch (error) {
  //     console.error('Error fetching cart count:', error);
  //     setItemCount(0);
  //   }
  // };

  // // useFocusEffect is like useEffect but runs when the screen comes into focus
  // useFocusEffect(
  //   React.useCallback(() => {
  //     fetchCartCount();
  //     // Optional: Set up an interval to periodically refresh the count
  //     const interval = setInterval(fetchCartCount, 15000); // Refresh every 15 seconds
  //     return () => clearInterval(interval);
  //   }, [])
  // );

  if (itemCount === 0) {
    return null; // Don't show the button if the cart is empty
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
  style={styles.button}
  onPress={() => {
    console.log("🛒 View Cart Button Clicked!");

    console.log("📦 itemCount value:", itemCount);

    try {
      console.log("➡ Navigating to Cart screen...");
      (navigation as any).navigate('Cart');
      console.log("✅ Navigation triggered successfully.");
    } catch (error) {
      console.log("❌ Navigation Error:", error);
    }
  }}
>
  <View style={styles.iconContainer}>
    <Icon name="cart" size={24} color={COLORS.white} />
    {itemCount > 0 && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{itemCount}</Text>
      </View>
    )}
  </View>
  <Text style={styles.buttonText}>View Cart</Text>
</TouchableOpacity>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 50,
    ...SHADOWS.large,
    alignItems: 'center',
  },
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.error,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
    marginLeft: SPACING.sm,
  },
});

export default FloatingCartButton;
