/**
 * Main Screen - Tow Bar Control
 */

import React, { useState, useRef, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Animated, TouchableOpacity, PanResponder, Image } from 'react-native';
import { Text, Card, Button, Surface, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme as useAppTheme } from '../context/ThemeContext';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

// Safe haptic feedback helper - handles devices without haptic support
const triggerHaptic = () => {
  try {
    ReactNativeHapticFeedback.trigger('impactLight', {
      enableVibrateFallback: false,
      ignoreAndroidSystemSettings: false,
    });
  } catch (error) {
    // Silently fail if haptic feedback is not supported
    // This ensures no crashes on devices without haptic support
  }
};

// Import custom icons
const darkModeIcon = require('../assets/images/dark-mode-icon.png');
const lightModeIcon = require('../assets/images/light-mode-icon.png');

// Animated Button Component
const AnimatedButton = ({ 
  children, 
  onPress, 
  style,
  animationScale = 0.95 
}: { 
  children: React.ReactNode; 
  onPress: () => void; 
  style?: any;
  animationScale?: number;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: animationScale,
      useNativeDriver: true,
      friction: 3,
      tension: 40,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 3,
      tension: 40,
    }).start();
  };

  const handlePress = () => {
    triggerHaptic();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}>
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

// Vertical Slider Component
const VerticalSlider = ({ 
  value, 
  onValueChange, 
  minimumValue = 0, 
  maximumValue = 180,
  theme,
  label,
  isDark = false
}: { 
  value: number; 
  onValueChange: (value: number) => void; 
  minimumValue?: number; 
  maximumValue?: number;
  theme: any;
  label: string;
  isDark?: boolean;
}) => {
  const sliderHeight = 300;
  const thumbSize = 28;
  const trackWidth = 8;
  const trackContainerRef = useRef<View>(null);
  const initialDataRef = useRef<{ touchY: number; containerY: number; thumbPosition: number; touchOffset?: number } | null>(null);
  const lastHapticValueRef = useRef<number>(value);
  const lastHapticTimeRef = useRef<number>(0);
  // Track the actual rendered thumb position to ensure consistency
  const currentThumbPositionRef = useRef<number>((((value - minimumValue) / (maximumValue - minimumValue)) * 100 / 100) * (sliderHeight - thumbSize));
  
  // Multiple gradient animations for flowing pulses
  const gradientAnim1 = useRef(new Animated.Value(0)).current;
  const gradientAnim2 = useRef(new Animated.Value(0)).current;
  const gradientAnim3 = useRef(new Animated.Value(0)).current;
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragDirection, setDragDirection] = useState<'up' | 'down' | null>(null);
  const dragDirectionRef = useRef<'up' | 'down' | null>(null);
  const lastValueRef = useRef(value);
  const animationRefs = useRef<Animated.CompositeAnimation[]>([]);
  
  // Animate multiple gradient pulses flowing in drag direction
  React.useEffect(() => {
    if (isDragging && dragDirection) {
      // Stop any existing animations
      animationRefs.current.forEach(anim => anim?.stop());
      animationRefs.current = [];
      
      const duration = 800;
      
      // Create 3 pulses with staggered timing
      const pulses = [
        { anim: gradientAnim1, delay: 0 },
        { anim: gradientAnim2, delay: 266 },
        { anim: gradientAnim3, delay: 533 },
      ];
      
      pulses.forEach(({ anim, delay }) => {
        const animation = Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(anim, {
              toValue: 1,
              duration: duration,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        );
        animationRefs.current.push(animation);
        animation.start();
      });
    } else {
      // Stop all animations when not dragging
      animationRefs.current.forEach(anim => anim?.stop());
      animationRefs.current = [];
      Animated.parallel([
        Animated.timing(gradientAnim1, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(gradientAnim2, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(gradientAnim3, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [isDragging, dragDirection, gradientAnim1, gradientAnim2, gradientAnim3]);
  
  
  // Update thumb position ref when value changes
  React.useEffect(() => {
    const currentPercentage = ((value - minimumValue) / (maximumValue - minimumValue)) * 100;
    currentThumbPositionRef.current = (currentPercentage / 100) * (sliderHeight - thumbSize);
  }, [value, minimumValue, maximumValue]);
  
  const percentage = ((value - minimumValue) / (maximumValue - minimumValue)) * 100;
  // Thumb position: bottom (min value) = 0, top (max value) = sliderHeight - thumbSize
  // Higher value = higher position on screen
  const thumbPosition = (percentage / 100) * (sliderHeight - thumbSize);
  
  // Debounced haptic feedback - triggers on every 1 degree change
  const triggerDebouncedHaptic = useCallback((newValue: number) => {
    const valueDiff = Math.abs(newValue - lastHapticValueRef.current);
    
    // Trigger haptic whenever value changes by at least 1 degree
    // This prevents vibrations when holding still (valueDiff will be 0)
    if (valueDiff >= 1) {
      triggerHaptic();
      lastHapticValueRef.current = newValue;
    }
  }, []);

  // Pan responder for the thumb only - handles dragging
  const thumbPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        // Use the tracked thumb position (from ref) instead of calculating from value
        // This ensures we use the actual rendered position, not a potentially stale value prop
        const currentThumbPos = currentThumbPositionRef.current;
        
        // Initialize drag direction
        dragDirectionRef.current = null;
        setDragDirection(null);
        lastValueRef.current = value;
        
        // Start dragging animation
        isDraggingRef.current = true;
        setIsDragging(true);
        
        // Store initial data immediately (synchronously) to prevent race conditions
        initialDataRef.current = {
          touchY: evt.nativeEvent.pageY,
          containerY: 0,
          thumbPosition: currentThumbPos,
          touchOffset: 0,
        };
      },
      onPanResponderMove: (evt, gestureState) => {
        if (!initialDataRef.current) {
          return;
        }
        
        // Get current absolute touch position
        const currentTouchY = evt.nativeEvent.pageY;
        
        // Calculate the change in touch position
        const touchDelta = currentTouchY - initialDataRef.current.touchY;
        
        // Ignore tiny movements at the start to prevent accidental jumps
        // Only process if movement is significant (more than 1 pixel)
        if (Math.abs(touchDelta) < 1) {
          return;
        }
        
        // Apply the delta directly to the thumb position (1:1 tracking)
        let newThumbPosition = initialDataRef.current.thumbPosition - touchDelta;
        
        // Clamp to valid range [0, sliderHeight - thumbSize]
        newThumbPosition = Math.max(0, Math.min(sliderHeight - thumbSize, newThumbPosition));
        
        // Convert position to value
        // Position 0 = min value, position (sliderHeight - thumbSize) = max value
        const positionPercentage = newThumbPosition / (sliderHeight - thumbSize);
        const newValue = Math.round(minimumValue + positionPercentage * (maximumValue - minimumValue));
        
        // Detect drag direction
        if (newValue !== lastValueRef.current) {
          const direction = newValue > lastValueRef.current ? 'up' : 'down';
          dragDirectionRef.current = direction;
          setDragDirection(direction); // Update state to trigger animation
          lastValueRef.current = newValue;
        }
        
        // Update thumb position for next movement calculation
        initialDataRef.current.thumbPosition = newThumbPosition;
        initialDataRef.current.touchY = currentTouchY;
        // Update the tracked thumb position ref
        currentThumbPositionRef.current = newThumbPosition;
        
        // Trigger debounced haptic feedback
        triggerDebouncedHaptic(newValue);
        
        onValueChange(newValue);
      },
      onPanResponderRelease: () => {
        // Stop dragging animation
        isDraggingRef.current = false;
        setIsDragging(false);
        
        // Reset when finger is lifted
        initialDataRef.current = null;
      },
      onPanResponderTerminate: () => {
        // Stop dragging animation
        isDraggingRef.current = false;
        setIsDragging(false);
        
        // Reset if gesture is cancelled
        initialDataRef.current = null;
      },
    })
  ).current;

  return (
    <View style={styles.verticalSliderContainer}>
      <Text style={[styles.verticalSliderLabel, { color: theme.colors.primary }]}>
        {label}
      </Text>
      <Text style={[styles.verticalSliderValue, { color: theme.colors.primary }]}>
        {value}°
      </Text>
        <View 
          ref={trackContainerRef}
          style={[styles.verticalSliderTrackContainer, { height: sliderHeight }]}>
          {/* Background track */}
          <View 
            style={[
              styles.verticalSliderTrack, 
              { 
                backgroundColor: theme.colors.surfaceVariant,
                width: trackWidth,
                height: sliderHeight,
              }
            ]} 
          />
          {/* Filled track with gradient overlay */}
          <View 
            style={[
              styles.verticalSliderTrackFilled, 
              { 
                backgroundColor: theme.colors.primary,
                width: trackWidth,
                height: thumbPosition + thumbSize / 2,
                bottom: 0,
                overflow: 'hidden',
              }
            ]}>
            {/* Multiple animated gradient pulses flowing in drag direction */}
            {isDragging && dragDirection && [
              { anim: gradientAnim1, delay: 0 },
              { anim: gradientAnim2, delay: 0.33 },
              { anim: gradientAnim3, delay: 0.66 },
            ].map(({ anim, delay }, index) => {
              const isUp = dragDirection === 'up';
              const startY = isUp ? thumbPosition + thumbSize / 2 + 20 : -20;
              const endY = isUp ? -20 : thumbPosition + thumbSize / 2 + 20;
              
              return (
                <Animated.View
                  key={index}
                  style={[
                    styles.gradientFlow,
                    {
                      backgroundColor: isDark 
                        ? 'rgba(255, 255, 255, 0.6)' 
                        : 'rgba(255, 255, 255, 0.7)',
                      opacity: anim.interpolate({
                        inputRange: [0, 0.3, 0.7, 1],
                        outputRange: [0, 0.8, 0.8, 0],
                      }),
                      transform: [
                        {
                          translateY: anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [startY, endY],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              );
            })}
          </View>
          {/* Thumb with subtle glow */}
          <Animated.View
            {...thumbPanResponder.panHandlers}
            style={[
              styles.verticalSliderThumb,
              {
                backgroundColor: theme.colors.primary,
                bottom: thumbPosition,
                width: thumbSize,
                height: thumbSize,
                borderRadius: thumbSize / 2,
                shadowColor: theme.colors.primary,
                transform: [
                  {
                    scale: isDragging 
                      ? gradientAnim1.interpolate({
                          inputRange: [0, 0.5, 1],
                          outputRange: [1, 1.06, 1],
                        })
                      : 1,
                  },
                ],
              }
            ]}
          />
        </View>
    </View>
  );
};

// Servo Visual Component
const ServoVisual = ({ 
  angle1, 
  angle2, 
  theme 
}: { 
  angle1: number; 
  angle2: number; 
  theme: any;
}) => {
  const rotation1 = useRef(new Animated.Value(angle1)).current;
  const rotation2 = useRef(new Animated.Value(angle2)).current;

  React.useEffect(() => {
    Animated.spring(rotation1, {
      toValue: angle1,
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();
  }, [angle1]);

  React.useEffect(() => {
    Animated.spring(rotation2, {
      toValue: angle2,
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();
  }, [angle2]);

  const rotate1 = rotation1.interpolate({
    inputRange: [0, 90],
    outputRange: ['-45deg', '45deg'], // Servo 1: 0-90° maps to -45° to +45° rotation
  });

  const rotate2 = rotation2.interpolate({
    inputRange: [91, 180],
    outputRange: ['-45deg', '45deg'], // Servo 2: 91-180° maps to -45° to +45° rotation
  });

  return (
    <View style={styles.servoVisualContainer}>
      <View style={styles.servoVisualColumn}>
        <View style={styles.servoVisualItem}>
          <Text style={[styles.servoVisualLabel, { color: theme.colors.onSurface }]}>
            Servo 1
          </Text>
          <View style={[styles.servoBase, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Animated.View
              style={[
                styles.servoArmContainer,
                {
                  transform: [{ rotate: rotate1 }],
                }
              ]}>
              <View style={[styles.servoArm, { backgroundColor: theme.colors.primary }]} />
            </Animated.View>
            <View style={[styles.servoCenter, { backgroundColor: theme.colors.primary }]} />
          </View>
          <Text style={[styles.servoVisualAngle, { color: theme.colors.primary }]}>
            {angle1}°
          </Text>
        </View>
        <View style={styles.servoVisualItem}>
          <Text style={[styles.servoVisualLabel, { color: theme.colors.onSurface }]}>
            Servo 2
          </Text>
          <View style={[styles.servoBase, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Animated.View
              style={[
                styles.servoArmContainer,
                {
                  transform: [{ rotate: rotate2 }],
                }
              ]}>
              <View style={[styles.servoArm, { backgroundColor: theme.colors.secondary || theme.colors.primary }]} />
            </Animated.View>
            <View style={[styles.servoCenter, { backgroundColor: theme.colors.secondary || theme.colors.primary }]} />
          </View>
          <Text style={[styles.servoVisualAngle, { color: theme.colors.secondary || theme.colors.primary }]}>
            {angle2}°
          </Text>
        </View>
      </View>
    </View>
  );
};

const MainScreen = () => {
  const paperTheme = useTheme();
  const { isDark, toggleTheme } = useAppTheme();
  const [servo1Value, setServo1Value] = useState(45);
  const [servo2Value, setServo2Value] = useState(135);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerTextContainer}>
              <Text variant="headlineMedium" style={styles.title}>
                Tow Bar Control
              </Text>
              <Text variant="bodyMedium" style={styles.subtitle}>
                Application interface for servo control
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                toggleTheme();
              }}
              style={styles.themeButton}
              activeOpacity={0.7}>
              <Image
                source={isDark ? lightModeIcon : darkModeIcon}
                style={styles.themeIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>
              Connection Status
            </Text>
            <Text 
              variant="bodyMedium" 
              style={[styles.statusText, { color: paperTheme.colors.error }]}>
              Not Connected
            </Text>
            <AnimatedButton onPress={() => {
              // TODO: Implement Bluetooth connection
              console.log('Connect pressed');
            }}>
              <Button
                mode="contained"
                style={styles.connectButton}
                contentStyle={styles.buttonContent}>
                Connect to Device
              </Button>
            </AnimatedButton>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>
              Servo Controls
            </Text>
            <View style={styles.servoControlsLayout}>
              <VerticalSlider
                value={servo1Value}
                onValueChange={setServo1Value}
                minimumValue={0}
                maximumValue={90}
                theme={paperTheme}
                label="S1"
                isDark={isDark}
              />
              <ServoVisual 
                angle1={servo1Value} 
                angle2={servo2Value} 
                theme={paperTheme}
              />
              <VerticalSlider
                value={servo2Value}
                onValueChange={setServo2Value}
                minimumValue={91}
                maximumValue={180}
                theme={paperTheme}
                label="S2"
                isDark={isDark}
              />
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    opacity: 0.7,
  },
  themeButton: {
    margin: 0,
    padding: 8,
    borderRadius: 24,
    backgroundColor: 'transparent',
  },
  themeIcon: {
    width: 32,
    height: 32,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  statusText: {
    marginBottom: 16,
  },
  connectButton: {
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  servoLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  servoControlsLayout: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 20,
  },
  verticalSliderContainer: {
    alignItems: 'center',
    width: 80,
  },
  verticalSliderLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  verticalSliderValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    fontFamily: 'monospace',
  },
  verticalSliderTrackContainer: {
    width: 40,
    justifyContent: 'center',
    position: 'relative',
    alignItems: 'center',
  },
  verticalSliderTrack: {
    position: 'absolute',
    borderRadius: 4,
    opacity: 0.2,
  },
  verticalSliderTrackFilled: {
    position: 'absolute',
    borderRadius: 4,
  },
  verticalSliderThumb: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  gradientFlow: {
    position: 'absolute',
    width: '100%',
    height: 50,
    borderRadius: 4,
    top: 0,
  },
  servoVisualContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  servoVisualColumn: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  servoVisualItem: {
    alignItems: 'center',
  },
  servoVisualLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  servoBase: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 12,
  },
  servoCenter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    position: 'absolute',
    zIndex: 2,
  },
  servoArmContainer: {
    position: 'absolute',
    width: 100,
    height: 100,
    justifyContent: 'flex-end',
    alignItems: 'center',
    zIndex: 1,
  },
  servoArm: {
    width: 4,
    height: 35,
    marginBottom: 15,
  },
  servoVisualAngle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  buttonContent: {
    paddingVertical: 8,
  },
});

export default MainScreen;

