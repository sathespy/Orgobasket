import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import apiClient from '../api/apiClient';
import { COLORS, FONTS, SIZES, SPACING, SHADOWS } from '../theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axiosInstance from '../api/axiosInstance';

type Offer = {
  id: number;
  productName: string;
  variantName: string;
  actualPrice: number;
  offerPrice: number;
  minCartValue: number;
  imageUrl?: string;
};

const SpecialOfferScreen = ({ navigation }: any) => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [offersData, cartData] = await Promise.all([
        apiClient.getSpecialOffers(),
        apiClient.getCart(),
      ]);
      setOffers(offersData);
      setCart(cartData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      Alert.alert('Error', 'Could not load offers and cart.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchData();
    });
    return unsubscribe;
  }, [navigation]);

  const totalCartValue = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const handleAddOfferProduct = async (offer: Offer) => {
    try {
      await apiClient.claimSpecialOffer(offer.id);
      Alert.alert(
        'Offer Claimed!',
        `You've claimed ${offer.productName} for ₹${offer.offerPrice}. It has been added to your cart.`,
        [{ text: 'OK', onPress: () => (navigation as any).navigate('Main', { screen: 'Cart' }) }]
      );
      fetchData(); // Refresh data to show updated cart value
    } catch (error: any) {
      console.error("Failed to claim offer:", error);
      Alert.alert('Error', error.response?.data?.message || 'Could not claim the offer.');
    }
  };

  const getViewUrl = (image?: string) => {
    if (!image) return 'https://via.placeholder.com/150';
    const baseUrl = axiosInstance.defaults.baseURL;
    const cleaned = image.replace(/^\/?uploads\//, '').trim();
    return `${baseUrl}/file/download/${cleaned}`;
  };

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" color={COLORS.primary} />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Special Offers 🎁</Text>
      </View>

      {offers.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>No active offers right now.</Text>
        </View>
      ) : (
        offers.map(offer => {
          const eligible = totalCartValue >= offer.minCartValue;
          return (
            <View key={offer.id} style={styles.offerCard}>
              <Image source={{ uri: getViewUrl(offer.imageUrl) }} style={styles.offerImage} />
              <View style={styles.offerDetails}>
                <Text style={styles.offerProductName}>{offer.productName}</Text>
                <Text style={styles.offerVariantName}>{offer.variantName}</Text>
                <View style={styles.priceContainer}>
                  <Text style={styles.offerPrice}>Offer Price: ₹{offer.offerPrice}</Text>
                  <Text style={styles.actualPrice}>₹{offer.actualPrice}</Text>
                </View>
                <Text style={styles.minCartText}>*Min. cart value: ₹{offer.minCartValue}</Text>

                {eligible ? (
                  <TouchableOpacity
                    style={styles.claimButton}
                    onPress={() => handleAddOfferProduct(offer)}>
                    <Text style={styles.claimButtonText}>Claim Offer</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.unlockText}>
                    Add ₹{offer.minCartValue - totalCartValue} more to unlock
                  </Text>
                )}
              </View>
            </View>
          );
        })
      )}

      <View style={styles.cartSummary}>
        <Text style={styles.cartTitle}>Your Cart Total</Text>
        <Text style={styles.cartTotalValue}>₹{totalCartValue.toFixed(2)}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: SPACING.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  title: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  emptyText: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
  },
  offerCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    margin: SPACING.md,
    ...SHADOWS.medium,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  offerImage: {
    width: 120,
    height: '100%',
    resizeMode: 'cover',
  },
  offerDetails: {
    flex: 1,
    padding: SPACING.md,
  },
  offerProductName: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  offerVariantName: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  offerPrice: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.success,
    marginRight: SPACING.sm,
  },
  actualPrice: {
    fontSize: FONTS.small,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  minCartText: {
    fontSize: FONTS.tiny,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  claimButton: {
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.sm,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  claimButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  unlockText: {
    fontSize: FONTS.small,
    color: COLORS.warning,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  cartSummary: {
    margin: SPACING.md,
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.small,
    alignItems: 'center',
  },
  cartTitle: {
    fontSize: FONTS.h4,
    color: COLORS.textSecondary,
  },
  cartTotalValue: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
});

export default SpecialOfferScreen;