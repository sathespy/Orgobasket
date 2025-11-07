import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  StatusBar,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

type LandingScreenNavigation = NativeStackNavigationProp<
  RootStackParamList,
  "Landing"
>;

const { width } = Dimensions.get("window");

export default function LandingPage() {
  const navigation = useNavigation<LandingScreenNavigation>();

  // Animations
  const bgAnim = useRef(new Animated.Value(0)).current;       // background pulse
  const containerFade = useRef(new Animated.Value(0)).current; // overall fade in/out
  const logoScale = useRef(new Animated.Value(0.8)).current;   // logo pop
  const logoRotate = useRef(new Animated.Value(0)).current;    // logo slight rotate
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslate = useRef(new Animated.Value(12)).current;
  const subOpacity = useRef(new Animated.Value(0)).current;
  const underlineX = useRef(new Animated.Value(0)).current;    // shimmer underline

  useEffect(() => {
    // Background soft pulse (loop)
    Animated.loop(
      Animated.sequence([
        Animated.timing(bgAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false, // color animations require false
        }),
        Animated.timing(bgAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Entrance animations
    Animated.sequence([
      Animated.timing(containerFade, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.timing(logoRotate, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.stagger(110, [
        Animated.parallel([
          Animated.timing(titleOpacity, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(titleTranslate, {
            toValue: 0,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(subOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      // underline shimmer after text appears
      Animated.timing(underlineX, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after 3s with a smooth fade-out
    const timeout = setTimeout(() => {
      Animated.timing(containerFade, {
        toValue: 0,
        duration: 240,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        navigation.navigate("Home");
      });
    }, 3000);

    return () => clearTimeout(timeout);
  }, [navigation]);

  // Interpolations
  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#F3FFF5", "#E9FCEB"], // soft green pulse
  });

  const rotateDeg = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["-6deg", "0deg"],
  });

  // Underline shimmer translate (left to right)
  const underlineTranslate = underlineX.interpolate({
    inputRange: [0, 1],
    outputRange: [-(width * 0.5), 0],
  });

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <Animated.View
        style={[
          styles.center,
          {
            opacity: containerFade,
            transform: [{ translateY: 0 }],
          },
        ]}
      >
        <Animated.Image
          // use your local logo
          source={require("../images/logo.png")}
          style={[
            styles.image,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }, { rotate: rotateDeg }],
            },
          ]}
          resizeMode="contain"
        />

        <Animated.Text
          style={[
            styles.title,
            { opacity: titleOpacity, transform: [{ translateY: titleTranslate }] },
          ]}
        >
          Orgo Basket
        </Animated.Text>

        <Animated.View style={styles.underlineWrap}>
          <Animated.View
            style={[
              styles.underline,
              { transform: [{ translateX: underlineTranslate }] },
            ]}
          />
        </Animated.View>

        <Animated.Text style={[styles.subtitle, { opacity: subOpacity }]}>
          Fresh organic groceries delivered to your home
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  image: {
    width: 510,
    height: 510,
    borderRadius: 24,
    marginBottom: 18,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1B5E20",
    letterSpacing: 0.5,
  },
  underlineWrap: {
    overflow: "hidden",
    width: 160,
    height: 6,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: "#D7F5DA",
  },
  underline: {
    width: 160,
    height: 6,
    borderRadius: 8,
    backgroundColor: "#7EDC86",
  },
  subtitle: {
    marginTop: 14,
    fontSize: 15,
    textAlign: "center",
    color: "#4F5B4F",
  },
});
