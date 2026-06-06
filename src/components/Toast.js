import React, {useEffect, useRef, useState, createContext, useContext, useCallback} from 'react';
import {View, Text, Animated, TouchableOpacity, Modal, Dimensions, StyleSheet} from 'react-native';
import {useColors} from '../theme';

const {width: SCREEN_W} = Dimensions.get('window');

// ─────── TOAST SYSTEM ─────────────────────────────────────────────────
let _showToast = null;
export function showToast(msg, type = 'success', duration = 3000) { _showToast?.(msg, type, duration); }

const TOAST_CONFIG = {
  success: {icon: '✓', gradient: ['#10b981', '#059669'], label: 'Succès'},
  error:   {icon: '✕', gradient: ['#ef4444', '#dc2626'], label: 'Erreur'},
  info:    {icon: 'i', gradient: ['#3b82f6', '#2563eb'], label: 'Info'},
  warning: {icon: '!', gradient: ['#f59e0b', '#d97706'], label: 'Attention'},
  cart:    {icon: '🛒', gradient: ['#c8952a', '#a67a1e'], label: 'Panier'},
};

// ─────── ALERT/CONFIRM SYSTEM ─────────────────────────────────────────
let _showAlert = null;
export function showAlert({title, message, icon, type='info', buttons=[], onDismiss}) {
  _showAlert?.({title, message, icon, type, buttons, onDismiss});
}
// Convenience helpers
export function alertError(title, message) { showAlert({title, message, type: 'error', icon: '✕', buttons: [{text: 'OK'}]}); }
export function alertSuccess(title, message, onOk) { showAlert({title, message, type: 'success', icon: '✓', buttons: [{text: 'OK', onPress: onOk}]}); }
export function alertConfirm(title, message, onConfirm, confirmText='Confirmer', cancelText='Annuler') {
  showAlert({title, message, type: 'warning', icon: '?', buttons: [
    {text: cancelText, style: 'cancel'},
    {text: confirmText, onPress: onConfirm, style: 'destructive'},
  ]});
}

