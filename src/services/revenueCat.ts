import { Platform, Alert } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PurchasesError,
  PurchasesOffering,
  PurchasesOfferings,
  PurchasesPackage,
  PurchasesStoreProduct,
  PURCHASES_ERROR_CODE,
} from 'react-native-purchases';
import RevenueCatUI, { PAYWALL_RESULT } from 'react-native-purchases-ui';

export type {
  PurchasesPackage,
  PurchasesOffering,
  PurchasesOfferings,
  PurchasesStoreProduct,
  CustomerInfo,
};

/**
 * Check if the app is currently executing inside the generic Expo Go client.
 * Native StoreKit (Apple In-App Purchases) is not available inside Expo Go.
 */
export const isRunningInExpoGo = (): boolean => {
  return (
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    (Constants as any).appOwnership === 'expo'
  );
};

/**
 * RevenueCat Configuration Constants
 * - In Expo Go: RevenueCat requires a Test Store key (starts with 'test_')
 * - In Production / Development Builds (EAS / native): Uses the live Apple/Google key ('appl_...')
 */
const REVENUECAT_PRODUCTION_KEY = process.env.EXPO_PUBLIC_REVENUE_CAT || '';

export const REVENUECAT_GOOGLE_KEY =
  REVENUECAT_PRODUCTION_KEY ||
  process.env.EXPO_PUBLIC_REVENUE_CAT_GOOGLE ||
  '';

export const REVENUECAT_APPLE_KEY =
  REVENUECAT_PRODUCTION_KEY ||
  process.env.EXPO_PUBLIC_REVENUE_CAT_APPLE ||
  '';

export const REVENUECAT_TEST_KEY =
  process.env.EXPO_PUBLIC_REVENUE_CAT_TEST || '';

export const getRevenueCatApiKey = (): string => {
  if (isRunningInExpoGo()) {
    // Expo Go cannot use native StoreKit keys (appl_...)
    if (REVENUECAT_TEST_KEY) {
      return REVENUECAT_TEST_KEY;
    }
    // If the main key happens to be a test key, allow it
    if (process.env.EXPO_PUBLIC_REVENUE_CAT?.startsWith('test_')) {
      return process.env.EXPO_PUBLIC_REVENUE_CAT;
    }
    return '';
  }

  return (
    Platform.select({
      ios: REVENUECAT_APPLE_KEY,
      android: REVENUECAT_GOOGLE_KEY,
      default: process.env.EXPO_PUBLIC_REVENUE_CAT || '',
    }) || ''
  );
};

export const REVENUECAT_API_KEY = getRevenueCatApiKey();

// Entitlement configuration commented out for now while only consumable credit packages are added
// export const ENTITLEMENT_ID = 'lazan_pro';
export const ENTITLEMENT_ID = 'lazan_pro';

export const PRODUCT_IDENTIFIERS = {
  LIFETIME: 'lifetime',
  YEARLY: 'yearly',
  MONTHLY: 'monthly',
} as const;

export const CREDIT_PRODUCT_IDENTIFIERS = {
  STARTER: 'starter',
  PLUS: 'plus',
  LARGE: 'large',
} as const;

let isConfigured = false;

/**
 * Initialize RevenueCat SDK
 * Safe to call on all platforms (gracefully handles web/simulator).
 */
export async function initRevenueCat(appUserId?: string): Promise<boolean> {
  if (isConfigured) return true;

  try {
    if (Platform.OS === 'web') {
      console.log('[RevenueCat] Web platform detected; native in-app purchases are bypassed.');
      return false;
    }

    const apiKey = getRevenueCatApiKey();
    if (!apiKey) {
      if (isRunningInExpoGo()) {
        console.warn(
          '[RevenueCat] Running inside Expo Go without EXPO_PUBLIC_REVENUE_CAT_TEST. StoreKit is only available in Development / EAS standalone builds (appl_...). Mock/Test purchases disabled in Expo Go.'
        );
      } else {
        console.warn('[RevenueCat] Missing RevenueCat API key.');
      }
      return false;
    }

    if (isRunningInExpoGo() && !apiKey.startsWith('test_')) {
      console.warn(
        '[RevenueCat] Native StoreKit (Apple/Google key) cannot run directly in Expo Go. Use EXPO_PUBLIC_REVENUE_CAT_TEST or an EAS development build (npx expo run:ios / eas build).'
      );
      return false;
    }

    if (__DEV__) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    } else {
      Purchases.setLogLevel(LOG_LEVEL.INFO);
    }

    Purchases.configure({
      apiKey,
      appUserID: appUserId || undefined,
    });

    isConfigured = true;
    console.log('[RevenueCat] Configured successfully for Lazan.');
    return true;
  } catch (error) {
    console.warn('[RevenueCat] Initialization warning:', error);
    return false;
  }
}

