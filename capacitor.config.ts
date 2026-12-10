import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'vn.lichviet.app',
  appName: 'Lịch Việt Nam',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_calendar',
      iconColor: '#C53030',
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#F5F4F0',
    },
  },
};

export default config;
