import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const typography = StyleSheet.create({
  heading: {
    fontWeight: 'bold',
    color: colors.textPrimary,
    fontSize: 24,
  },
  body: {
    fontWeight: 'normal',
    color: colors.textPrimary,
    fontSize: 16,
  },
  subtext: {
    fontWeight: 'normal',
    color: colors.textSecondary,
    fontSize: 14,
  },
});
