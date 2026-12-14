import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  BackHandler,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '@/context/AppContext';
import { ProgressSteps } from '@/components/generation/ProgressSteps';
import { ErrorView } from '@/components/common/ErrorView';
import { Colors, BorderRadius, Shadows, Spacing } from '@/constants/theme';

export default function GenerationScreen() {
  const router = useRouter();
  const {
    draft,
    generationState,
    startGeneration,
    cancelGeneration,
    resetGenerationState,
    acceptRefactorAndProceed,
    dismissPolicyAlert,
  } = useApp();

  const [hasStarted, setHasStarted] = useState(false);
  const [isRefactoring, setIsRefactoring] = useState(false);

  useEffect(() => {
    if (!hasStarted) {
      setHasStarted(true);
      startGeneration(false)
        .then((newVideoId) => {
          router.replace(`/video/${newVideoId}`);
        })
        .catch(() => {});
    }

    const onBackPress = () => {
      if (generationState.isGenerating) {
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [hasStarted]);

  const handleRetry = () => {
    resetGenerationState();
    startGeneration(false)
      .then((newVideoId) => {
        router.replace(`/video/${newVideoId}`);
      })
      .catch(() => {});
  };

  const handleCancel = () => {
    cancelGeneration();
    router.back();
  };

  if (generationState.policyGuidelineAlert) {
    const alert = generationState.policyGuidelineAlert;

    const handleAcceptRefactor = async () => {
      setIsRefactoring(true);
      try {
        const newVideoId = await acceptRefactorAndProceed(alert.suggestedPrompt);
        router.replace(`/video/${newVideoId}`);
      } catch {
        setIsRefactoring(false);
      }
    };

    const handleEditInStudio = () => {
      dismissPolicyAlert();
      router.back();
    };

    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.policyScrollContent}>
          {/* Header Card */}
          <View style={styles.policyHeaderCard}>
            <LinearGradient
              colors={['#1E1738', '#141126']}
              style={styles.policyHeaderGradient}>
              <View style={styles.policyIconCircle}>
                <Ionicons name="shield-checkmark" size={28} color="#C084FC" />
              </View>
              <Text style={styles.policyMainTitle}>Lazan Content Guidelines</Text>
              <Text style={styles.policyMainSubtitle}>
                AI Director Policy Education & Prompt Refactor Council
              </Text>
            </LinearGradient>
          </View>

          {/* Educational Explanation Box */}
          <View style={styles.educationalCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="information-circle" size={16} color="#A855F7" />
              <Text style={styles.sectionTitleText}>Why was this flagged?</Text>
            </View>
            <Text style={styles.educationalText}>{alert.explanation}</Text>

            {alert.flaggedElements && alert.flaggedElements.length > 0 && (
              <View style={styles.flaggedElementsRow}>
                {alert.flaggedElements.map((elem, idx) => (
                  <View key={idx} style={styles.flaggedChip}>
                    <Ionicons name="warning-outline" size={11} color="#FBBF24" />
                    <Text style={styles.flaggedChipText}>{elem}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Comparison: Original vs AI Refactor */}
          <View style={styles.comparisonCard}>
            <View style={styles.comparisonBlock}>
              <View style={styles.blockLabelRow}>
                <Text style={styles.blockLabelOriginal}>YOUR ORIGINAL PROMPT</Text>
              </View>
              <Text style={styles.originalTextQuote}>"{alert.originalText}"</Text>
            </View>

            <View style={styles.dividerArrowWrap}>
              <View style={styles.dividerLine} />
              <View style={styles.arrowCircle}>
                <Ionicons name="sparkles" size={14} color="#A855F7" />
              </View>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.comparisonBlock}>
              <View style={styles.blockLabelRow}>
                <Ionicons name="sparkles" size={12} color="#10B981" />
                <Text style={styles.blockLabelRefactored}>✨ RECOMMENDED AI REFACTOR</Text>
              </View>
              <Text style={styles.refactoredTextQuote}>"{alert.suggestedPrompt}"</Text>
              <Text style={styles.refactorBenefitNote}>
                ✓ Removes policy triggers while keeping your exact visual setting, characters, and cinematic mood.
              </Text>
            </View>
          </View>

          {/* Educational Tips to Avoid Next Time */}
          {alert.educationalTips && alert.educationalTips.length > 0 && (
            <View style={styles.tipsCard}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="bulb-outline" size={15} color="#F59E0B" />
                <Text style={styles.tipsSectionTitle}>How to avoid triggers next time:</Text>
              </View>
              {alert.educationalTips.map((tip, idx) => (
                <View key={idx} style={styles.tipItemRow}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
          )}

          {/* User Decision Council Actions */}
          <View style={styles.decisionActionsGroup}>
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={isRefactoring}
              onPress={handleAcceptRefactor}
              style={styles.acceptRefactorBtn}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6', '#EC4899']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.acceptRefactorGradient}>
                <Ionicons name="sparkles" size={18} color="#FFFFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.acceptRefactorLabel}>
                    {isRefactoring ? 'Applying Refactor...' : 'Accept Refactor & Generate'}
                  </Text>
                  <Text style={styles.acceptRefactorSub}>
                    Proceeds safely with compliant cinematic scene
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.secondaryActionRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleEditInStudio}
                style={styles.secondaryBtn}>
                <Ionicons name="create-outline" size={16} color="#CBD5E1" />
                <Text style={styles.secondaryBtnText}>Edit in Studio</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleCancel}
                style={styles.cancelActionBtn}>
                <Ionicons name="close-circle-outline" size={16} color="#EF4444" />
                <Text style={styles.cancelActionBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (generationState.error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <ErrorView
            title={generationState.errorTitle || 'Unable to Generate Video'}
            message={generationState.error}
            onRetry={handleRetry}
            onGoBack={handleCancel}
            retryLabel="Try Again"
            backLabel="Back to Studio"
            showRefundBadge={
              generationState.errorTitle !== 'Insufficient Credits' &&
              generationState.errorTitle !== 'Create a Free Account'
            }
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.topBar}>
          <View style={styles.badgePill}>
            <View style={styles.livePulse} />
            <Text style={styles.badgePillText}>NEURAL ENGINE RENDERING</Text>
          </View>

          {/* Optional Cancel */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleCancel}
            style={styles.cancelButton}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Hero Title */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>Creating your video...</Text>
          <Text style={styles.promptSnippet} numberOfLines={2}>
            "{draft.prompt}"
          </Text>
        </View>

        {/* Animated Progress Stages */}
        <View style={styles.progressContainer}>
          <ProgressSteps
            currentStageIndex={generationState.currentStageIndex}
            progressPercent={generationState.progressPercent}
          />
        </View>

        {/* Footer Notes */}
        <View style={styles.footerNoticeBox}>
          <View style={styles.noticeIconWrap}>
            <Ionicons name="time-outline" size={16} color="#A855F7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.noticeTitle}>Usually takes 1–3 minutes</Text>
            <Text style={styles.noticeSubtitle}>
              Please keep this screen open while our GPU cluster renders temporal 4K frames.
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    justifyContent: 'space-between',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  livePulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8B5CF6',
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C4B5FD',
    letterSpacing: 0.8,
  },
  cancelButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#161A28',
    borderWidth: 1,
    borderColor: '#262D42',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleSection: {
    marginVertical: 16,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  promptSnippet: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 6,
    lineHeight: 18,
  },
  progressContainer: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: 10,
  },
  footerNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: '#23293D',
    ...Shadows.subtle,
  },
  noticeIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  noticeSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginTop: 2,
  },
  // Policy Guidance & AI Refactor Council Styles
  policyScrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    gap: 14,
  },
  policyHeaderCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.4)',
  },
  policyHeaderGradient: {
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  policyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(192, 132, 252, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  policyMainTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  policyMainSubtitle: {
    fontSize: 12,
    color: '#C4B5FD',
    textAlign: 'center',
  },
  educationalCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#262D44',
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  educationalText: {
    fontSize: 12,
    color: '#CBD5E1',
    lineHeight: 18,
  },
  flaggedElementsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  flaggedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  flaggedChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FBBF24',
  },
  comparisonCard: {
    backgroundColor: '#10131F',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    gap: 10,
  },
  comparisonBlock: {
    gap: 6,
  },
  blockLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  blockLabelOriginal: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  originalTextQuote: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
    lineHeight: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#64748B',
  },
  dividerArrowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  arrowCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockLabelRefactored: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 0.8,
  },
  refactoredTextQuote: {
    fontSize: 12,
    color: '#F1F5F9',
    fontWeight: '500',
    lineHeight: 18,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#10B981',
  },
  refactorBenefitNote: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: '600',
    marginTop: 2,
  },
  tipsCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#262D44',
    gap: 8,
  },
  tipsSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F59E0B',
  },
  tipItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  tipBullet: {
    color: '#F59E0B',
    fontSize: 14,
    lineHeight: 18,
  },
  tipText: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 17,
    flex: 1,
  },
  decisionActionsGroup: {
    gap: 10,
    marginTop: 6,
    paddingBottom: Spacing.lg,
  },
  acceptRefactorBtn: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  acceptRefactorGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  acceptRefactorLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  acceptRefactorSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10,
    fontWeight: '500',
  },
  secondaryActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#161A28',
    borderWidth: 1,
    borderColor: '#28314A',
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
  },
  secondaryBtnText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  cancelActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
  },
  cancelActionBtnText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },
});
