import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import KonectaIcon from '../../../NativeIcon';
const Video = props => <KonectaIcon name="videos" {...props} />;
const PhoneMissed = props => <KonectaIcon name="phone" {...props} />;
const PhoneOutgoing = props => <KonectaIcon name="phone" {...props} />;
const PhoneIncoming = props => <KonectaIcon name="phone" {...props} />;
import { colors, fonts, radius } from '../../theme/theme';

const pad = value => String(value).padStart(2, '0');
const formatDate = date => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
const formatTime = date => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export function CallHistoryItem({ call, userId, peerName, peerAvatar, onCall }) {
  const outgoing = call.caller_id === userId;
  const missed = call.status === 'missed';
  const rejected = call.status === 'rejected';
  const ended = call.status === 'ended';
  const liveStarted = call.status === 'ongoing' && Boolean(call.started_at);
  const label = missed ? (outgoing ? 'Chamada não atendida' : 'Chamada perdida')
    : rejected ? (outgoing ? 'Chamada recusada' : 'Recusaste a chamada')
    : ended ? (outgoing ? 'Chamada efetuada' : 'Chamada recebida')
    : call.status === 'ongoing' ? (liveStarted ? 'Chamada em curso' : 'A estabelecer ligação')
    : call.status === 'ringing' ? (outgoing ? 'A chamar' : 'Chamada recebida')
    : 'Chamada cancelada';
  const pill = missed ? 'Perdida' : rejected ? 'Recusada' : ended ? 'Terminada'
    : call.status === 'ringing' ? 'A tocar' : call.status === 'ongoing' ? (liveStarted ? 'Em curso' : 'A ligar') : 'Cancelada';
  const Icon = call.call_type === 'video' ? Video : missed ? PhoneMissed : outgoing ? PhoneOutgoing : PhoneIncoming;
  const date = call.created_at ? new Date(call.created_at) : null;
  const duration = Number(call.duration_seconds || call.duration || 0);
  const durationText = duration > 0 ? `${pad(Math.floor(duration / 60))}:${pad(Math.floor(duration % 60))}` : '';
  const name = peerName || 'Membro KONECTA';

  return (
    <View style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: missed ? colors.dangerSoft : colors.primarySoft }]}>
        <Icon size={18} color={missed ? colors.danger : colors.navy} />
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={[styles.label, { color: missed ? colors.danger : colors.text }]}>{label}</Text>
        <Text style={styles.meta}>
          {call.call_type === 'video' ? 'Videochamada' : 'Chamada de voz'}
          {date ? ` · ${formatDate(date)} às ${formatTime(date)}` : ''}
          {durationText ? ` · ${durationText}` : ''}
        </Text>
      </View>
      <View style={styles.trailing}>
        <View style={styles.pill}><Text style={styles.pillText}>{pill}</Text></View>
        <Pressable onPress={onCall} hitSlop={8} accessibilityRole="button" accessibilityLabel="Voltar a ligar" style={styles.callButton}>
          <Icon size={17} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, marginHorizontal: 16, marginBottom: 8, shadowColor: colors.navy, shadowOpacity: 0.045, shadowRadius: 20, shadowOffset: { width: 0, height: 5 }, elevation: 1 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  label: { fontFamily: fonts.semibold, fontSize: 13, marginTop: 1 },
  meta: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginTop: 2 },
  trailing: { alignItems: 'flex-end', gap: 8 },
  pill: { backgroundColor: colors.surfaceSoft, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 4 },
  pillText: { fontFamily: fonts.medium, fontSize: 10, color: colors.muted },
  callButton: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
