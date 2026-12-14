import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { Header } from '@/components/common/Header';
import { PlanCard } from '@/components/pricing/PlanCard';
import { SUBSCRIPTION_PLANS, PlanTier } from '@/data/plans';
import { Colors, BorderRadius, Shadows, Spacing } from '@/constants/theme';
import {
  getOfferings,
  purchasePackage,
  PurchasesPackage,
} from '@/services/revenueCat';

export default function PricingScreen() {
  const router = useRouter();
  const {
    user,
    upgradePlan,
    isProMember,
    presentProPaywall,
    presentCustomerCenterModal,
    restoreUserPurchases,
  } = useApp();

  const [rcPackages, setRcPackages] = useState<PurchasesPackage[]>([]);
  const [isLoadingOfferings, setIsLoadingOfferings] = useState<boolean>(true);
  const [isRestoring, setIsRestoring] = useState<boolean>(false);

  const promptAccountCreation = () => {
    Alert.alert(
      'Create a Free Account',
      'Create an account or log in before purchasing a plan.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log In', onPress: () => router.push('/auth/login') },
        { text: 'Sign Up', onPress: () => router.push('/auth/signup') },
      ]
    );
  };

  useEffect(() => {
    let isMounted = true;
    getOfferings().then((offerings) => {
      if (isMounted) {
        if (offerings?.current?.availablePackages && offerings.current.availablePackages.length > 0) {
          setRcPackages(offerings.current.availablePackages);
        }
        setIsLoadingOfferings(false);
      }
    }).catch(() => {
      if (isMounted) setIsLoadingOfferings(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const getMatchingPackage = (planId: PlanTier): PurchasesPackage | undefined => {
    return rcPackages.find((pkg) => {
      const id = pkg.identifier.toLowerCase();
      const prodId = pkg.product.identifier.toLowerCase();
      if (planId === 'monthly') {
        return id.includes('monthly') || prodId.includes('monthly') || pkg.packageType === 'MONTHLY';
      }
      if (planId === 'yearly') {
        return (
          id.includes('yearly') ||
          id.includes('annual') ||
          prodId.includes('yearly') ||
          prodId.includes('annual') ||
          pkg.packageType === 'ANNUAL'
        );
      }
      if (planId === 'lifetime') {
        return id.includes('lifetime') || prodId.includes('lifetime') || pkg.packageType === 'LIFETIME';
      }
      return false;
    });
  };

  const handleSelectPlan = async (planId: PlanTier) => {
    if (user.isGuest) {
      promptAccountCreation();
      return;
    }

    const matchingPkg = getMatchingPackage(planId);
    if (matchingPkg) {
      await handlePurchaseRcPackage(matchingPkg);
      return;
    }

    // Fallback when StoreKit is offline or during simulator preview
    upgradePlan('Pro');
    Alert.alert(
      'Plan Updated! 🎉',
      `You are now subscribed to ${planId === 'lifetime' ? 'Lifetime Pro' : planId === 'yearly' ? 'Annual Pro' : 'Monthly Pro'}. Your video limits and render resolutions have been updated.`,
      [{ text: 'Continue', onPress: () => router.back() }]
    );
  };

  const handleLaunchPaywall = async () => {
    if (user.isGuest) {
      promptAccountCreation();
      return;
    }

    const success = await presentProPaywall();
    if (success) {
      Alert.alert(
        'Welcome to Lazan Pro! ✨',
        'Your Lazan Pro access is active. All premium video generation features are unlocked!',
        [{ text: 'Start Creating', onPress: () => router.back() }]
      );
    }
  };

  const handleLaunchCustomerCenter = async () => {
    if (user.isGuest) {
      promptAccountCreation();
      return;
    }

    await presentCustomerCenterModal();
  };

  const handleRestore = async () => {
    if (user.isGuest) {
      promptAccountCreation();
      return;
    }

    setIsRestoring(true);
    const result = await restoreUserPurchases();
    setIsRestoring(false);

    if (result) {
      Alert.alert('Purchases Restored! ✨', 'Your subscription and Lazan Pro entitlement have been verified.');
    } else {
      Alert.alert('Restore Notice', 'No active subscription found on this Apple / Google account.');
    }
  };

  const handlePurchaseRcPackage = async (pkg: PurchasesPackage) => {
    const res = await purchasePackage(pkg);
    if (res.userCancelled) return;

    if (res.success) {
      upgradePlan('Pro');
      Alert.alert(
        'Purchase Successful! ✨',
        'You have unlocked Lazan Pro access.',
        [{ text: 'Continue', onPress: () => router.back() }]
      );
    } else if (res.error) {
      Alert.alert('Purchase Error', res.error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <Header
          title="Upgrade Studio"
          showBack
          onBack={() => router.back()}
          rightAction={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleRestore}
                disabled={isRestoring}
                style={styles.restoreHeaderBtn}>
                <Text style={styles.restoreHeaderText}>
                  {isRestoring ? 'Restoring...' : 'Restore'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.back()}
                style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          }
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        {/* Pro Active Banner */}
        {isProMember && (
          <View style={styles.proActiveBanner}>
            <View style={styles.proBadgeRow}>
              <Ionicons name="shield-checkmark" size={18} color="#C084FC" />
              <View style={{ flex: 1 }}>
                <Text style={styles.proActiveTitle}>LAZAN PRO ACTIVE</Text>
                <Text style={styles.proActiveSub}>
                  You have full studio access to HD renders, unlimited lengths & screenplay mode.
                </Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleLaunchCustomerCenter}
              style={styles.customerCenterActionBtn}>
              <Ionicons name="settings-outline" size={14} color="#FFFFFF" />
              <Text style={styles.customerCenterActionText}>Manage in Customer Center</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Hero Title */}
        <View style={styles.heroSection}>
          <Text style={styles.headline}>Unlock Full AI Studio Power</Text>
          <Text style={styles.subheadline}>
            Generate longer videos, render in crisp 1080p Full HD, and access advanced spatial voices.
          </Text>

          {/* RevenueCat Dynamic Paywall Trigger */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleLaunchPaywall}
            style={styles.paywallLaunchBtn}>
            <Ionicons name="sparkles" size={17} color="#FFFFFF" />
            <Text style={styles.paywallLaunchText}>✨ Open Native Store Paywall</Text>
            <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Plan Cards */}
        <View style={styles.plansList}>
          {SUBSCRIPTION_PLANS.map((plan) => {
            const matchedPkg = getMatchingPackage(plan.id);
            const isCurrent =
              (isProMember && plan.id === 'yearly') ||
              user.plan === plan.id;

            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                isCurrent={isCurrent}
                matchedPackage={matchedPkg}
                onSelectPlan={handleSelectPlan}
              />
            );
          })}
        </View>

        {/* Customer Center & Self-Service Management */}
        <View style={styles.customerCenterCard}>
          <View style={styles.customerCenterHeader}>
            <Ionicons name="card-outline" size={20} color="#A855F7" />
            <Text style={styles.customerCenterTitle}>Subscription & Customer Center</Text>
          </View>
          <Text style={styles.customerCenterDesc}>
            Manage your App Store / Google Play subscription, switch plans, or request refunds through the RevenueCat Customer Center.
          </Text>
          <View style={styles.customerCenterBtnRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleLaunchCustomerCenter}
              style={styles.customerCenterBtn}>
              <Ionicons name="person-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.customerCenterBtnText}>Open Customer Center</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleRestore}
              style={styles.restoreOutlineBtn}>
              <Text style={styles.restoreOutlineText}>Restore Purchases</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Guarantee Banner */}
        <View style={styles.guaranteeBox}>
          <Ionicons name="shield-checkmark" size={20} color="#10B981" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guaranteeTitle}>Cancel Anytime</Text>
            <Text style={styles.guaranteeText}>
              No long term commitments. Downgrade or pause your subscription whenever you wish from the Customer Center.
            </Text>
          </View>
        </View>

        {/* Legal Compliance Links (Apple StoreKit Requirement) */}
        <View style={styles.legalLinksRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/legal')}>
            <Text style={styles.legalLinkText}>Terms of Service (EULA)</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>•</Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/legal')}>
            <Text style={styles.legalLinkText}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerWrap: {
    paddingHorizontal: Spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.huge,
    gap: 16,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#161A28',
    borderWidth: 1,
    borderColor: '#262D42',
    alignItems: 'center',
    justifyContent: 'center',
  },
  restoreHeaderBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  restoreHeaderText: {
    fontSize: 12,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  proActiveBanner: {
    backgroundColor: 'rgba(192, 132, 252, 0.12)',
    borderRadius: BorderRadius.xl,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(192, 132, 252, 0.4)',
    gap: 12,
  },
  proBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  proActiveTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#C084FC',
    letterSpacing: 0.5,
  },
  proActiveSub: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 2,
    lineHeight: 16,
  },
  customerCenterActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#8B5CF6',
    paddingVertical: 8,
    borderRadius: BorderRadius.lg,
  },
  customerCenterActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subheadline: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    maxWidth: 320,
  },
  paywallLaunchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: BorderRadius.full,
    marginTop: 16,
    ...Shadows.glow,
  },
  paywallLaunchText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  switcherContainer: {
    flexDirection: 'row',
    backgroundColor: '#10131E',
    borderRadius: BorderRadius.full,
    padding: 4,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#22283A',
  },
  switchTab: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchTabSelected: {
    backgroundColor: '#8B5CF6',
    ...Shadows.subtle,
  },
  switchTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  switchTabTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  discountBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
  },
  rcPackageSection: {
    gap: 8,
  },
  sectionHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  rcPackageList: {
    gap: 8,
  },
  rcPackageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#131726',
    padding: 14,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: '#22283C',
    gap: 10,
  },
  rcPackageTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  rcPackageDesc: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  popularBadge: {
    backgroundColor: 'rgba(192, 132, 252, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C084FC',
  },
  rcPriceTag: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  rcPriceText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  plansList: {
    gap: 12,
  },
  customerCenterCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: '#23293D',
    gap: 10,
  },
  customerCenterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerCenterTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  customerCenterDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  customerCenterBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  customerCenterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
  },
  customerCenterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  restoreOutlineBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: '#333E5A',
    justifyContent: 'center',
  },
  restoreOutlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  guaranteeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: '#23293D',
    marginTop: 4,
  },
  guaranteeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  guaranteeText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginTop: 2,
  },
  legalLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  legalLinkText: {
    fontSize: 11,
    color: '#94A3B8',
    textDecorationLine: 'underline',
  },
  legalDot: {
    fontSize: 11,
    color: '#64748B',
  },
});

