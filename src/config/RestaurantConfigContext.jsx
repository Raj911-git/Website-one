import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_RESTAURANT_CONFIG } from './restaurantConfig';

const RestaurantConfigContext = createContext(DEFAULT_RESTAURANT_CONFIG);

export function RestaurantConfigProvider({ children, initialConfig = DEFAULT_RESTAURANT_CONFIG }) {
  const [config, setConfig] = useState(initialConfig);

  const updateConfig = (newConfig) => {
    setConfig(prev => ({
      ...prev,
      ...newConfig,
      contact: { ...prev.contact, ...(newConfig.contact || {}) },
      branding: { 
        ...prev.branding, 
        ...(newConfig.branding || {}),
        theme: { ...prev.branding?.theme, ...(newConfig.branding?.theme || {}) }
      },
      settings: { ...prev.settings, ...(newConfig.settings || {}) }
    }));
  };

  return (
    <RestaurantConfigContext.Provider value={{ config, updateConfig }}>
      {children}
    </RestaurantConfigContext.Provider>
  );
}

export function useRestaurantConfig() {
  return useContext(RestaurantConfigContext);
}
