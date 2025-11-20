import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Product } from '../types';
import axiosInstance, { BASE_URL } from "../api/axiosInstance";

import { useFocusEffect } from '@react-navigation/native';

const WishlistScreen = ({ navigation }: any) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);


  const loadWishlist = useCallback(async () => {
    setLoading(true);
    try {
      // The getWishlist endpoint should return the full product objects.
      const wishlistProducts: Product[] = await apiClient.getWishlist();
      setProducts(wishlistProducts || []);
    } catch (error) {
      console.error("Error loading wishlist:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWishlist();
    }, [loadWishlist])
  );

  const renderProduct = ({ item }: { item: Product }) => {
  const variant = item.defaultVariant;

  if (!variant) return null;

  const baseUrl = axiosInstance.defaults.baseURL;

  // Safe Image Fix
  let imageUrl = "https://via.placeholder.com/300";

  if (variant.images?.length > 0) {
    let fileName = variant.images[0];

    if (fileName.startsWith("http")) {
      imageUrl = fileName;
    } else {
      fileName = fileName.replace("/uploads/", "");
      imageUrl = `${baseUrl}/file/download/${fileName}`;
    }
  }

  const discount = variant.mrp
    ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() =>
        navigation.navigate("ProductDetail", { productId: Number(item.id) })
      }
    >
      <Image source={{ uri: imageUrl }} style={styles.productImage} />

      {discount > 0 && (
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{discount}% OFF</Text>
        </View>
      )}

      {/* Wishlist Button */}
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={async () => {
          await apiClient.toggleWishlist(String(item.id));
          loadWishlist(); // reload updated list
        }}
      >
        <Icon
          name="heart"
          size={20}
          color={COLORS.error}
        />
      </TouchableOpacity>

      {/* Product Info */}
      <View style={styles.productInfo}>
        <Text numberOfLines={2} style={styles.productName}>
          {item.name}
        </Text>

        <View style={styles.ratingContainer}>
          <Icon name="star" size={14} color={COLORS.warning} />
          <Text style={styles.rating}>{variant.rating}</Text>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.price}>₹{variant.price}</Text>
          <Text style={styles.originalPrice}>₹{variant.mrp}</Text>
        </View>

        <Text style={styles.unit}>{variant.variantName}</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={async () => {
            if (!variant) return;
            try {
              const currentUser = await apiClient.getCurrentUser();
              if (!currentUser) {
                Alert.alert("Please login first");
                return;
              }
              // Use the more specific addToCart function
              await apiClient.addToCart(Number(item.id), Number(variant.id), 1);
              Alert.alert("Success", "Product added to cart!");
            } catch (err) {
              console.error("Failed to add to cart from wishlist:", err);
              Alert.alert("Error", "Could not add product to cart.");
            }
          }}
        >
          <Icon name="cart-outline" size={16} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (products.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>❤️</Text>
        <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
        <Text style={styles.emptyText}>
          Save your favorite products here
        </Text>
        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.browseButtonText}>Browse Products</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.sm,
  },
  row: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    marginBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.small,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 140,
    backgroundColor: COLORS.backgroundGray,
  },
  discountBadge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  favoriteButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 32,
    height: 32,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  productInfo: {
    padding: SPACING.sm,
  },
  productName: {
    fontSize: FONTS.small,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
    height: 32,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rating: {
    fontSize: FONTS.tiny,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  price: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: 4,
  },
  originalPrice: {
    fontSize: FONTS.small,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  unit: {
    fontSize: FONTS.tiny,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 6,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: FONTS.small,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  browseButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: SIZES.radius,
  },
  browseButtonText: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});

export default WishlistScreen;