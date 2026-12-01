import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
import ListHeading from "@/components/ListHeading";
import SubscriptionCard from "@/components/SubscriptionCard";
import UpcomingSubscriptionCard from "@/components/UpcomingSubscriptionCard";
import { HOME_BALANCE } from "@/constants/data";
import { icons } from "@/constants/icon";
import images from "@/constants/images";
import { colors, spacing } from "@/constants/them";
import { useSubscriptionStore } from "@/lib/subscriptionStore";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useUser } from "@clerk/expo";
import dayjs from "dayjs";
import { Image } from "expo-image";
import { useMemo, useState } from "react";
import { usePostHog } from "posthog-react-native";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const balance = {
  amount: formatCurrency(HOME_BALANCE.amount),
  nextRenewalDate: formatDate(HOME_BALANCE.nextRenewalDate),
};

export default function HomeScreen() {
  const { user } = useUser();
  const posthog = usePostHog();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { subscriptions, addSubscription } = useSubscriptionStore();

  const upcomingSubscriptions = useMemo(() => {
    const now = dayjs();
    const nextWeek = now.add(7, "days");

    return subscriptions
      .filter(
        (sub) =>
          sub.status === "active" &&
          !!sub.renewalDate &&
          dayjs(sub.renewalDate).isAfter(now) &&
          dayjs(sub.renewalDate).isBefore(nextWeek),
      )
      .sort((a, b) =>
        dayjs(a.renewalDate).diff(dayjs(b.renewalDate)),
      )
      .map((sub) => ({
        id: sub.id,
        icon: sub.icon,
        name: sub.name,
        price: sub.price,
        currency: sub.currency,
        daysLeft: Math.max(
          1,
          dayjs(sub.renewalDate)
            .startOf("day")
            .diff(dayjs().startOf("day"), "day"),
        ),
      }));
  }, [subscriptions]);

  const displayName =
    user?.firstName ||
    user?.fullName ||
    user?.emailAddresses[0]?.emailAddress ||
    "User";

  const handleSubscriptionPress = (item: Subscription) => {
    const isExpanding = expandedId !== item.id;
    setExpandedId((current) => (current === item.id ? null : item.id));
    posthog.capture(
      isExpanding ? "subscription_expanded" : "subscription_collapsed",
      {
        subscription_name: item.name,
        subscription_id: item.id,
      },
    );
  };

  const handleCreateSubscription = (newSubscription: Subscription) => {
    addSubscription(newSubscription);
    posthog.capture("subscription_created", {
      subscription_name: newSubscription.name,
      subscription_price: newSubscription.price,
      subscription_frequency: newSubscription.frequency ?? null,
      subscription_category: newSubscription.category ?? null,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={styles.user}>
                <Image
                  source={
                    user?.imageUrl ? { uri: user.imageUrl } : images.avatar
                  }
                  style={styles.avatar}
                />
                <Text
                  style={styles.userName}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                >
                  {displayName}
                </Text>
              </View>

              <Pressable
                style={styles.addButton}
                accessibilityRole="button"
                onPress={() => setIsModalVisible(true)}
              >
                <Image
                  source={icons.add}
                  style={styles.addIcon}
                  contentFit="contain"
                />
              </Pressable>
            </View>

            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Balance</Text>

              <View style={styles.balanceRow}>
                <Text style={styles.balanceAmount}>{balance.amount}</Text>
                <Text style={styles.balanceDate}>{balance.nextRenewalDate}</Text>
              </View>
            </View>

            <View>
              <ListHeading title="Upcoming" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.upcomingRow}
              >
                {upcomingSubscriptions.length === 0 ? (
                  <Text style={styles.emptyState}>No upcoming renewals yet.</Text>
                ) : (
                  upcomingSubscriptions.map((item) => (
                    <UpcomingSubscriptionCard key={item.id} data={item} />
                  ))
                )}
              </ScrollView>
            </View>

            <View style={styles.subscriptionsSection}>
              <ListHeading title="All Subscriptions" />
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.subscriptionItem}>
            <SubscriptionCard
              name={item.name}
              price={item.price}
              currency={item.currency}
              icon={item.icon}
              billing={item.billing}
              color={item.color}
              category={item.category}
              plan={item.plan}
              renewalDate={item.renewalDate}
              paymentMethod={item.paymentMethod}
              status={item.status}
              startDate={item.startDate}
              expanded={expandedId === item.id}
              onPress={() => handleSubscriptionPress(item)}
              onCancelPress={() => {}}
            />
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyState}>No subscriptions yet.</Text>
        }
        extraData={expandedId}
      />

      <CreateSubscriptionModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSubmit={handleCreateSubscription}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[30],
  },
  header: {
    marginBottom: spacing[2] + 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  user: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },
  avatar: {
    width: spacing[16],
    height: spacing[16],
    borderRadius: spacing[16] / 2,
    overflow: "hidden",
  },
  userName: {
    flex: 1,
    marginLeft: spacing[3],
    marginRight: spacing[2],
    fontSize: 20,
    lineHeight: 26,
    fontFamily: "sans-bold",
    color: colors.primary,
  },
  addButton: {
    width: spacing[12],
    height: spacing[12],
    borderRadius: spacing[12] / 2,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  addIcon: {
    width: spacing[6],
    height: spacing[6],
  },
  balanceCard: {
    marginVertical: spacing[2] + 2,
    minHeight: 200,
    justifyContent: "space-between",
    gap: spacing[5],
    backgroundColor: colors.accent,
    padding: spacing[6],
    borderTopLeftRadius: 0,
    borderTopRightRadius: spacing[8],
    borderBottomRightRadius: 0,
    borderBottomLeftRadius: spacing[8],
  },
  balanceLabel: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: "sans-semibold",
    color: "rgba(255,255,255,0.8)",
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balanceAmount: {
    fontSize: 36,
    lineHeight: 44,
    fontFamily: "sans-extrabold",
    color: "#ffffff",
  },
  balanceDate: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: "sans-medium",
    color: "#ffffff",
  },
  upcomingRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  subscriptionsSection: {
    paddingBottom: spacing[4],
  },
  subscriptionItem: {
    marginBottom: spacing[3],
  },
  emptyState: {
    paddingVertical: spacing[4],
    fontSize: 14,
    fontFamily: "sans-medium",
    color: "rgba(0,0,0,0.6)",
  },
});
