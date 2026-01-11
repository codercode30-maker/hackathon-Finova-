// app/(tabs)/_layout.tsx
import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { Menu, Home, Receipt, BarChart3 } from 'lucide-react-native';

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const [showNavMenu, setShowNavMenu] = useState(false);
  const [menuAnimation] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(menuAnimation, {
      toValue: showNavMenu ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showNavMenu]);

  const handleNavigation = (route: string) => {
    setShowNavMenu(false);
    router.push(route);
  };

  const NavItem = ({ route, icon: Icon, label }: any) => {
    const isActive = pathname === route;
    return (
      <TouchableOpacity
        style={s.navItem}
        onPress={() => handleNavigation(route)}
      >
        <View style={[s.navIconWrapper, isActive && s.navIconWrapperActive]}>
          <Icon color={isActive ? "#fff" : "#8B5CF6"} size={20} />
        </View>
        <View style={s.navTextContainer}>
          <View style={s.navText}>
            {label.split('').map((char: string, i: number) => (
              <View key={i} style={s.navTextChar}>
                {char}
              </View>
            ))}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' }, // Hide bottom tab bar
        }}
      >
        <Tabs.Screen name="index" options={{ href: '/(tabs)' }} />
        <Tabs.Screen name="transactions" options={{ href: '/(tabs)/transactions' }} />
        <Tabs.Screen name="analytics" options={{ href: '/(tabs)/analytics' }} />
      </Tabs>

      {/* Hamburger Menu Button - Fixed on all screens */}
      <TouchableOpacity 
        style={s.hamburgerBtn} 
        onPress={() => setShowNavMenu(!showNavMenu)}
      >
        <Menu color="#fff" size={24} />
      </TouchableOpacity>

      {/* Navigation Menu */}
      {showNavMenu && (
        <>
          {/* Overlay to close menu when tapping outside */}
          <TouchableOpacity 
            style={s.menuOverlay}
            activeOpacity={1}
            onPress={() => setShowNavMenu(false)}
          />
          
          <Animated.View 
            style={[
              s.navMenu,
              {
                opacity: menuAnimation,
                transform: [{
                  translateY: menuAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [100, 0],
                  })
                }]
              }
            ]}
          >
            <NavItem route="/(tabs)" icon={Home} label="Home" />
            <NavItem route="/(tabs)/transactions" icon={Receipt} label="Transactions" />
            <NavItem route="/(tabs)/analytics" icon={BarChart3} label="Analytics" />
          </Animated.View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hamburgerBtn: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#1e293b',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: '#334155',
    zIndex: 1000,
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 999,
  },
  navMenu: {
    position: 'absolute',
    bottom: 95,
    right: 20,
    backgroundColor: '#020617',
    borderRadius: 18,
    padding: 6,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    minWidth: 170,
    zIndex: 1001,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginVertical: 2,
  },
  navIconWrapper: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    padding: 7,
    borderRadius: 10,
    marginRight: 10,
  },
  navIconWrapperActive: {
    backgroundColor: '#8B5CF6',
  },
  navTextContainer: {
    flex: 1,
  },
  navText: {
    flexDirection: 'row',
  },
  navTextChar: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});