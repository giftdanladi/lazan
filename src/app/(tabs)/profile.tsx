import React, { useState } from 'react';
import { Header } from '@/components/common/Header';
import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { SUBSCRIPTION_PLANS } from '@/data/plans';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

interface SettingItem {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  value?: string;
  badge?: string;
}

interface SettingSection {
  title: string;
  items: SettingItem[];
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
];

const VIDEO_STYLES = [
  { id: 'Cinematic', label: 'Cinematic', desc: 'Hollywood film camera depth & anamorphic flare', icon: 'film-outline' },
  { id: 'Anime', label: 'Anime', desc: 'Vibrant Japanese animation & expressive colors', icon: 'color-palette-outline' },
  { id: '3D Animation', label: '3D Animation', desc: 'Stylized Disney / Pixar CGI character aesthetic', icon: 'cube-outline' },
  { id: 'Cyberpunk', label: 'Cyberpunk', desc: 'Neon reflections, rain & high-tech futuristic vibe', icon: 'sparkles-outline' },
  { id: 'Photorealistic', label: 'Photorealistic', desc: 'Raw 4K documentary lighting & realism', icon: 'camera-outline' },
  { id: 'Retro Film', label: 'Retro Film', desc: '35mm vintage grain with nostalgic warm grading', icon: 'videocam-outline' },
];

const ASPECT_RATIOS = [
  { id: '9:16', label: '9:16 (Portrait)', desc: 'Best for TikTok, Instagram Reels, and YouTube Shorts', icon: 'phone-portrait-outline' },
  { id: '16:9', label: '16:9 (Landscape)', desc: 'Best for YouTube, Cinema screens, and Desktop', icon: 'phone-landscape-outline' },
  { id: '1:1', label: '1:1 (Square)', desc: 'Best for Instagram Feed, LinkedIn, and Square posts', icon: 'square-outline' },
];

