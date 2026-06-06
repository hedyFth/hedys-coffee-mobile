import React, {useState, useEffect, useRef, useCallback, useMemo} from 'react';
import {View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform} from 'react-native';
import {useColors} from '../theme';
import api from '../api';
import socket from '../socket';

export default function ChatPanel({orderId, currentUserId, historyEndpoint}) {
  const C = useColors();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef(null);

  useEffect(() => {
    if (!orderId) return;
    setLoading(true);
    api.get(historyEndpoint).then(r => setMessages(r.data.messages || [])).catch(() => setMessages([])).finally(() => setLoading(false));
    socket.emit('join-order', orderId);
    const handleNewMessage = msg => {
      if (msg.order !== orderId) return;
      setMessages(prev => { if (prev.some(m => m._id === msg._id)) return prev; return [...prev, msg]; });
    };
    socket.on('new-message', handleNewMessage);
    return () => { socket.emit('leave-order', orderId); socket.off('new-message', handleNewMessage); };
  }, [orderId, historyEndpoint]);

  const send = useCallback(() => {
    if (!text.trim()) return;
    socket.emit('send-message', {orderId, message: text.trim()});
    setText('');
  }, [text, orderId]);

  const s = useMemo(() => StyleSheet.create({
    container: {flex: 1, backgroundColor: C.bg},
    center: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20},
    bubbleMe: {maxWidth: '78%', padding: 10, borderRadius: 14, marginBottom: 8, backgroundColor: C.primary + '30', alignSelf: 'flex-end', borderBottomRightRadius: 4},
    bubbleOther: {maxWidth: '78%', padding: 10, borderRadius: 14, marginBottom: 8, backgroundColor: C.surface3, alignSelf: 'flex-start', borderBottomLeftRadius: 4},
    inputRow: {flexDirection: 'row', alignItems: 'center', padding: 8, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.surface},
    input: {flex: 1, backgroundColor: C.surface2, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: C.text, fontSize: 14, marginRight: 8},
    sendBtn: {width: 42, height: 42, borderRadius: 21, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center'},
  }), [C]);

  const renderMsg = ({item}) => {
    const isMe = item.senderId === currentUserId || item.sender === currentUserId;
    return (
      <View style={isMe ? s.bubbleMe : s.bubbleOther}>
        {!isMe && <Text style={{fontSize: 11, fontWeight: '700', color: C.primary, marginBottom: 2}}>{item.senderName}</Text>}
        <Text style={{fontSize: 14, color: C.text, lineHeight: 20}}>{item.message}</Text>
        <Text style={{fontSize: 10, color: C.textDim, marginTop: 4, alignSelf: 'flex-end'}}>
          {new Date(item.createdAt).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
        </Text>
      </View>
    );
  };

  if (loading) return <View style={s.center}><Text style={{color: C.textDim}}>Chargement du chat...</Text></View>;

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <FlatList ref={flatListRef} data={messages} keyExtractor={item => item._id} renderItem={renderMsg}
        contentContainerStyle={{padding: 12, paddingBottom: 4}}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({animated: true})}
        ListEmptyComponent={<View style={s.center}><Text style={{color: C.textDim, fontSize: 13}}>Aucun message. Commencez la conversation !</Text></View>}
      />
      <View style={s.inputRow}>
        <TextInput style={s.input} placeholder="Votre message..." placeholderTextColor={C.textDim} value={text} onChangeText={setText} onSubmitEditing={send} returnKeyType="send" />
        <TouchableOpacity style={s.sendBtn} onPress={send} disabled={!text.trim()}>
          <Text style={{color: '#fff', fontSize: 18}}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
