import AsyncStorage from '@react-native-async-storage/async-storage';

export const KONECTA_LAST_CRASH_KEY = 'konecta_last_startup_crash_v1';

let installed = false;

export function installCrashAlert() {
  if (installed) return true;
  const errorUtils = globalThis.ErrorUtils;
  if (!errorUtils || typeof errorUtils.getGlobalHandler !== 'function' || typeof errorUtils.setGlobalHandler !== 'function') {
    console.warn('[KONECTA CrashAlert] ErrorUtils indisponível.');
    return false;
  }

  installed = true;
  const previousHandler = errorUtils.getGlobalHandler();
  errorUtils.setGlobalHandler((error, isFatal) => {
    const safeError = error instanceof Error ? error : new Error(String(error));
    const report = {
      message: safeError.message || String(error),
      stack: String(safeError.stack || ''),
      fatal: Boolean(isFatal),
      timestamp: new Date().toISOString(),
    };

    // A escrita é best-effort e nunca pode atrasar o handler nativo.
    try {
      void AsyncStorage.setItem(KONECTA_LAST_CRASH_KEY, JSON.stringify(report))
        .catch(storageError => console.warn('[KONECTA CrashAlert] Não foi possível guardar o erro:', storageError?.message || storageError));
    } catch (storageError) {
      console.warn('[KONECTA CrashAlert] AsyncStorage indisponível:', storageError?.message || storageError);
    }

    console.error('[KONECTA GlobalError]', isFatal ? 'FATAL' : 'ERRO', report.message, report.stack);
    if (typeof previousHandler === 'function') {
      try { previousHandler(safeError, Boolean(isFatal)); }
      catch (handlerError) { console.error('[KONECTA CrashAlert] Handler original falhou:', handlerError); }
    }
  });
  return true;
}
