import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export const HealthInputScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Health Check Screen (Coming Soon)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryBackground, justifyContent: 'center', alignItems: 'center' },
  text: { color: colors.textPrimary, fontSize: 18 }
});