/**
 * Check if the user has an active entitlement
 * Note: Temporarily commented out as only consumable packages are currently configured in App Store Connect / RevenueCat.
 */
export function hasProEntitlement(customerInfo: CustomerInfo | null | undefined): boolean {
  // Entitlement checking disabled for now while only consumable credit packs are active
  /*
  if (!customerInfo || !customerInfo.entitlements) return false;
  const entitlement =
    customerInfo.entitlements.active[ENTITLEMENT_ID] ||
    customerInfo.entitlements.active['pro'] ||
    customerInfo.entitlements.active['lazan'] ||
    customerInfo.entitlements.active['smartyai_pro'];
  return Boolean(entitlement && entitlement.isActive);
  */
  return false;
}

/**
 * Fetch fresh customer info and check entitlement
 */
export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (!isConfigured || Platform.OS === 'web') return null;

    const info = await Purchases.getCustomerInfo();
    return info;
  } catch (error) {
    console.warn('[RevenueCat] Error getting customer info:', error);
    return null;
  }
}

/**
 * Fetch available offerings and products configured in RevenueCat dashboard
 */
export async function getOfferings(): Promise<PurchasesOfferings | null> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (!isConfigured || Platform.OS === 'web') return null;

    const offerings = await Purchases.getOfferings();
    return offerings;
  } catch (error) {
    console.warn('[RevenueCat] Error fetching offerings:', error);
    return null;
  }
}

/**
 * Purchase a selected package (monthly, yearly, or lifetime)
 */
export async function purchasePackage(
  pkg: PurchasesPackage
): Promise<{ success: boolean; customerInfo?: CustomerInfo; userCancelled?: boolean; error?: string }> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (!isConfigured) {
      return {
        success: false,
        error: isRunningInExpoGo()
          ? 'In-App Purchases are disabled in Expo Go. Use a development build or Test Store key.'
          : 'Purchases are currently unavailable.',
      };
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const isPro = hasProEntitlement(customerInfo);

    return {
      success: isPro,
      customerInfo,
    };
  } catch (err: any) {
    const error = err as PurchasesError;
    if (error.userCancelled) {
      return { success: false, userCancelled: true };
    }

    let userMessage = 'Purchase could not be completed. Please try again.';
    if (error.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) {
      userMessage = 'Payment is currently pending. Your access will activate upon confirmation.';
    } else if (error.code === PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR) {
      userMessage = 'This product was already purchased. Restoring your access now.';
      await restorePurchases();
    } else if (error.message) {
      userMessage = error.message;
    }

    return { success: false, error: userMessage };
  }
}

/**
 * Fetch specific store products (e.g. consumable credit packs)
 */
export async function getStoreProducts(
  productIdentifiers: string[]
): Promise<PurchasesStoreProduct[]> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (!isConfigured || Platform.OS === 'web') {
      return [];
    }

    const products = await Purchases.getProducts(productIdentifiers);
    return products || [];
  } catch (error) {
    console.warn('[RevenueCat] Failed to fetch store products:', error);
    return [];
  }
}

/**
 * Purchase a consumable store product by product ID (e.g. 'starter', 'plus', 'large')
 */
export async function purchaseStoreProductById(productId: string): Promise<{
  success: boolean;
  customerInfo?: CustomerInfo;
  userCancelled?: boolean;
  error?: string;
}> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (Platform.OS === 'web') {
      return { success: true };
    }
    if (!isConfigured) {
      return {
        success: false,
        error: isRunningInExpoGo()
          ? 'In-App Purchases require a native development build or Test Store key in Expo Go.'
          : 'In-app purchases are currently unavailable. Please try again later.',
      };
    }

    const products = await Purchases.getProducts([productId]);
    if (!products || products.length === 0) {
      // In development / simulator or before App Store Connect approval, fallback gracefully
      return {
        success: false,
        error: `Product "${productId}" is not yet available in the store environment.`,
      };
    }

    const { customerInfo } = await Purchases.purchaseStoreProduct(products[0]);
    return { success: true, customerInfo };
  } catch (err: any) {
    const error = err as PurchasesError;
    if (error.userCancelled) {
      return { success: false, userCancelled: true };
    }

    let userMessage = 'Purchase could not be completed. Please try again.';
    if (error.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) {
      userMessage = 'Payment is currently pending. Your credits will activate upon confirmation.';
    } else if (error.message) {
      userMessage = error.message;
    }

    return { success: false, error: userMessage };
  }
}

