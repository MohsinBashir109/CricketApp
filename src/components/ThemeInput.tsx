import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { fontPixel, heightPixel, widthPixel } from '../utils/constants';

import { useState } from 'react';
import { colors } from '../utils/colors';
import { fontFamilies } from '../utils/fontfamilies';
import { useThemeContext } from '../theme/themeContext';

type TextInputField = {
  isVisible?: boolean;
  onPressRightIcon?: () => void;
  placeholder?: string;
  value?: any;
  placeHolderColor?: string;
  styleContainer?: ViewStyle;
  onFocus?: any;
  onBlur?: any;
  onChangeText?: (text: string) => void;
  editable?: boolean;
  title?: string;
  /** Optional info button shown next to the title (does not replace the title). */
  titleInfoPress?: () => void;
  secureTextEntry?: boolean;
  leftIcon?: any;
  rightIcon?: any;
  containerStyleOuter?: any;
  /** Merged into the main input row (bordered field) — use for auth-stack elevation, etc. */
  inputWrapperStyle?: ViewStyle;
  underLefttitle?: string;
  isVisibleRightIcon?: boolean;
  onSubmitEditing?: any;
  ref?: any;
  keyboardType?: any;
  returnKeyType?: any;
  blurOnSubmit?: any;
};

const ThemeInput = (props: TextInputField) => {
  const { isDark } = useThemeContext();
  const palette = colors[isDark ? 'dark' : 'light'];

  // For password fields, the right icon toggles masking. Start hidden.
  const [hidden, setHidden] = useState(true);
  const isPasswordField = !!props.secureTextEntry;
  const passwordVisible = isPasswordField && !hidden;

  const onRightIconPress = () => {
    if (isPasswordField) {
      setHidden(prev => !prev);
    }
    props.onPressRightIcon?.();
  };

  return (
    <View style={[style.containerOuter, props.containerStyleOuter]}>
      {(!!props.title || !!props.titleInfoPress) && (
        <View style={style.titleRow}>
          {!!props.title && (
            <Text style={[style.title, { color: palette.text, flex: 1, minWidth: 0 }]}>
              {props.title}
            </Text>
          )}
          {!!props.titleInfoPress && (
            <Pressable
              onPress={props.titleInfoPress}
              hitSlop={10}
              style={style.titleInfoHit}
              accessibilityRole="button"
              accessibilityLabel="Info"
            >
              <Text style={[style.titleInfo, { color: palette.primary }]}>ⓘ</Text>
            </Pressable>
          )}
        </View>
      )}

      <View
        style={[
          style.mainConatiner,
          {
            backgroundColor: colors[isDark ? 'dark' : 'light'].surface,
            borderColor: colors[isDark ? 'dark' : 'light'].border,
          },
          props.inputWrapperStyle,
        ]}
      >
        <Image
          resizeMode="contain"
          style={style.leftIcon}
          source={props.leftIcon}
          // tintColor={colors[isDark ? 'dark' : 'light'].primary}
        />
        <TextInput
          returnKeyType={props.returnKeyType}
          ref={props.ref}
          onSubmitEditing={props.onSubmitEditing}
          placeholder={props.placeholder}
          onBlur={props.onBlur}
          onFocus={props.onFocus}
          value={props.value}
          onChangeText={props.onChangeText}
          editable={props.editable}
          placeholderTextColor={
            colors[isDark ? 'dark' : 'light'].secondaryText
          }
          style={[
            style.container,
            props.styleContainer,
            { color: colors[isDark ? 'dark' : 'light'].text },
          ]}
          secureTextEntry={isPasswordField ? hidden : false}
          keyboardType={props.keyboardType}
          blurOnSubmit={props.blurOnSubmit}
        />
        {props.rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            style={style.Touch}
            activeOpacity={0.7}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordField
                ? passwordVisible
                  ? 'Hide password'
                  : 'Show password'
                : undefined
            }
          >
            <Image
              resizeMode="contain"
              style={style.rightIcon}
              source={props.rightIcon}
              tintColor={
                props.isVisibleRightIcon || passwordVisible
                  ? colors[isDark ? 'dark' : 'light'].gray1
                  : colors[isDark ? 'dark' : 'light'].primary
              }
            />
          </TouchableOpacity>
        )}
      </View>
      {props.underLefttitle && (
        <Text
          style={[
            style.underTitle,
            { color: colors[isDark ? 'dark' : 'light'].primary },
          ]}
        >
          {props.underLefttitle}
        </Text>
      )}
    </View>
  );
};

export default ThemeInput;
const style = StyleSheet.create({
  underTitle: {
    marginTop: heightPixel(10),
    fontFamily: fontFamilies.seniregular,
    fontSize: fontPixel(14),
    marginLeft: widthPixel(10),
  },
  Touch: {
    marginHorizontal: widthPixel(10),
  },

  containerOuter: {},
  leftIcon: {
    width: widthPixel(20),
    height: widthPixel(20),
    marginHorizontal: widthPixel(10),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: heightPixel(5),
    paddingHorizontal: widthPixel(2),
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontPixel(14),
    marginLeft: widthPixel(5),
    marginBottom: 0,
  },
  titleInfoHit: {
    marginLeft: widthPixel(4),
    paddingHorizontal: widthPixel(4),
    paddingVertical: heightPixel(2),
  },
  titleInfo: {
    fontFamily: fontFamilies.bold,
    fontSize: fontPixel(14),
    lineHeight: fontPixel(18),
  },
  mainConatiner: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    marginVertical: heightPixel(5),
  },
  container: {
    flex: 1,
    height: heightPixel(45),
    textAlign: 'left',
  },
  rightIcon: {
    width: widthPixel(24),
    height: widthPixel(24),
  },
});
