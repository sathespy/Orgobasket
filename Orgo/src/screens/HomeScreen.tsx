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
  Modal,
} from 'react-native';
import TextTicker from 'react-native-text-ticker'; // This import is correct
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Product, Category, Banner, User } from '../types';
import axiosInstance, { BASE_URL } from "../api/axiosInstance";


import FloatingCartButton from './FloatingCartButton';
import { useFocusEffect } from '@react-navigation/native';
import { Alert } from 'react-native';




const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - SPACING.md * 2;

// Type for Special Offer
type SpecialOffer = {
  id: number;
  product: {
    name: string; // This will be the formatted name
    image: string;
  };
  offerPrice: number;
  actualPrice: number;
  minCartValue: number;
};



const HomeScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<SpecialOffer | null>(null);




  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
  setLoading(true);

  let bannersData: Banner[] = [];
  let categoriesData: Category[] = [];
  let productsData: Product[] = [];
  let userData: User | null = null;
  let wishlistIds: number[] = []; // 👈 only once
  let formattedOffers: SpecialOffer[] = [];

  // Load banners
  try {
    bannersData = await apiClient.getBanners();
    console.log("🔥 Banners from API:", bannersData);
  } catch (err) {
    console.error("Failed to load banners:", err);
  }

  // Load categories
  try {
    categoriesData = await apiClient.getCategories();
  } catch (err) {
    console.error("Failed to load categories:", err);
  }

  // Load featured products
  try {
    productsData = await apiClient.getFeaturedProducts();
  } catch (err) {
    console.error("Failed to load featured products:", err);
  }

  // Load current user
  try {
    userData = await apiClient.getCurrentUser();
  } catch (err) {
    console.error("Failed to load current user:", err);
  }

  // Load wishlist (Product[] from backend)
  try {
    const wishlistProducts: Product[] = await apiClient.getWishlist(); // Product[]
    wishlistIds = wishlistProducts.map(p => Number(p.id)); // ✅ assign to outer variable
    console.log("Wishlist IDs:", wishlistIds);
  } catch (err) {
    console.error("Failed to load wishlist:", err);
  }

  // Convert wishlist IDs to Set for quick lookup
  const wishSet = new Set(wishlistIds);

  // Mark featured products as favorite
  const productsWithFav = (productsData || []).map((p: Product) => ({
    ...p,
    isFavorite: wishSet.has(Number(p.id)), // heart toggle
  }));

  // ✅ Load active offers
  try {
    const res = await apiClient.getActiveSpecialOffers();
    console.log("✅ Offer API Response:", res);

    // 🧠 Map backend structure → frontend structure
    formattedOffers = res.map((item: any) => ({
      id: item.id,
      product: {
        name: `${item.productName}${item.variantName ? ` (${item.variantName})` : ""}`,
        image: item.imageUrl,
      },
      offerPrice: item.offerPrice,
      actualPrice: item.actualPrice,
      minCartValue: item.minCartValue,
    }));

  } catch (err) {
    console.error("❌ Failed to fetch active offers:", err);
  }

  // Update all states
  setBanners(bannersData);
  setCategories(categoriesData);
  setFeaturedProducts(productsWithFav);
  setUser(userData);
  setCurrentUser(userData);
  setOffers(formattedOffers);


  setLoading(false);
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
        {/* WISHLIST */}
        <TouchableOpacity
  style={styles.favoriteButton}
  onPress={async () => {
    try {
      // 1️⃣ Optimistic update
      setFeaturedProducts(prev =>
        prev.map(p =>
          p.id === item.id ? { ...p, isFavorite: !p.isFavorite } : p
        )
      );

      // 2️⃣ Backend toggle
      await apiClient.toggleWishlist(String(item.id));

      // ✅ No need to fetch wishlist again
    } catch (err) {
      console.error("Wishlist toggle failed:", err);

      // Revert if error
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

      console.log("📦 Add to Cart Payload:", {
        userId,
        productId,
        variantId,
        quantity: 1
      });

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


      {/* ✅ Animated Offer Scroller */}
      {offers.length > 0 && (
        <View style={styles.offerTickerContainer}>
          <TextTicker
            style={styles.offerTickerText}
            duration={15000} // Adjust speed
            loop
            bounce={false}
            repeatSpacer={50}
            marqueeDelay={1000}
          >
            {offers.map((offer) => (
              <Text key={offer.id} onPress={() => setSelectedOffer(offer)} style={styles.offerTextSpan}>
                <Text style={styles.offerEmoji}> 🎉 </Text>
                Buy above ₹{offer.minCartValue} & get{' '}
                <Text style={styles.offerProductText}>{offer.product.name}</Text>
                {' '}for{' '}
                <Text style={styles.offerPriceText}>₹{offer.offerPrice}</Text>
                {' '}(MRP ₹{offer.actualPrice})
              </Text>
            ))}
          </TextTicker>
        </View>
      )}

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


<<<<<<< HEAD
=======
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
          {/* <FloatingCartButton /> */}
        </View>
>>>>>>> 500d4dc1b1347b6a4c54346c41d309e989bbbe6d
      </ScrollView>

      {/* Floating Cart Button */}
      <FloatingCartButton />

      {/* ✅ Offer Detail Popup */}
      {selectedOffer && (
        <Modal
          visible={!!selectedOffer}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSelectedOffer(null)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedOffer(null)}>
                <Icon name="close-circle" size={28} color={COLORS.textLight} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>🎉 Special Offer Details</Text>
              <Text style={styles.modalDescription}>
                Get exclusive product deals when you shop above the minimum cart value!
              </Text>

              <View style={styles.modalOfferDetails}>
                <Image
                  source={{ 
                    uri: `${BASE_URL}/file/download/${
                      selectedOffer.product.image.startsWith('/uploads/') ? selectedOffer.product.image.replace('/uploads/', '') : selectedOffer.product.image
                    }` 
                  }}
                  style={styles.modalImage}
                />
                <View style={styles.modalTextContainer}>
                  <Text style={styles.modalProductName}>{selectedOffer.product.name}</Text>
                  <Text style={styles.modalOriginalPrice}>
                    Original Price: <Text style={{ textDecorationLine: 'line-through' }}>₹{selectedOffer.actualPrice}</Text>
                  </Text>
                  <Text style={styles.modalOfferPrice}>
                    Offer Price: ₹{selectedOffer.offerPrice}
                  </Text>
                  <Text style={styles.modalMinCart}>
                    *Minimum cart value required: ₹{selectedOffer.minCartValue}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
  offerTickerContainer: {
    backgroundColor: COLORS.primary, // Changed to match web
    paddingVertical: SPACING.sm,
  },
  offerTickerText: {
    fontSize: FONTS.small,
    color: COLORS.white,
  },
  offerTextSpan: {
    marginHorizontal: 20, // Spacing between offers
    color: COLORS.white,
    fontSize: FONTS.small,
  },
  offerEmoji: {
    color: '#FFD700', // Gold color for the emoji
  },
  offerProductText: {
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    color: '#FFD700',
  },
  offerPriceText: {
    fontWeight: 'bold',
    color: '#FFD700',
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
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.large,
  },
  closeButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },
  modalTitle: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  modalDescription: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  modalOfferDetails: {
    alignItems: 'center',
  },
  modalImage: {
    width: 120,
    height: 120,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary + '30',
  },
  modalTextContainer: {
    alignItems: 'center',
  },
  modalProductName: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  modalOriginalPrice: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
  },
  modalOfferPrice: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.warning,
    marginVertical: SPACING.xs,
  },
  modalMinCart: {
    fontSize: FONTS.small,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
});

export default HomeScreen;


declare module '../api/apiClient' {
  interface ApiClient {
    getSpecialOffers(): Promise<any[]>;
  }
}
