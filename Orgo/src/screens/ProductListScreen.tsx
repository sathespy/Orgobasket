import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from "../theme";
import apiClient from "../api/apiClient";
import { Product, Variant } from "../types";
import axiosInstance, { BASE_URL } from "../api/axiosInstance";



const ProductListScreen = ({ route, navigation }: any) => {

  console.log("Route Params in AllProductsScreen:", route.params);

  const { categoryId, categoryName } = route.params || {};
  const { products: passedProducts = [] } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (passedProducts.length > 0) {
      setProducts(passedProducts);   // directly show home screen products
      setLoading(false);
      return;
    }
  }, [passedProducts]);


  useEffect(() => {
    if (categoryId) {
      loadProductsByCategory(categoryId);
    } else {
      loadAllProducts();
    }
  }, [categoryId]);

  const loadAllProducts = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAllProducts();
      setProducts(data);
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadProductsByCategory = async (categoryId: number) => {
    try {
      setLoading(true);
      const data = await apiClient.getProductsByCategory(categoryId.toString());
      setProducts(data);
    } catch (err) {
      console.error("Error loading category products:", err);
    } finally {
      setLoading(false);
    }
  };


  const toggleWishlist = async (productId: number) => {
    try {
      // Optimistic update
      setProducts(prev =>
        prev.map(p =>
          Number(p.id) === productId ? { ...p, isFavorite: !p.isFavorite } : p
        )
      );

      await apiClient.toggleWishlist(productId.toString());

      // Fetch wishlist from backend
      const wishlistItems = await apiClient.getWishlist();

      // Backend returns array of products → extract ids
      const wishSet = new Set(wishlistItems.map(p => Number(p.id)));

      setProducts(prev =>
        prev.map(p => ({ ...p, isFavorite: wishSet.has(Number(p.id)) }))
      );
    } catch (err) {
      console.error("Wishlist toggle failed:", err);

      // Revert UI if failed
      setProducts(prev =>
        prev.map(p =>
          Number(p.id) === productId ? { ...p, isFavorite: !p.isFavorite } : p
        )
      );
    }
  };



  const renderProduct = ({ item }: { item: Product }) => {
    const variant: Variant | null = item.defaultVariant;

    if (!variant) {
      console.log("❌ No defaultVariant for:", item.id);
      return null;
    }

    // Base URL for backend file downloads
    const baseUrl = axiosInstance.defaults.baseURL;

    // ---------- IMAGE HANDLING ----------
    let safeImage = "https://via.placeholder.com/300";

    if (variant.images?.length > 0) {
      let img: any = variant.images[0]; // TypeScript-safe

      // If backend returns an object { fileName, path }
      if (typeof img === "object" && img !== null) {
        img = img.path || img.fileName || "";
      }

      if (img.startsWith("http")) safeImage = img;
      else if (img.startsWith("/uploads/"))
        safeImage = `${baseUrl}/file/download/${img.replace("/uploads/", "")}`;
      else safeImage = `${baseUrl}/file/download/${img}`;
    }

    // ---------- DISCOUNT ----------
    const discount =
      variant.mrp && variant.mrp > variant.price
        ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
        : 0;

    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() =>
          navigation.navigate("ProductDetail", { productId: item.id })
        }
      >
        {/* Product Image */}
        <Image source={{ uri: safeImage }} style={styles.productImage} />

        {/* DISCOUNT BADGE */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        )}

        {/* Wishlist Button */}
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => toggleWishlist(Number(item.id))}
        >
          <Icon
            name={item.isFavorite ? "heart" : "heart-outline"}
            size={18}
            color={item.isFavorite ? COLORS.error : COLORS.textSecondary}
          />
        </TouchableOpacity>


        {/* PRODUCT INFO */}
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <Icon name="star" size={12} color={COLORS.warning} />
            <Text style={styles.rating}>{variant.rating || 0}</Text>
          </View>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>₹{variant.price}</Text>
            {variant.mrp && <Text style={styles.originalPrice}>₹{variant.mrp}</Text>}
          </View>

          {/* Unit */}
          <Text style={styles.unit}>{variant.variantName}</Text>

          {/* Add Button */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={async () => {
              try {
                const currentUser = await apiClient.getCurrentUser(); // ⬅ ADD THIS

                if (!currentUser) {
                  Alert.alert("Please login first");
                  return;
                }

                const userId = Number(currentUser.id);
                const productId = Number(item.id);
                const variantId = Number(variant.id);

                await apiClient.addToCart(userId, productId, variantId, 1);

              } catch (err) {
                console.error("Add to cart failed:", err);
              }
            }}
          >
            <Icon name="cart-outline" size={16} color={COLORS.white} />
            <Text style={styles.addButtonText}>Add</Text>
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
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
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
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: SPACING.sm,
  },
  row: {
    justifyContent: "space-between",
  },
  productCard: {
    width: "48%",
    marginBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.small,
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: 150,
    backgroundColor: COLORS.backgroundGray,
  },
  discountBadge: {
    position: "absolute",
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.error,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: "bold",
  },
  favoriteButton: {
    position: "absolute",
    top: SPACING.sm,
    right: SPACING.sm,
    width: 28,
    height: 28,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    padding: SPACING.sm,
  },
  productName: {
    fontSize: FONTS.small,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
    height: 34,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  rating: {
    fontSize: FONTS.tiny,
    marginLeft: 2,
    fontWeight: "600",
    color: COLORS.text,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  price: {
    fontSize: FONTS.body,
    fontWeight: "bold",
    color: COLORS.primary,
    marginRight: 4,
  },
  originalPrice: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    textDecorationLine: "line-through",
  },
  unit: {
    fontSize: FONTS.tiny,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  addButton: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
    paddingVertical: 6,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    fontSize: FONTS.small,
    color: COLORS.white,
    fontWeight: "600",
    marginLeft: 6,
  },
  emptyContainer: {
    paddingVertical: 100,
    alignItems: "center",
  },
  emptyEmoji: {
    fontSize: 60,
  },
  emptyText: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    marginTop: 10,
  },
});

export default ProductListScreen;