const VOICE_MODELS = [
  { id: 'Neural Female', label: 'Neural Female', desc: 'Expressive, natural, crystal-clear narration', icon: 'mic-outline' },
  { id: 'Cinema Male', label: 'Cinema Male', desc: 'Deep, dramatic movie trailer narrator voice', icon: 'mic-circle-outline' },
  { id: 'Warm British', label: 'Warm British', desc: 'Cultured, articulate documentary narrative', icon: 'globe-outline' },
  { id: 'Spatial US', label: 'Spatial US', desc: 'Energetic, modern commercial presenter voice', icon: 'volume-high-outline' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, videos, logout, resetOnboarding, updateUserProfile } = useApp();

  const [activeModal, setActiveModal] = useState<'profile' | 'style' | 'ratio' | 'voice' | null>(null);
  const [nameInput, setNameInput] = useState(user.name);
  const [roleInput, setRoleInput] = useState(user.role || 'AI Filmmaker');
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar);

  const defaultStyle = user.defaultStyle || 'Cinematic';
  const defaultRatio = user.defaultRatio || '9:16';
  const defaultVoice = user.defaultVoice || 'Neural Female';
  const notificationsActive = user.notificationsEnabled !== false;
  const twoFactorActive = user.twoFactorEnabled !== false;

  const dynamicSections: SettingSection[] = [
    {
      title: 'Studio Preferences',
      items: [
        { id: 'style', label: 'Default Video Style', icon: 'color-palette-outline', value: defaultStyle },
        { id: 'ratio', label: 'Default Aspect Ratio', icon: 'crop-outline', value: defaultRatio },
        { id: 'voice', label: 'Voice Model', icon: 'mic-outline', value: defaultVoice },
        {
          id: 'notifications',
          label: 'Push Notifications',
          icon: 'notifications-outline',
          badge: notificationsActive ? 'Active' : 'Muted',
        },
        { id: 'onboarding', label: 'Replay Studio Onboarding', icon: 'sparkles-outline' },
      ],
    },
    {
      title: 'Account & Security',
      items: [
        { id: 'account', label: 'Creator Profile', icon: 'person-outline', value: 'Edit details' },
        { id: 'billing', label: 'Buy AI Credits', icon: 'flash-outline', value: `${user.creditsRemaining} credits` },
        {
          id: 'security',
          label: 'Two-Factor Authentication',
          icon: 'shield-checkmark-outline',
          badge: twoFactorActive ? 'Enabled' : 'Disabled',
        },
      ],
    },
    {
      title: 'Support & Community',
      items: [
        { id: 'help', label: 'Help & Knowledge Base', icon: 'help-circle-outline', badge: 'Newbie Guide' },
        { id: 'discord', label: 'Creator Community Discord', icon: 'logo-discord', value: '12k Members' },
        { id: 'privacy', label: 'Privacy & Terms (EULA)', icon: 'document-text-outline' },
      ],
    },
  ];

  const currentPlanObj = SUBSCRIPTION_PLANS.find((p) => p.id === user.plan) || SUBSCRIPTION_PLANS[1];

  // Floating tab bar clearance
  const tabbarBottom = insets.bottom > 0 ? insets.bottom + 4 : 16;
  const tabbarHeight = 74;
  const bottomScrollPadding = tabbarBottom + tabbarHeight + 28;

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of your creator account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  const handleSettingPress = async (id: string, label: string) => {
    if (id === 'help') {
      router.push('/help');
      return;
    }
    if (id === 'billing') {
      router.push('/credits');
      return;
    }
    if (id === 'privacy') {
      router.push('/legal');
      return;
    }
    if (id === 'onboarding') {
      await resetOnboarding();
      router.replace('/onboarding');
      return;
    }
    if (id === 'account') {
      setNameInput(user.name);
      setRoleInput(user.role || 'AI Filmmaker');
      setSelectedAvatar(user.avatar);
      setActiveModal('profile');
      return;
    }
    if (id === 'style') {
      setActiveModal('style');
      return;
    }
    if (id === 'ratio') {
      setActiveModal('ratio');
      return;
    }
    if (id === 'voice') {
      setActiveModal('voice');
      return;
    }
    if (id === 'notifications') {
      const next = !notificationsActive;
      updateUserProfile({ notificationsEnabled: next });
      Alert.alert(
        next ? 'Notifications Enabled 🔔' : 'Notifications Muted 🔕',
        next
          ? 'You will receive alerts when your video generation finishes and renders are ready.'
          : 'Video ready notifications have been muted.'
      );
      return;
    }
    if (id === 'security') {
      const next = !twoFactorActive;
      updateUserProfile({ twoFactorEnabled: next });
      Alert.alert(
        next ? '2FA Enabled 🔒' : '2FA Disabled',
        next
          ? 'Two-Factor Authentication is active for your studio account.'
          : 'Two-Factor Authentication has been disabled.'
      );
      return;
    }
    if (id === 'discord') {
      Linking.openURL('https://discord.gg/lazan').catch(() => {
        Alert.alert('Creator Discord', 'Join 12,000+ creators sharing prompts and AI video techniques!');
      });
      return;
    }
  };

  const handleSaveProfile = () => {
    if (!nameInput.trim()) {
      Alert.alert('Name Required', 'Please enter a creator display name.');
      return;
    }
    updateUserProfile({
      name: nameInput.trim(),
      role: roleInput.trim() || 'AI Filmmaker',
      avatar: selectedAvatar,
    });
    setActiveModal(null);
    Alert.alert('Profile Updated! ✨', 'Your creator profile details have been saved.');
  };

  const creditPercentage = Math.round((user.creditsRemaining / user.totalCredits) * 100);
  const totalMinutes = videos.reduce((acc, v) => acc + (v.durationSeconds || 60), 0) / 60;
  const totalRenderedText = totalMinutes > 0 ? `${totalMinutes.toFixed(1)}m` : '0m';
  const memberIdText = user.isGuest
    ? 'Guest Explorer'
    : user.uid
      ? `ID: ${user.uid.slice(0, 10).toUpperCase()}`
      : 'ID: LZ-CREATOR';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header */}
      <View style={styles.headerWrap}>
        <Header
          title="Creator Studio"
          subtitle="Account & subscription"
          rightAction={
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/credits')}
              style={styles.headerCreditPill}>
              <Ionicons name="flash" size={13} color="#C4B5FD" />
              <Text style={styles.headerCreditText}>{user.creditsRemaining}</Text>
            </TouchableOpacity>
          }
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomScrollPadding },
        ]}>
        {/* 1. CREATOR PROFILE HERO CARD */}
        <View style={styles.creatorCard}>
          {/* Subtle Specular Highlight */}
          <LinearGradient
            colors={['transparent', 'rgba(255, 255, 255, 0.2)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.specularLine}
          />

          <View style={styles.creatorProfileRow}>
            {/* Glowing Avatar Ring */}
            <LinearGradient
              colors={['#6366F1', '#8B5CF6', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarGradientRing}>
              <Image
                source={{ uri: user.avatar }}
                style={styles.avatar}
                contentFit="cover"
              />
            </LinearGradient>

            <View style={styles.creatorInfo}>
              <View style={styles.creatorNameRow}>
                <Text style={styles.creatorName}>{user.name}</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setNameInput(user.name);
                    setRoleInput(user.role || 'AI Filmmaker');
                    setSelectedAvatar(user.avatar);
                    setActiveModal('profile');
                  }}
                  style={styles.creatorPlanBadge}>
                  <Ionicons name="sparkles" size={11} color="#C4B5FD" />
                  <Text style={styles.creatorPlanText}>{user.role || 'Creator Studio'}</Text>
                  <Ionicons name="pencil" size={10} color="#C4B5FD" style={{ marginLeft: 3 }} />
                </TouchableOpacity>
              </View>
              <Text style={styles.creatorEmail}>{user.email}</Text>
              <Text style={styles.creatorMemberId}>{memberIdText}</Text>
            </View>
          </View>

          {/* Quick Studio Metrics Bar */}
          <View style={styles.metricsBar}>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{videos.length}</Text>
              <Text style={styles.metricLabel}>Creations</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{totalRenderedText}</Text>
              <Text style={styles.metricLabel}>Rendered</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{user.creditsRemaining}</Text>
              <Text style={styles.metricLabel}>AI Credits</Text>
            </View>
          </View>
        </View>

        {/* 2. AI CREDITS & COMPUTE CARD (Responsive & Overflow-proof) */}
        <View style={styles.creditsCard}>
          {/* Subtle Top Specular */}
          <LinearGradient
            colors={['transparent', 'rgba(139, 92, 246, 0.35)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.specularLine}
          />

          <View style={styles.creditsTopRow}>
            {/* Left: Counter & Label */}
            <View style={styles.creditsLabelCol}>
              <View style={styles.creditsOverlineRow}>
                <View style={styles.creditsIconSmall}>
                  <Ionicons name="flash" size={12} color="#C4B5FD" />
                </View>
                <Text style={styles.creditsSectionOverline}>AI GENERATION CREDITS</Text>
              </View>

              <View style={styles.creditsNumberRow}>
                <Text style={styles.creditsLargeVal}>{user.creditsRemaining}</Text>
                <Text style={styles.creditsTotalVal}>/ {user.totalCredits} available</Text>
              </View>
            </View>

            {/* Right: Buy Credits Pill (Never overflows!) */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/credits')}
              style={styles.buyCreditsButton}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.buyCreditsGradient}>
                <Ionicons name="add-circle" size={15} color="#FFFFFF" />
                <Text style={styles.buyCreditsText}>Buy Credits</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Progress Bar */}
          <View style={styles.creditProgressTrack}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.creditProgressFill,
                { width: `${Math.max(6, Math.min(100, creditPercentage))}%` },
              ]}
            />
          </View>

          <View style={styles.progressFootRow}>
            <Text style={styles.progressSubtext}>Credits never expire • Instant AI rendering</Text>
            <View style={styles.percentBadge}>
              <Text style={styles.percentBadgeText}>{creditPercentage}% Remaining</Text>
            </View>
          </View>
        </View>

        {/* 3. CURRENT MEMBERSHIP PLAN CARD (Commented out for now while only consumables are active) */}
        {/*
        <View style={styles.planCard}>
          <LinearGradient
            colors={['transparent', 'rgba(255, 255, 255, 0.2)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.specularLine}
          />

          <View style={styles.planCardTopRow}>
            <View style={styles.planInfoBlock}>
              <Text style={styles.planSectionLabel}>MEMBERSHIP TIER</Text>
              <View style={styles.planTitleRow}>
                <Text style={styles.planNameText}>{currentPlanObj.name}</Text>
                <View style={styles.pricePill}>
                  <Text style={styles.pricePillText}>{currentPlanObj.priceString}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/pricing')}
              style={styles.managePlanBtn}>
              <Text style={styles.managePlanBtnText}>Manage Plan</Text>
              <Ionicons name="chevron-forward" size={14} color="#C4B5FD" />
            </TouchableOpacity>
          </View>

          <View style={styles.featurePillsRow}>
            <View style={styles.featurePill}>
              <Ionicons name="checkmark-circle" size={12} color="#10B981" />
              <Text style={styles.featurePillText}>{currentPlanObj.resolution}</Text>
            </View>
            <View style={styles.featurePill}>
              <Ionicons name="checkmark-circle" size={12} color="#10B981" />
              <Text style={styles.featurePillText}>{currentPlanObj.maxDurationLabel}</Text>
            </View>
            <View style={styles.featurePill}>
              <Ionicons name="checkmark-circle" size={12} color="#10B981" />
              <Text style={styles.featurePillText}>All 9 Styles</Text>
            </View>
          </View>
        </View>
        */}

        {/* 4. SETTINGS GROUPS */}
        {dynamicSections.map((section, idx) => (
          <View key={idx} style={styles.settingsGroup}>
            <Text style={styles.settingsGroupTitle}>{section.title}</Text>
            <View style={styles.settingsListCard}>
              {section.items.map((item, itemIdx) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.7}
                  onPress={() => handleSettingPress(item.id, item.label)}
                  style={[
                    styles.settingsItemRow,
                    itemIdx < section.items.length - 1 && styles.settingsBorderBottom,
                  ]}>
                  <View style={styles.settingsItemLeft}>
                    <View style={styles.settingIconWrap}>
                      <Ionicons
                        name={item.icon as keyof typeof Ionicons.glyphMap}
                        size={17}
                        color="#A855F7"
                      />
                    </View>
                    <Text style={styles.settingItemLabel}>{item.label}</Text>
                  </View>

                  <View style={styles.settingsItemRight}>
                    {item.value && (
                      <Text style={styles.settingItemValue}>{item.value}</Text>
                    )}
                    {item.badge && (
                      <View style={styles.activeSettingBadge}>
                        <Text style={styles.activeSettingBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                    <Ionicons
                      name="chevron-forward"
                      size={15}
                      color="#64748B"
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* 5. SIGN OUT BUTTON */}
        <View style={styles.signOutWrapper}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSignOut}
            style={styles.signOutButton}>
            <Ionicons name="log-out-outline" size={18} color="#F87171" />
            <Text style={styles.signOutText}>Sign Out of Studio</Text>
          </TouchableOpacity>
        </View>

        {/* Engine Footer */}
        <Text style={styles.versionFooter}>
          Lazan Neural Studio v1.2.0 • AI Engine SDK 57
        </Text>
      </ScrollView>

      {/* MODAL 1: EDIT CREATOR PROFILE */}
      <Modal
        visible={activeModal === 'profile'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setActiveModal(null)}>
          <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Edit Creator Profile</Text>
                <Text style={styles.modalSubtitle}>Customize your name, role, and studio avatar</Text>
              </View>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Choose Avatar */}
            <Text style={styles.modalLabel}>SELECT STUDIO AVATAR</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatarScroll}>
              {PRESET_AVATARS.map((url, idx) => {
                const isSelected = selectedAvatar === url;
                return (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => setSelectedAvatar(url)}
                    style={[styles.avatarOption, isSelected && styles.avatarOptionSelected]}>
                    <Image source={{ uri: url }} style={styles.avatarThumb} contentFit="cover" />
                    {isSelected && (
                      <View style={styles.avatarCheckBadge}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Name Input */}
            <Text style={styles.modalLabel}>DISPLAY NAME</Text>
            <TextInput
              style={styles.textInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="e.g. Alex Rivera"
              placeholderTextColor="#64748B"
            />

            {/* Role Input */}
            <Text style={styles.modalLabel}>CREATOR TITLE / ROLE</Text>
            <TextInput
              style={styles.textInput}
              value={roleInput}
              onChangeText={setRoleInput}
              placeholder="e.g. AI Filmmaker, Creative Director"
              placeholderTextColor="#64748B"
            />

            {/* Actions */}
            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                onPress={() => setActiveModal(null)}
                style={styles.modalCancelBtn}>
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveProfile}
                style={styles.modalSaveBtn}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalSaveBtnGrad}>
                  <Text style={styles.modalSaveBtnText}>Save Profile</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* MODAL 2: DEFAULT VIDEO STYLE PICKER */}
      <Modal
        visible={activeModal === 'style'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setActiveModal(null)}>
          <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Default Video Style</Text>
                <Text style={styles.modalSubtitle}>Applied automatically when creating new videos</Text>
              </View>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerOptionsList}>
              {VIDEO_STYLES.map((style) => {
                const isSelected = defaultStyle === style.id;
                return (
                  <TouchableOpacity
                    key={style.id}
                    onPress={() => {
                      updateUserProfile({ defaultStyle: style.id });
                      setActiveModal(null);
                    }}
                    style={[styles.pickerOptionRow, isSelected && styles.pickerOptionSelected]}>
                    <View style={styles.pickerIconWrap}>
                      <Ionicons
                        name={style.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color={isSelected ? '#C4B5FD' : '#8B5CF6'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pickerOptionTitle}>{style.label}</Text>
                      <Text style={styles.pickerOptionDesc}>{style.desc}</Text>
                    </View>
                    <View style={[styles.pickerRadio, isSelected && styles.pickerRadioSelected]}>
                      {isSelected && <View style={styles.pickerRadioInner} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* MODAL 3: DEFAULT ASPECT RATIO PICKER */}
      <Modal
        visible={activeModal === 'ratio'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setActiveModal(null)}>
          <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Default Aspect Ratio</Text>
                <Text style={styles.modalSubtitle}>Format standard for your social channels</Text>
              </View>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerOptionsList}>
              {ASPECT_RATIOS.map((ratio) => {
                const isSelected = defaultRatio === ratio.id;
                return (
                  <TouchableOpacity
                    key={ratio.id}
                    onPress={() => {
                      updateUserProfile({ defaultRatio: ratio.id });
                      setActiveModal(null);
                    }}
                    style={[styles.pickerOptionRow, isSelected && styles.pickerOptionSelected]}>
                    <View style={styles.pickerIconWrap}>
                      <Ionicons
                        name={ratio.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color={isSelected ? '#C4B5FD' : '#8B5CF6'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pickerOptionTitle}>{ratio.label}</Text>
                      <Text style={styles.pickerOptionDesc}>{ratio.desc}</Text>
                    </View>
                    <View style={[styles.pickerRadio, isSelected && styles.pickerRadioSelected]}>
                      {isSelected && <View style={styles.pickerRadioInner} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* MODAL 4: VOICE MODEL PICKER */}
      <Modal
        visible={activeModal === 'voice'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setActiveModal(null)}>
          <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Default Voice Model</Text>
                <Text style={styles.modalSubtitle}>Narrator voice for scripts and voiceover clips</Text>
              </View>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerOptionsList}>
              {VOICE_MODELS.map((voice) => {
                const isSelected = defaultVoice === voice.id;
                return (
                  <TouchableOpacity
                    key={voice.id}
                    onPress={() => {
                      updateUserProfile({ defaultVoice: voice.id });
                      setActiveModal(null);
                    }}
                    style={[styles.pickerOptionRow, isSelected && styles.pickerOptionSelected]}>
                    <View style={styles.pickerIconWrap}>
                      <Ionicons
                        name={voice.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color={isSelected ? '#C4B5FD' : '#8B5CF6'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pickerOptionTitle}>{voice.label}</Text>
                      <Text style={styles.pickerOptionDesc}>{voice.desc}</Text>
                    </View>
                    <View style={[styles.pickerRadio, isSelected && styles.pickerRadioSelected]}>
                      {isSelected && <View style={styles.pickerRadioInner} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  headerCreditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.35)',
  },
  headerCreditText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 4,
    gap: 16,
  },
  specularLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
  },
  // 1. HERO CREATOR CARD
  creatorCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 16,
    borderWidth: 1.2,
    borderColor: '#23293D',
    overflow: 'hidden',
    ...Shadows.card,
  },
  creatorProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarGradientRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
  },
  creatorInfo: {
    flex: 1,
  },
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  creatorName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  creatorPlanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  creatorPlanText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C4B5FD',
  },
  creatorEmail: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  creatorMemberId: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#0D0F18',
    borderRadius: BorderRadius.lg,
    paddingVertical: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#1D2336',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#1E253A',
  },
  // 2. AI CREDITS CARD (OVERFLOW PROOF)
  creditsCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(139, 92, 246, 0.28)',
    overflow: 'hidden',
    ...Shadows.card,
  },
  creditsTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  creditsLabelCol: {
    flex: 1,
  },
  creditsOverlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  creditsIconSmall: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(139, 92, 246, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditsSectionOverline: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  creditsNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
    marginTop: 4,
  },
  creditsLargeVal: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  creditsTotalVal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  buyCreditsButton: {
    flexShrink: 0,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.glow,
  },
  buyCreditsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.lg,
  },
  buyCreditsText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  creditProgressTrack: {
    height: 6,
    backgroundColor: '#0D0F18',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#1D2338',
  },
  creditProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressFootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressSubtext: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  percentBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  percentBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C4B5FD',
  },
  // 3. MEMBERSHIP PLAN CARD
  planCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    padding: 16,
    borderWidth: 1.2,
    borderColor: '#23293D',
    overflow: 'hidden',
    ...Shadows.card,
  },
  planCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  planInfoBlock: {
    flex: 1,
  },
  planSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  planNameText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  pricePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pricePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#10B981',
  },
  managePlanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  managePlanBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C4B5FD',
  },
  featurePillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0D0F18',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: '#1D2336',
  },
  featurePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  // 4. SETTINGS GROUPS
  settingsGroup: {
    gap: 8,
  },
  settingsGroupTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  settingsListCard: {
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: '#23293D',
    ...Shadows.card,
  },
  settingsItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  settingsBorderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: '#1A2033',
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0D0F18',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1E253A',
  },
  settingItemLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  settingsItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingItemValue: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  activeSettingBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeSettingBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
  },
  // 5. SIGN OUT BUTTON
  signOutWrapper: {
    marginTop: 6,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    paddingVertical: 14,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F87171',
  },
  versionFooter: {
    textAlign: 'center',
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  // MODALS
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#121522',
    borderRadius: BorderRadius.xl,
    borderWidth: 1.2,
    borderColor: '#23293D',
    padding: 20,
    gap: 12,
    ...Shadows.card,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2033',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1A2033',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  textInput: {
    backgroundColor: '#0B0D15',
    borderWidth: 1,
    borderColor: '#23293D',
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 14,
  },
  avatarScroll: {
    gap: 10,
    paddingVertical: 6,
  },
  avatarOption: {
    width: 52,
    height: 52,
    borderRadius: 26,
    padding: 2,
    position: 'relative',
  },
  avatarOptionSelected: {
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  avatarThumb: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  avatarCheckBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#121522',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#1E253A',
    borderRadius: BorderRadius.md,
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  modalSaveBtn: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  modalSaveBtnGrad: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  modalSaveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pickerOptionsList: {
    gap: 8,
    paddingVertical: 4,
  },
  pickerOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#0F121C',
    borderWidth: 1,
    borderColor: '#1E253A',
    borderRadius: BorderRadius.lg,
    padding: 12,
  },
  pickerOptionSelected: {
    borderColor: '#8B5CF6',
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
  },
  pickerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#161B2B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pickerOptionDesc: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  pickerRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerRadioSelected: {
    borderColor: '#8B5CF6',
  },
  pickerRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#8B5CF6',
  },
});