/**
 * Restore previous purchases across devices / reinstalls
 */
export async function restorePurchases(): Promise<{
  success: boolean;
  customerInfo?: CustomerInfo;
  isPro: boolean;
  error?: string;
}> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (Platform.OS === 'web') {
      return { success: false, isPro: false, error: 'Not supported on web' };
    }
    if (!isConfigured) {
      return {
        success: false,
        isPro: false,
        error: 'RevenueCat is not configured.',
      };
    }

    const customerInfo = await Purchases.restorePurchases();
    const isPro = hasProEntitlement(customerInfo);

    return {
      success: true,
      customerInfo,
      isPro,
    };
  } catch (err: any) {
    const error = err as PurchasesError;
    return {
      success: false,
      isPro: false,
      error: error.message || 'Failed to restore purchases.',
    };
  }
}

/**
 * Presents RevenueCat's native Paywall
 * Displays full screen paywall configured on the RevenueCat dashboard.
 */
export async function presentPaywall(offering?: PurchasesOffering): Promise<PAYWALL_RESULT> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (Platform.OS === 'web' || !isConfigured) {
      Alert.alert('Store Notice', 'In-app purchases are available on iOS and Android devices.');
      return PAYWALL_RESULT.NOT_PRESENTED;
    }

    const result = await RevenueCatUI.presentPaywall({
      offering,
      displayCloseButton: true,
    });

    console.log('[RevenueCat] Paywall closed with result:', result);
    return result;
  } catch (error) {
    console.warn('[RevenueCat] Error presenting paywall:', error);
    return PAYWALL_RESULT.ERROR;
  }
}

/**
 * Presents paywall ONLY if the user does NOT already own the 'lazan_pro' entitlement
 */
export async function presentPaywallIfNeeded(): Promise<PAYWALL_RESULT> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (Platform.OS === 'web') {
      return PAYWALL_RESULT.NOT_PRESENTED;
    }

    // Entitlement checking commented out for now while only consumables are configured
    /*
    const result = await RevenueCatUI.presentPaywallIfNeeded({
      requiredEntitlementIdentifier: ENTITLEMENT_ID,
      displayCloseButton: true,
    });
    return result;
    */
    return PAYWALL_RESULT.NOT_PRESENTED;
  } catch (error) {
    console.warn('[RevenueCat] Error presenting paywall if needed:', error);
    return PAYWALL_RESULT.ERROR;
  }
}

/**
 * Presents RevenueCat Customer Center (Self-service subscription management,
 * refund requests, cancellations, and plan switching)
 */
export async function presentCustomerCenter(): Promise<boolean> {
  try {
    if (!isConfigured) {
      await initRevenueCat();
    }
    if (Platform.OS === 'web') {
      Alert.alert('Customer Center', 'Customer Center is available on native devices.');
      return false;
    }

    await RevenueCatUI.presentCustomerCenter();
    return true;
  } catch (error) {
    console.warn('[RevenueCat] Error presenting Customer Center:', error);
    return false;
  }
}

/**
 * Sync logged-in authenticated user ID with RevenueCat
 */
export async function loginUser(userId: string): Promise<CustomerInfo | null> {
  try {
    if (!isConfigured) {
      await initRevenueCat(userId);
    }
    if (Platform.OS === 'web') return null;

    const { customerInfo } = await Purchases.logIn(userId);
    return customerInfo;
  } catch (error) {
    console.warn('[RevenueCat] Error logging in user to RevenueCat:', error);
    return null;
  }
}

/**
 * Logout and reset anonymous user ID on sign out
 */
export async function logoutUser(): Promise<CustomerInfo | null> {
  try {
    if (!isConfigured || Platform.OS === 'web') return null;
    const customerInfo = await Purchases.logOut();
    return customerInfo;
  } catch (error) {
    console.warn('[RevenueCat] Error logging out user from RevenueCat:', error);
    return null;
  }
}
