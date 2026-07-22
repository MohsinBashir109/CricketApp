import * as HomeScreens from '../../screens/HomeStack/HomeStack';

import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { fontPixel, heightPixel, widthPixel } from '../../utils/constants';
import { matches, profile, throphy } from '../../assets/images';
import React, { useEffect, useRef, useState } from 'react';

import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { ImageSourcePropType } from 'react-native';
import ThemeText from '../../components/ThemeText';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../utils/colors';
import { fontFamilies } from '../../utils/fontfamilies';
import { routes } from '../../utils/routes';
import { useThemeContext } from '../../theme/themeContext';

const Tab = createBottomTabNavigator();

const TAB_META: Record<string, { label: string; icon: ImageSourcePropType }> = {
  [routes.matches]: { label: 'Home', icon: matches },
  [routes.tournaments]: { label: 'Tournaments', icon: throphy },
  [routes.profile]: { label: 'Profile', icon: profile },
};

const CONTENT_HEIGHT = heightPixel(60);
const CIRCLE = widthPixel(46);

function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s = Keyboard.addListener(showEvt, () => setVisible(true));
    const h = Keyboard.addListener(hideEvt, () => setVisible(false));
    return () => {
      s.remove();
      h.remove();
    };
  }, []);
  return visible;
}

const AnimatedTabBar = ({ state, navigation }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const theme = colors[isDark ? 'dark' : 'light'];
  const keyboardVisible = useKeyboardVisible();

  // Springs to the focused index; each tab derives its own 0->1 focus from it.
  const progress = useRef(new Animated.Value(state.index)).current;
  useEffect(() => {
    Animated.spring(progress, {
      toValue: state.index,
      useNativeDriver: true,
      stiffness: 180,
      damping: 20,
      mass: 1,
    }).start();
  }, [state.index, progress]);

  const focusOf = (index: number) =>
    progress.interpolate({
      inputRange: [index - 1, index, index + 1],
      outputRange: [0, 1, 0],
      extrapolate: 'clamp',
    });

  if (keyboardVisible && Platform.OS === 'android') {
    return null;
  }

  return (
    <View
      style={[
        styles.bar,
        {
          height: CONTENT_HEIGHT + insets.bottom,
          paddingBottom: Math.max(insets.bottom, heightPixel(8)),
          backgroundColor: theme.bottomTab,
          borderTopColor: theme.border,
          shadowOpacity: isDark ? 0.35 : 0.08,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const meta = TAB_META[route.name] ?? { label: route.name, icon: matches };
        const focus = focusOf(index);

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const circleStyle = {
          backgroundColor: `${theme.tabIconSelected}1F`,
          opacity: focus,
          transform: [
            {
              scale: focus.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 1],
              }),
            },
          ],
        };

        const iconStyle = {
          tintColor: focused ? theme.tabIconSelected : theme.tabIconDefault,
          transform: [
            {
              scale: focus.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.1],
              }),
            },
          ],
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={meta.label}
            android_ripple={{ color: 'transparent' }}
            style={styles.tab}
          >
            <View style={styles.iconWrap}>
              <Animated.View style={[styles.circle, circleStyle]} />
              <Animated.Image
                source={meta.icon}
                resizeMode="contain"
                style={[styles.icon, iconStyle]}
              />
            </View>
            <ThemeText
              color={focused ? 'tabIconSelected' : 'tabIconDefault'}
              style={[styles.label, focused && styles.labelFocused]}
              numberOfLines={1}
            >
              {meta.label}
            </ThemeText>
          </Pressable>
        );
      })}
    </View>
  );
};

export const BottomTabs = () => {
  return (
    <Tab.Navigator
      initialRouteName={routes.matches}
      tabBar={props => <AnimatedTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name={routes.matches}
        component={HomeScreens.Matches}
        options={{ tabBarAccessibilityLabel: 'Home, matches and scoring' }}
      />
      <Tab.Screen
        name={routes.tournaments}
        component={HomeScreens.TournamentsHome}
        options={{ tabBarAccessibilityLabel: 'Tournaments' }}
      />
      <Tab.Screen
        name={routes.profile}
        component={HomeScreens.Profile}
        options={{ tabBarAccessibilityLabel: 'Profile and settings' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: heightPixel(8),
    paddingHorizontal: widthPixel(10),
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowRadius: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: heightPixel(3),
  },
  iconWrap: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: CIRCLE / 2,
  },
  icon: {
    width: widthPixel(22),
    height: widthPixel(22),
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontPixel(11),
    letterSpacing: 0.15,
  },
  labelFocused: {
    fontFamily: fontFamilies.bold,
  },
});
