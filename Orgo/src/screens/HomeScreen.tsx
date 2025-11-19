import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Product, Category, Banner, User } from '../types';
import axiosInstance, { BASE_URL } from "../api/axiosInstance";

import { useFocusEffect } from '@react-navigation/native';
import FloatingCartButton from '../screens/FloatingCartButton';
const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - SPACING.md * 2;

const HomeScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);


  useEffect(() => {
    loadData();
  }, []);


  useFocusEffect(
    useCallback(() => {
      const refreshWishlist = async () => {
        try {
          const wishlistIds = await apiClient.getWishlist();
          const wishSet = new Set(wishlistIds.map(id => Number(id)));
          setFeaturedProducts(prev =>
            prev.map(p => ({ ...p, isFavorite: wishSet.has(Number(p.id)) }))
          );
        } catch (err) {
          console.error("Failed to refresh wishlist:", err);
        }
      };
      refreshWishlist();
    }, [])
  );
  const loadData = async () => {
    setLoading(true);

    let bannersData: Banner[] = [];
    let categoriesData: Category[] = [];
    let productsData: Product[] = [];
    let userData: User | null = null;
    let wishlistIds: number[] = [];

    try {
      bannersData = await apiClient.getBanners();
      console.log("🔥 Banners from API:", bannersData);
    } catch (err) {
      console.error("Failed to load banners:", err);
    }

    try {
      categoriesData = await apiClient.getCategories();
    } catch (err) {
      console.error("Failed to load categories:", err);
    }

    try {
      productsData = await apiClient.getFeaturedProducts();
    } catch (err) {
      console.error("Failed to load featured products:", err);
    }

    try {
      userData = await apiClient.getCurrentUser();
    } catch (err) {
      console.error("Failed to load current user:", err);
    }

    // FIX HERE
    try {
      const wishlistProducts: Product[] = await apiClient.getWishlist();
      wishlistIds = wishlistProducts.map(p => Number(p.id)); //  ← FIXED
      const wishSet = new Set(wishlistIds);

      setFeaturedProducts(prev =>
        prev.map(p => ({ ...p, isFavorite: wishSet.has(Number(p.id)) }))
      );
    } catch (err) {
      console.error("Failed to load wishlist:", err);
    }

    // Update state
    console.log("📢 Setting banners now:", bannersData);
    setBanners(bannersData);            // << THIS WILL FINALLY RUN

    setCategories(categoriesData);

    const wishSet = new Set(wishlistIds.map(id => Number(id)));

    const productsWithFav = (productsData || []).map((p: Product) => ({
      ...p,
      isFavorite: wishSet.has(Number(p.id)),
    }));

    setFeaturedProducts(productsWithFav);
    setUser(userData);
    setCurrentUser(userData);

    setLoading(false);

    console.log("📢 banners state after set: ", bannersData);
  };


  const renderBanner = ({ item }: { item: Banner }) => {
    const baseUrl = axiosInstance.defaults.baseURL;

    // ---- IMAGE FIX ----
    let safeBanner = "https://via.placeholder.com/600";

    if (item.image) {
      let fileName = item.image;

      // Already full URL
      if (fileName.startsWith("http")) {
        safeBanner = fileName;
      }
      // "/uploads/abc.jpg" → "abc.jpg"
      else if (fileName.startsWith("/uploads/")) {
        fileName = fileName.replace("/uploads/", "");
        safeBanner = `${baseUrl}/file/download/${fileName}`;
      }
      // Just filename
      else {
        safeBanner = `${baseUrl}/file/download/${fileName}`;
      }
    }

    return (
      <TouchableOpacity
        style={styles.bannerContainer}
        onPress={() =>
          navigation.navigate("ProductList", {
            categoryId: item.redirectTo,
          })
        }
      >
        <Image
          source={{ uri: safeBanner }}
          style={styles.banner}
          resizeMode="cover"
          onError={() => console.log("❌ Banner failed:", safeBanner)}
          onLoad={() => console.log("✔ Banner loaded:", safeBanner)}
        />

        <View style={styles.bannerOverlay}>
          <Text style={styles.bannerTitle}>{item.title}</Text>
          <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
        </View>
      </TouchableOpacity>
    );
  };


  const renderCategory = ({ item }: { item: Category }) => {
    return (
      <TouchableOpacity
        style={styles.categoryCard}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate("ProductList", {
            categoryId: item.id,
            categoryName: item.name,
          })
        }
      >
        {/* Category Image */}
        <Image
          source={{ uri: item.image }}
          style={styles.categoryImage}
          resizeMode="cover"
        />

        {/* Dark Overlay */}
        <View style={styles.categoryOverlay}>
          <Text style={styles.categoryEmoji}>{item.icon}</Text>
          <Text style={styles.categoryName}>{item.name}</Text>
          <Text style={styles.categoryCount}>{item.productCount} items</Text>
        </View>
      </TouchableOpacity>
    );
  };




  const renderProduct = ({ item }: { item: Product }) => {
    const variant = item.defaultVariant;

    if (!variant) {
      console.log("❌ No defaultVariant found for product:", item);
      return null;
    }

    const baseUrl = axiosInstance.defaults.baseURL;

    // ---------- IMAGE FIX ----------
    let safeImage = "https://via.placeholder.com/400";

    if (variant.images?.length > 0) {
      let fileName = variant.images[0];

      // Full URL
      if (fileName.startsWith("http")) {
        safeImage = fileName;
      }
      // /uploads/abc.jpg → abc.jpg
      else if (fileName.startsWith("/uploads/")) {
        fileName = fileName.replace("/uploads/", "");
        safeImage = `${baseUrl}/file/download/${fileName}`;
      }
      // filename only
      else {
        safeImage = `${baseUrl}/file/download/${fileName}`;
      }
    }

    
    // ---------- DISCOUNT ----------
    const discount = variant.mrp
      ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
      : 0;

    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() => navigation.navigate("ProductDetail", { productId: item.id })}
      >
        {/* PRODUCT IMAGE */}
        <Image
          source={{ uri: safeImage }}
          style={styles.productImage}
          resizeMode="cover"
          onError={() => console.log("❌ Image failed:", safeImage)}
          onLoad={() => console.log("✔ Image loaded:", safeImage)}
        />

        {/* DISCOUNT BADGE */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        )}

        {/* WISHLIST */}
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={async () => {
            try {
              // optimistic update
              setFeaturedProducts(prev =>
                prev.map(p =>
                  p.id === item.id ? { ...p, isFavorite: !p.isFavorite } : p
                )
              );

              // Get current user (to debug URL)
              const user = await apiClient.getCurrentUser();

              // 🔥 DEBUG PRINTS — ADD THESE LINES
              console.log("👉 Toggling wishlist for product:", item.id);
              console.log("👉 User ID:", user?.id);
              console.log("👉 API Path:", `/api/user/${user?.id}/wishlist/toggle`);
              console.log(
                "🌐 Full URL:",
                axiosInstance.defaults.baseURL + `/api/user/${user?.id}/wishlist/toggle`
              );

              // actual API call
              await apiClient.toggleWishlist(String(item.id));

              // sync with backend
              const wishlistIds = await apiClient.getWishlist();
              const wishSet = new Set(wishlistIds.map(id => Number(id)));
              setFeaturedProducts(prev =>
                prev.map(p => ({ ...p, isFavorite: wishSet.has(Number(p.id)) }))
              );
            } catch (err) {
              console.error("Wishlist toggle failed:", err);

              // revert optimistic change
              setFeaturedProducts(prev =>
                prev.map(p =>
                  p.id === item.id ? { ...p, isFavorite: !p.isFavorite } : p
                )
              );
            }
          }}

        >
          <Icon
            name={item.isFavorite ? "heart" : "heart-outline"}
            size={20}
            color={item.isFavorite ? COLORS.error : COLORS.textSecondary}
          />
        </TouchableOpacity>

        {/* PRODUCT INFO */}
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          {/* RATING */}
          <View style={styles.ratingContainer}>
            <Icon name="star" size={14} color={COLORS.warning} />
            <Text style={styles.rating}>{variant.rating || 0}</Text>
          </View>

          {/* PRICE */}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>₹{variant.price}</Text>
            <Text style={styles.originalPrice}>₹{variant.mrp}</Text>
          </View>

          {/* UNIT */}
          <Text style={styles.unit}>{variant.variantName}</Text>

          {/* ADD TO CART */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={async () => {
              try {
                if (!currentUser) {
                  Alert.alert("Please login to add to cart");
                  return;
                }

                const userId = Number(currentUser.id);
                const productId = Number(item.id);
                const variantId = Number(variant.id);

                await apiClient.addToCart(userId, productId, variantId, 1);

                Alert.alert("Success", "Product added to cart");
                navigation.navigate("Cart");
              } catch (err) {
                console.error("Add to cart failed:", err);
                Alert.alert("Error", "Failed to add product to cart");
              }
            }}
          >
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

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
            Hello, {user && user.name ? user.name : 'Guest'}! 👋
          </Text>

          <Text style={styles.headerSubtitle}>What would you like today?</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('Search')}
          >
            <Icon name="magnify" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('Cart')}
          >
            <Icon name="cart-outline" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banners */}
        <FlatList
          data={banners}
          renderItem={renderBanner}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={BANNER_WIDTH + SPACING.md}
          decelerationRate="fast"
          contentContainerStyle={styles.bannersContainer}
        />

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("AllCategories", { categories })}
            >
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={categories}
            renderItem={renderCategory}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          />
        </View>

        {/* Featured Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Products 🔥</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("ProductList", {
                  products: featuredProducts,  // 👈 Full list already loaded
                  title: "Featured Products",
                })
              }
            >
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>

          </View>

          <FlatList
            data={featuredProducts}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderProduct}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.productsContainer}
            ListEmptyComponent={() => (
              <Text style={{ padding: 10, color: "gray" }}>
                No featured products found.
              </Text>
            )}
            onEndReached={() => console.log("➡️ Reached end of featured products")}
          />
        </View>

        {/* Promotional Banner */}
        <View style={styles.promoBanner}>
          <Text style={styles.promoEmoji}>🎉</Text>
          <View style={styles.promoContent}>
            <Text style={styles.promoTitle}>Special Offer!</Text>
            <Text style={styles.promoText}>
              Get 20% off on your first order
            </Text>
          </View>
          <TouchableOpacity style={styles.promoButton}>
            <Text style={styles.promoButtonText}>Shop Now</Text>
          </TouchableOpacity>
          <FloatingCartButton />
        </View>
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    ...SHADOWS.small,
  },
  greeting: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  bannersContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  bannerContainer: {
    width: BANNER_WIDTH,
    height: 160,
    marginRight: SPACING.md,
    borderRadius: SIZES.radiusMedium,
    overflow: 'hidden',
  },
  banner: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  bannerTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  bannerSubtitle: {
    fontSize: FONTS.small,
    color: COLORS.white,
    marginTop: 4,
  },
  section: {
    marginTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  seeAll: {
    fontSize: FONTS.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  categoriesContainer: {
    paddingHorizontal: SPACING.md,
  },
  categoryCard: {
    width: 100,
    height: 100,
    marginRight: SPACING.sm,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.xs,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: FONTS.tiny,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 2,
  },
  categoryCount: {
    fontSize: 10,
    color: COLORS.white,
  },
  productsContainer: {
    paddingHorizontal: SPACING.md,
  },
  productCard: {
    width: 160,
    marginRight: SPACING.sm,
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
  reviews: {
    fontSize: FONTS.tiny,
    color: COLORS.textLight,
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
    backgroundColor: COLORS.primary,
    paddingVertical: 6,
    borderRadius: 4,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: FONTS.small,
    fontWeight: '600',
    color: COLORS.white,
  },
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary + '20',
    margin: SPACING.md,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary,
  },
  promoEmoji: {
    fontSize: 32,
    marginRight: SPACING.sm,
  },
  promoContent: {
    flex: 1,
  },
  promoTitle: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  promoText: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  promoButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SIZES.radius,
  },
  promoButtonText: {
    fontSize: FONTS.small,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});

export default HomeScreen;