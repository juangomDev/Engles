import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.juangom.engles',
  appName: 'Estudio de Inglés',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#f7f4ee',
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_engles',
      iconColor: '#b84a24',
    },
  },
};

export default config;
