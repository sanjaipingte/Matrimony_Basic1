import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";

/**
 * SAANJH Matrimony — Native Mobile Starter Shell (Android & iOS)
 * Connects directly to the shared SAANJH backend API via SaanjhMobileApiClient
 * using iOS Keychain / Android Keystore (expo-secure-store) for Bearer tokens.
 */
export default function App() {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>SAANJH MATRIMONY</Text>
        <Text style={styles.title}>Your Story. Your Person. Your SAANJH.</Text>
        <Text style={styles.body}>
          Your profile. Your privacy. Your decision. Native mobile client
          sharing the same server-enforced consent, privacy, and membership APIs.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FAF6F1",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderColor: "#B88C64",
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    maxWidth: 400,
  },
  eyebrow: {
    color: "#8F6844",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: "#553C37",
    fontSize: 28,
    fontWeight: "600",
    marginBottom: 12,
  },
  body: {
    color: "#302824",
    fontSize: 16,
    lineHeight: 24,
  },
});
