/**
 * Logger utility para controlar console.log en producción
 * En producción, los logs se deshabilitan automáticamente
 */

const isDevelopment = import.meta.env.MODE === 'development';

export const logger = {
  log: (...args: any[]) => {
    if (isDevelopment) {
      console.log(...args);
    }
  },

  info: (...args: any[]) => {
    if (isDevelopment) {
      console.info(...args);
    }
  },

  warn: (...args: any[]) => {
    // Warnings siempre se muestran, incluso en producción
    console.warn(...args);
  },

  error: (...args: any[]) => {
    // Errors siempre se muestran, incluso en producción
    console.error(...args);
  },

  debug: (...args: any[]) => {
    if (isDevelopment) {
      console.debug(...args);
    }
  },

  table: (data: any) => {
    if (isDevelopment) {
      console.table(data);
    }
  }
};

// Export default para uso simple: import logger from '@/utils/logger'
export default logger;
