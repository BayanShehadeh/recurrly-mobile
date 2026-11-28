import { colors } from '@/constants/them';
import {
  formatCurrency,
  formatStatusLabel,
  formatSubscriptionDateTime,
} from '@/lib/utils';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const SubscriptionCard = ({
  name,
  price,
  currency,
  icon,
  billing,
  color,
  category,
  plan,
  renewalDate,
  expanded,
  onPress,
  paymentMethod,
  startDate,
  status,
}: SubscriptionCardProps) => {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        expanded ? styles.cardExpanded : styles.cardCollapsed,
        !expanded && color ? { backgroundColor: color } : undefined,
      ]}
    >
      <View style={styles.head}>
        <View style={styles.main}>
          <Image source={icon} style={styles.icon} contentFit="cover" />
          <View style={styles.copy}>
            <Text numberOfLines={1} style={styles.title}>
              {name}
            </Text>
            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.meta}>
              {category?.trim() ||
                plan?.trim() ||
                (renewalDate ? formatSubscriptionDateTime(renewalDate) : '')}
            </Text>
          </View>
        </View>

        <View style={styles.priceBox}>
          <Text style={styles.price}>{formatCurrency(price, currency)}</Text>
          <Text style={styles.billing}>{billing}</Text>
        </View>
      </View>

      {expanded && (
        <View>
          <View style={styles.details}>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.label}>Payment:</Text>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {paymentMethod?.trim() ?? 'Not provided'}
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.label}>Category:</Text>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {(category?.trim() || plan?.trim()) ?? 'Not provided'}
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.label}>Started:</Text>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {startDate
                    ? formatSubscriptionDateTime(startDate)
                    : 'Not provided'}
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.label}>Renewal date:</Text>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {renewalDate
                    ? formatSubscriptionDateTime(renewalDate)
                    : 'Not provided'}
                </Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.label}>Status:</Text>
                <Text
                  style={styles.value}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {status ? formatStatusLabel(status) : 'Not provided'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
};

export default SubscriptionCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  cardCollapsed: {
    backgroundColor: colors.card,
  },
  cardExpanded: {
    backgroundColor: colors.subscription,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  main: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  copy: {
    minWidth: 0,
    flex: 1,
  },
  title: {
    marginBottom: 4,
    fontSize: 18,
    lineHeight: 28,
    fontFamily: 'sans-bold',
    color: colors.primary,
  },
  meta: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'sans-semibold',
    color: colors.mutedForeground,
  },
  priceBox: {
    marginLeft: 12,
    flexShrink: 0,
    alignItems: 'flex-end',
  },
  price: {
    marginBottom: 4,
    fontSize: 18,
    lineHeight: 28,
    fontFamily: 'sans-bold',
    color: colors.primary,
  },
  billing: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'sans-medium',
    color: colors.mutedForeground,
  },
  details: {
    gap: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowCopy: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    flexShrink: 0,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'sans-medium',
    color: colors.mutedForeground,
  },
  value: {
    flex: 1,
    fontFamily: 'sans-bold',
    color: colors.primary,
  },
});
