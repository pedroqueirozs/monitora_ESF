import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Props = {
  inverted?: boolean;
};

export function Logo({ inverted = false }: Props) {
  const textColor = inverted ? '#1565C0' : '#fff';

  return (
    <View style={styles.container}>
      <View style={[styles.iconBadge, inverted && styles.iconBadgeInverted]}>
        <MaterialCommunityIcons name="heart-pulse" size={38} color={inverted ? '#1565C0' : '#fff'} />
      </View>
      <Text style={[styles.name, { color: textColor }]}>MONITORA ESF</Text>
      <Text style={[styles.subtitle, { color: textColor, opacity: 0.75 }]}>
        Sistema de Apoio à Saúde da Família
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  iconBadgeInverted: {
    backgroundColor: '#E3F2FD',
    borderColor: '#BBDEFB',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});
