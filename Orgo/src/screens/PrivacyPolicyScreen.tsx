import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING } from '../theme';

const PrivacyPolicyScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Privacy Policy</Text>

      <Text style={styles.sectionTitle}>1. Introduction</Text>
      <Text style={styles.content}>
        Welcome to our application. Your privacy is extremely important to us. 
        This Privacy Policy explains how we collect, use, protect, and handle 
        your personal information when you use our services.
      </Text>

      <Text style={styles.sectionTitle}>2. Information We Collect</Text>
      <Text style={styles.content}>
        We may collect various types of information in order to provide and 
        improve our services, including:{'\n\n'}
        • Personal details (name, phone number, email address){'\n'}
        • Location data for delivery-related services{'\n'}
        • Payment information processed through secured gateways{'\n'}
        • Device information such as IP address, OS version, and app usage patterns
      </Text>

      <Text style={styles.sectionTitle}>3. How We Use Your Information</Text>
      <Text style={styles.content}>
        The collected information is used to enhance your experience and ensure 
        smooth operation of the app. This includes:{'\n\n'}
        • Creating and managing your user account{'\n'}
        • Processing orders, payments, and deliveries{'\n'}
        • Improving customer support and service quality{'\n'}
        • Sending important updates, notifications, and promotional messages
      </Text>

      <Text style={styles.sectionTitle}>4. Data Protection & Security</Text>
      <Text style={styles.content}>
        We implement strong security measures to protect your data from 
        unauthorized access, alteration, disclosure, or destruction. 
        However, no method of electronic storage is 100% secure, and we 
        encourage you to take precautions while using the app.
      </Text>

      <Text style={styles.sectionTitle}>5. Sharing of Information</Text>
      <Text style={styles.content}>
        We do not sell your personal data. Information may be shared only with:
        {'\n\n'}
        • Trusted third-party service providers (delivery partners, payment gateways){'\n'}
        • Legal authorities, if required by law{'\n'}
        • Analytics and performance tools to improve your app experience
      </Text>

      <Text style={styles.sectionTitle}>6. User Rights</Text>
      <Text style={styles.content}>
        You have the right to access, update, or delete your personal data at any time. 
        You may also request limitations on how we process your information. 
        For any assistance, please contact our support team.
      </Text>

      <Text style={styles.sectionTitle}>7. Policy Updates</Text>
      <Text style={styles.content}>
        We may update this Privacy Policy from time to time to reflect changes 
        in our services, technology, or legal obligations. We will notify you 
        of any significant updates through the app or via email.
      </Text>

      <Text style={styles.sectionTitle}>8. Contact Us</Text>
      <Text style={styles.content}>
        If you have questions, concerns, or requests regarding this Privacy Policy, 
        you may contact our support team at:{'\n'}
        support@yourapp.com{'\n'}
        You can Call us on +91 8976388893{'\n'}
        Or Mail us at orgobasket@gmail.com
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: FONTS.h2,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  content: {
    fontSize: FONTS.body,
    lineHeight: 24,
    color: COLORS.textSecondary,
  },
});

export default PrivacyPolicyScreen;
