import PostHog from 'posthog-react-native';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const rawApiKey = Constants.expoConfig?.extra?.posthogProjectToken as
  | string
  | undefined;
const rawHost = Constants.expoConfig?.extra?.posthogHost as string | undefined;

const apiKey = rawApiKey?.trim();
const host = rawHost?.trim();
const isPostHogConfigured =
  !!apiKey && apiKey !== '' && apiKey !== 'phc_your_project_token_here';

if (!isPostHogConfigured) {
  console.warn(
    'PostHog project token not configured. Analytics will be disabled. ' +
      'Set POSTHOG_PROJECT_TOKEN in your .env file to enable analytics.',
  );
}

export const posthog = new PostHog(apiKey || 'placeholder_key', {
  ...(host ? { host } : {}),
  disabled: !isPostHogConfigured,
  // Web / disabled: avoid file-storage crash when AsyncStorage/FS is unavailable
  persistence: Platform.OS === 'web' || !isPostHogConfigured ? 'memory' : 'file',
  captureAppLifecycleEvents: true,
  flushAt: 20,
  flushInterval: 10000,
  maxBatchSize: 100,
  maxQueueSize: 1000,
  preloadFeatureFlags: true,
  sendFeatureFlagEvent: true,
  featureFlagsRequestTimeoutMs: 10000,
  requestTimeout: 10000,
  fetchRetryCount: 3,
  fetchRetryDelay: 3000,
});