// ─────── PROVIDER ─────────────────────────────────────────────────────
export default function ToastProvider({children}) {
  const C = useColors();

  // ── Toast state ──
  const [toast, setToast] = useState(null);
  const toastY = useRef(new Animated.Value(-120)).current;
  const toastOp = useRef(new Animated.Value(0)).current;
  const toastScale = useRef(new Animated.Value(0.8)).current;
  const timerRef = useRef(null);
  const progressAnim = useRef(new Animated.Value(1)).current;

  _showToast = useCallback((msg, type, duration) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({msg, type, duration});
    toastY.setValue(-120); toastOp.setValue(0); toastScale.setValue(0.8);
    progressAnim.setValue(1);
    Animated.parallel([
      Animated.spring(toastY, {toValue: 0, useNativeDriver: true, tension: 65, friction: 9}),
      Animated.timing(toastOp, {toValue: 1, duration: 250, useNativeDriver: true}),
      Animated.spring(toastScale, {toValue: 1, useNativeDriver: true, tension: 100, friction: 8}),
    ]).start();
    Animated.timing(progressAnim, {toValue: 0, duration, useNativeDriver: false}).start();
    timerRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(toastY, {toValue: -120, duration: 300, useNativeDriver: true}),
        Animated.timing(toastOp, {toValue: 0, duration: 300, useNativeDriver: true}),
      ]).start(() => setToast(null));
    }, duration);
  }, []);

  const dismissToast = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    Animated.parallel([
      Animated.timing(toastY, {toValue: -120, duration: 200, useNativeDriver: true}),
      Animated.timing(toastOp, {toValue: 0, duration: 200, useNativeDriver: true}),
    ]).start(() => setToast(null));
  };

  // ── Alert state ──
  const [alert, setAlert] = useState(null);
  const alertOp = useRef(new Animated.Value(0)).current;
  const alertScale = useRef(new Animated.Value(0.7)).current;

  _showAlert = useCallback((config) => {
    setAlert(config);
    alertOp.setValue(0); alertScale.setValue(0.7);
    Animated.parallel([
      Animated.timing(alertOp, {toValue: 1, duration: 250, useNativeDriver: true}),
      Animated.spring(alertScale, {toValue: 1, useNativeDriver: true, tension: 65, friction: 8}),
    ]).start();
  }, []);

  const dismissAlert = (cb) => {
    Animated.parallel([
      Animated.timing(alertOp, {toValue: 0, duration: 200, useNativeDriver: true}),
      Animated.timing(alertScale, {toValue: 0.7, duration: 200, useNativeDriver: true}),
    ]).start(() => { setAlert(null); cb?.(); });
  };

  const cfg = toast ? (TOAST_CONFIG[toast.type] || TOAST_CONFIG.info) : TOAST_CONFIG.info;
  const alertCfg = alert ? (TOAST_CONFIG[alert.type] || TOAST_CONFIG.info) : TOAST_CONFIG.info;

  return (
    <View style={{flex: 1}}>
      {children}

      {/* ── TOAST ── */}
      {toast && (
        <Animated.View style={{position:'absolute',top:52,left:16,right:16,zIndex:9999,elevation:999, transform:[{translateY:toastY},{scale:toastScale}],opacity:toastOp}}>
          <TouchableOpacity onPress={dismissToast} activeOpacity={0.9}
            style={{flexDirection:'row',alignItems:'center',backgroundColor:C.surface,borderRadius:16,paddingVertical:14,paddingHorizontal:16,
              borderWidth:1,borderColor:C.border,shadowColor:'#000',shadowOffset:{width:0,height:8},shadowOpacity:0.25,shadowRadius:16,elevation:12,overflow:'hidden'}}>
            {/* Icon circle */}
            <View style={{width:36,height:36,borderRadius:18,backgroundColor:cfg.gradient[0],alignItems:'center',justifyContent:'center',marginRight:12}}>
              <Text style={{color:'#fff',fontSize:cfg.icon.length > 1 ? 16 : 18,fontWeight:'800'}}>{cfg.icon}</Text>
            </View>
            <View style={{flex:1}}>
              <Text style={{fontSize:11,fontWeight:'700',color:cfg.gradient[0],marginBottom:2,textTransform:'uppercase',letterSpacing:0.5}}>{cfg.label}</Text>
              <Text style={{fontSize:14,fontWeight:'600',color:C.text,lineHeight:19}} numberOfLines={2}>{toast.msg}</Text>
            </View>
            <Text style={{fontSize:16,color:C.textDim,marginLeft:8,fontWeight:'300'}}>✕</Text>
            {/* Progress bar */}
            <Animated.View style={{position:'absolute',bottom:0,left:0,height:3,backgroundColor:cfg.gradient[0],borderBottomLeftRadius:16,
              width:progressAnim.interpolate({inputRange:[0,1],outputRange:[0,SCREEN_W-32]})}} />
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* ── ALERT MODAL ── */}
      {alert && (
        <Modal transparent visible animationType="none" onRequestClose={() => dismissAlert(alert.onDismiss)}>
          <Animated.View style={{flex:1,backgroundColor:'rgba(0,0,0,0.6)',justifyContent:'center',alignItems:'center',padding:30,opacity:alertOp}}>
            <Animated.View style={{width:'100%',maxWidth:340,backgroundColor:C.surface,borderRadius:24,borderWidth:1,borderColor:C.border,overflow:'hidden',
              transform:[{scale:alertScale}],shadowColor:'#000',shadowOffset:{width:0,height:16},shadowOpacity:0.3,shadowRadius:24,elevation:20}}>
              {/* Header gradient bar */}
              <View style={{height:4,backgroundColor:alertCfg.gradient[0]}} />
              {/* Content */}
              <View style={{padding:24,alignItems:'center'}}>
                {/* Icon */}
                <View style={{width:56,height:56,borderRadius:28,backgroundColor:alertCfg.gradient[0]+'18',alignItems:'center',justifyContent:'center',marginBottom:16,
                  borderWidth:2,borderColor:alertCfg.gradient[0]+'30'}}>
                  <Text style={{fontSize:alert.icon?.length > 1 ? 28 : 24,fontWeight:'800',color:alertCfg.gradient[0]}}>{alert.icon || alertCfg.icon}</Text>
                </View>
                {/* Title */}
                {alert.title && <Text style={{fontSize:18,fontWeight:'800',color:C.text,textAlign:'center',marginBottom:8}}>{alert.title}</Text>}
                {/* Message */}
                {alert.message && <Text style={{fontSize:14,color:C.textMuted,textAlign:'center',lineHeight:21}}>{alert.message}</Text>}
              </View>
              {/* Buttons */}
              <View style={{flexDirection:alert.buttons?.length>1?'row':'column',borderTopWidth:1,borderColor:C.border}}>
                {(alert.buttons || [{text:'OK'}]).map((btn, i) => {
                  const isDestructive = btn.style === 'destructive';
                  const isCancel = btn.style === 'cancel';
                  const isPrimary = !isCancel && (alert.buttons?.length === 1 || i === alert.buttons?.length - 1);
                  return (
                    <TouchableOpacity key={i}
                      style={{flex:1,paddingVertical:16,alignItems:'center',justifyContent:'center',
                        backgroundColor: isPrimary ? alertCfg.gradient[0] : 'transparent',
                        borderLeftWidth: i > 0 ? 1 : 0, borderColor: C.border}}
                      onPress={() => dismissAlert(btn.onPress)} activeOpacity={0.7}>
                      <Text style={{fontSize:15,fontWeight:'700',
                        color: isPrimary ? '#fff' : isDestructive ? '#ef4444' : isCancel ? C.textMuted : C.primary}}>
                        {btn.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>
          </Animated.View>
        </Modal>
      )}
    </View>
  );
}
