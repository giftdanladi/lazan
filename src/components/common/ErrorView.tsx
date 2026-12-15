import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Shadows } from '@/constants/theme';
import { Button } from './Button';

interface ErrorViewProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onGoBack?: () => void;
  retryLabel?: string;
  backLabel?: string;
  showRefundBadge?: boolean;
  style?: ViewStyle;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  onGoBack,
  retryLabel = 'Try Again',
  backLabel = 'Go Back',
  showRefundBadge = true,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconCircle}>
        <Ionicons name="sparkles" size={32} color="#C4B5FD" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {showRefundBadge && (
        <View style={styles.refundBadge}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.refundBadgeText}>✓ Credits Automatically Refunded</Text>
        </View>
      )}

      <View style={styles.actionsRow}>
        {onRetry && (
          <Button
            label={retryLabel}
            variant="gradient"
            iconName="refresh"
            onPress={onRetry}
            fullWidth
          />
        )}
        {onGoBack && (
          <Button
            label={backLabel}
            variant="secondary"
            onPress={onGoBack}
            fullWidth
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 420,
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: '#262D44',
    ...Shadows.subtle,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(196, 181, 253, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
    marginBottom: 16,
  },
  refundBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.32)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 24,
  },
  refundBadgeText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  actionsRow: {
    width: '100%',
    maxWidth: 340,
    flexDirection: 'column',
    gap: 12,
  },
});
