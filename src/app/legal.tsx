import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Header } from '@/components/common/Header';
import { Colors, BorderRadius, Shadows, Spacing } from '@/constants/theme';

export const APPLE_STANDARD_EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const PRIVACY_POLICY_URL = 'https://lazan.ai/privacy';

export default function LegalScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');

  const handleOpenExternalEULA = async () => {
    try {
      await WebBrowser.openBrowserAsync(APPLE_STANDARD_EULA_URL);
    } catch {
      // fallback
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <Header
          title="Legal & Compliance"
          showBack
          onBack={() => router.back()}
          rightAction={
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.back()}
              style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          }
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setActiveTab('terms')}
          style={[styles.tabBtn, activeTab === 'terms' && styles.tabBtnActive]}>
          <Text style={[styles.tabText, activeTab === 'terms' && styles.tabTextActive]}>
            Terms of Service (EULA)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setActiveTab('privacy')}
          style={[styles.tabBtn, activeTab === 'privacy' && styles.tabBtnActive]}>
          <Text style={[styles.tabText, activeTab === 'privacy' && styles.tabTextActive]}>
            Privacy Policy
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {activeTab === 'terms' ? (
          <View style={styles.contentCard}>
            <View style={styles.externalLinkRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.docTitle}>End User License Agreement</Text>
                <Text style={styles.docUpdated}>Last Updated: November 2026</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleOpenExternalEULA}
                style={styles.openExternalBtn}>
                <Ionicons name="open-outline" size={14} color="#C084FC" />
                <Text style={styles.openExternalText}>Apple EULA</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>1. Acceptance of Terms</Text>
              <Text style={styles.paragraph}>
                By downloading, accessing, or using Lazan AI Studio ("the Application"), you agree to be bound by these Terms of Service and Apple's Standard Licensed Application End User License Agreement (EULA). If you do not agree, do not use the Application.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>2. AI Content & Generative Media</Text>
              <Text style={styles.paragraph}>
                Lazan utilizes advanced generative machine learning models to synthesize video scenes, audio narration, and screenplay direction. You retain ownership of your generated video files subject to these Terms. You agree not to generate illegal, defamatory, sexually explicit, hateful, or rights-infringing content.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>3. Subscriptions & Billing</Text>
              <Text style={styles.paragraph}>
                • Subscriptions auto-renew unless canceled at least 24 hours prior to the end of the current billing period.{'\n'}
                • Your Apple ID or Google Play account will be charged at confirmation of purchase.{'\n'}
                • You can manage, cancel, or switch subscriptions anytime through your device account settings or the in-app Customer Center.{'\n'}
                • Unused portions of complimentary trials are forfeited upon purchasing a subscription.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>4. Commercial License & Brand Assets</Text>
              <Text style={styles.paragraph}>
                When uploading logos, flyers, or collateral, you warrant that you possess all intellectual property rights. Lazan applies your assets solely as an overlay/watermark and aesthetic director reference for your specific projects.
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.contentCard}>
            <Text style={styles.docTitle}>Privacy Policy</Text>
            <Text style={styles.docUpdated}>Last Updated: November 2026</Text>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>1. Information We Collect</Text>
              <Text style={styles.paragraph}>
                • Account Information: Name, email address, and authentication tokens via Firebase Auth.{'\n'}
                • Generation Inputs: Prompts, screenplay scripts, style selections, and uploaded brand logos/flyers.{'\n'}
                • Subscription Data: Purchase receipts, entitlements, and transactions processed anonymously via RevenueCat and the Apple/Google App Stores.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>2. How We Use Your Information</Text>
              <Text style={styles.paragraph}>
                Your data is strictly utilized to render your AI video productions, verify subscription entitlements, and provide customer support. We do not sell your personal data to third parties or data brokers.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>3. Data Security & Storage</Text>
              <Text style={styles.paragraph}>
                All video renders and metadata are transmitted using industry-standard TLS encryption. You can delete your videos or delete your account at any time from the app settings.
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeader}>4. Contact Us</Text>
              <Text style={styles.paragraph}>
                If you have privacy inquiries or wish to request data deletion, contact us at privacy@lazan.ai.
              </Text>
            </View>
          </View>
        )}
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
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    backgroundColor: '#10131E',
    borderRadius: BorderRadius.full,
    padding: 4,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#22283A',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  tabBtnActive: {
    backgroundColor: '#8B5CF6',
    ...Shadows.subtle,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.huge,
  },
  contentCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: '#22283C',
    gap: 16,
  },
  externalLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1F30',
  },
  docTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  docUpdated: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  openExternalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(192, 132, 252, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(192, 132, 252, 0.3)',
  },
  openExternalText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C084FC',
  },
  sectionBlock: {
    gap: 6,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  paragraph: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
  },
});

