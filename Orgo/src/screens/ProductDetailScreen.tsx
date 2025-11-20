import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Product } from '../types';
import axiosInstance, { BASE_URL } from "../api/axiosInstance";


const { width } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }: any) => {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);

  useEffect(() => {
    loadProduct();
  }, []);

  const loadProduct = async () => {
    try {
      const data = await apiClient.getProductById(productId);
      setProduct(data);
      const wishlistStatus = await apiClient.isInWishlist(productId);
      setIsFavorite(wishlistStatus);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

const handleAddToCart = async () => {
  console.log("Add to Cart button clicked!"); // ← This will confirm the click

  if (!product) return;

  try {
    const currentUser = await apiClient.getCurrentUser();
    console.log("Current User:", currentUser); // check user info

    if (!currentUser) {
      Alert.alert("Login Required", "Please login to add items to cart.");
      return;
    }

    const userId = Number(currentUser.id);
    const productId = Number(product.id);
    const variantId = Number(selectedVariant?.id ?? product.defaultVariant.id);

    console.log("Adding to cart:", { userId, productId, variantId, quantity }); // check payload

    await apiClient.addToCart(userId, productId, variantId, quantity);

    Alert.alert("Success", "Product added to cart successfully!");
  } catch (error) {
    console.log("ADD CART ERROR:", error);
    Alert.alert("Error", "Failed to add product to cart.");
  }
};






  const handleToggleFavorite = async () => {
    try {
      await apiClient.toggleWishlist(productId);
      setIsFavorite(!isFavorite);
    } catch (error) {
      Alert.alert('Error', 'Failed to update wishlist');
    }
  };

  if (loading || !product) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const baseUrl = axiosInstance.defaults.baseURL;

  const getImageUrl = (img: string) => {
    if (!img) return "https://via.placeholder.com/400";

    // Already full URL
    if (img.startsWith("http")) return img;

    // starts with /uploads/
    if (img.startsWith("/uploads/")) {
      const fileName = img.replace("/uploads/", "");
      return `${baseUrl}/file/download/${fileName}`;
    }

    // fallback
    return `${baseUrl}/file/download/${img}`;
  };


  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: getImageUrl(product.defaultVariant.images[selectedImage]) }}
            style={styles.mainImage}
            resizeMode="cover"
          />



          {product.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discount}% OFF</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleToggleFavorite}
          >
            <Icon
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={24}
              color={isFavorite ? COLORS.error : COLORS.text}
            />

          </TouchableOpacity>

          {/* Image Thumbnails */}
          {product.defaultVariant.images.length > 1 && (
            <View style={styles.thumbnailContainer}>
              {product.defaultVariant.images.map((img, index) => (
                <TouchableOpacity key={index} onPress={() => setSelectedImage(index)}>
                  <Image
                    source={{ uri: getImageUrl(img) }}
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </View>

          )}

        </View>

        {/* Product Info */}
        <View style={styles.infoContainer}>
          {/* Title and Rating */}
          <Text style={styles.productName}>{product.name}</Text>

          <View style={styles.ratingContainer}>
            <Icon name="star" size={18} color={COLORS.warning} />
            <Text style={styles.rating}>{product.defaultVariant.rating}</Text>
          </View>


          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>₹{product.defaultVariant.price}</Text>
            <Text style={styles.originalPrice}>MRP: ₹{product.defaultVariant.mrp}</Text>

          </View>
          {/* <Text style={styles.unit}>Per {product.unit}</Text> */}


          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {product.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Stock Status */}
          <View style={styles.stockContainer}>
            <Icon
              name={product.defaultVariant.stockQty > 0 ? 'check-circle' : 'close-circle'}
              size={20}
              color={product.defaultVariant.stockQty > 0 ? COLORS.success : COLORS.error}
            />

            <Text
              style={[
                styles.stockText,
                { color: product.defaultVariant.stockQty > 0 ? COLORS.success : COLORS.error },
              ]}
            >
              {product.defaultVariant.stockQty > 0 ? 'In Stock' : 'Out of Stock'}
            </Text>

          </View>
          {/* Variants Section */}
          {product.variants && product.variants.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Available Variants</Text>

              {product.variants.map((v, index) => (
                <TouchableOpacity
                  key={v.id}
                  style={[
                    styles.variantItem,
                    v.id === product.defaultVariant.id && styles.variantItemActive,
                  ]}
                  onPress={() => {
                    setSelectedVariant(v);     // <-- Store selected variant
                    setProduct({
                      ...product,
                      defaultVariant: v,
                    });
                    setSelectedImage(0);
                  }}

                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.variantName}>{v.variantName}</Text>

                    <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
                      <Text style={styles.variantPrice}>₹{v.price}</Text>
                      <Text style={styles.variantMrp}>  MRP: ₹{v.mrp}</Text>
                    </View>

                    <Text style={styles.variantStock}>
                      Stock: {v.stockQty > 0 ? v.stockQty : "Out of Stock"}
                    </Text>
                  </View>


                  <Icon
                    name={v.id === product.defaultVariant.id ? "radiobox-marked" : "radiobox-blank"}
                    size={22}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Product Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>
          {/* Features */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Why Choose This?</Text>
            <View style={styles.featureItem}>
              <Icon name="leaf" size={20} color={COLORS.primary} />
              <Text style={styles.featureText}>100% Organic</Text>
            </View>
            <View style={styles.featureItem}>
              <Icon name="truck-fast" size={20} color={COLORS.primary} />
              <Text style={styles.featureText}>Fresh Delivery</Text>
            </View>
            <View style={styles.featureItem}>
              <Icon name="shield-check" size={20} color={COLORS.primary} />
              <Text style={styles.featureText}>Quality Assured</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Icon name="minus" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.quantity}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Icon name="plus" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
           disabled={product.defaultVariant.stockQty <= 0}
        >
          <Icon name="cart-outline" size={20} color={COLORS.white} />
          <Text style={styles.addToCartText}>
            Add to Cart - ₹{product.defaultVariant.price * quantity}

          </Text>
        </TouchableOpacity>
      </View>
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
  imageContainer: {
    width: width,
    height: 300,
    backgroundColor: COLORS.backgroundGray,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: SIZES.radius,
  },
  discountText: {
    fontSize: FONTS.small,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  favoriteButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 44,
    height: 44,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  thumbnailContainer: {
    position: "absolute",
    bottom: SPACING.md,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    paddingVertical: 6,
    borderRadius: 10,
  },
  thumbnail: {
    width: 60,
    height: 60,
    marginHorizontal: 4,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbnailActive: {
    borderColor: COLORS.primary,
  },
  thumbnailImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginHorizontal: 5,
    backgroundColor: "#ccc",       // debugging
    borderWidth: 1,
    borderColor: "#ddd",
  },

  infoContainer: {
    padding: SPACING.md,
  },
  productName: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  rating: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 4,
  },
  reviews: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  price: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: SPACING.sm,
  },
  originalPrice: {
    fontSize: FONTS.body,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
    marginRight: SPACING.sm,
  },
  savingsBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  savingsText: {
    fontSize: FONTS.tiny,
    color: COLORS.success,
    fontWeight: '600',
  },
  unit: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
  tag: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: SIZES.radius,
    marginRight: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  tagText: {
    fontSize: FONTS.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  stockText: {
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  section: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  sectionTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  featureText: {
    fontSize: FONTS.body,
    color: COLORS.text,
    marginLeft: SPACING.sm,
  },
  bottomBar: {
    flexDirection: 'row',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    ...SHADOWS.medium,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.xs,
    marginRight: SPACING.sm,
  },
  quantityButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    marginHorizontal: SPACING.sm,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartText: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.white,
    marginLeft: SPACING.xs,
  },
  variantItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.white,

    // Added for mobile responsiveness
    width: '100%',
    gap: 6,
  },

  variantItemActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },

  variantName: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.text,

    // Ensures text wraps instead of overflowing
    flexShrink: 1,
    maxWidth: '90%',
  },

  variantPrice: {
    fontSize: FONTS.body,
    fontWeight: '600',
    color: COLORS.primary,

    // Prevents overflow on small screens
    flexShrink: 1,
    marginTop: 4,
  },

  variantMrp: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
    marginTop: 2,

    // Keeps inside screen
    flexShrink: 1,
  },

  variantStock: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginTop: 2,

    // Wrap-safe
    flexShrink: 1,
    maxWidth: '90%',
  },

});

export default ProductDetailScreen;