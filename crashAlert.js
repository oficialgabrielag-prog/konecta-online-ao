/**
 * crashAlert.js — diagnóstico TEMPORÁRIO para crashes JavaScript.
 * REMOVER este ficheiro e a instalação em index.js antes da publicação na Play Store.
 */
import { Alert } from 'react-native';

let showing = false;

export function installCrashAlert() {
  const errorUtils = globalThis.ErrorUtils;
  if (!errorUtils || typeof errorUtils.getGlobalHandler !== 'function' || typeof errorUtils.setGlobalHandler !== 'function') {
    console.warn('[KONECTA CrashAlert] ErrorUtils indisponível; diagnóstico não instalado.');
    return false;
  }

  const previousHandler = errorUtils.getGlobalHandler();

  errorUtils.setGlobalHandler((error, isFatal) => {
    const safeError = error instanceof Error ? error : new Error(String(error));
    console.error('[KONECTA GlobalError]', isFatal ? 'FATAL' : 'ERRO', safeError.message, safeError.stack);

    const continueWithOriginalHandler = () => {
      showing = false;
      if (isFatal && typeof previousHandler === 'function') {
        previousHandler(safeError, true);
      }
    };

    if (showing) {
      if (isFatal) {
        // Não deixar um segundo erro fatal preso atrás do primeiro alerta.
        continueWithOriginalHandler();
      } else if (typeof previousHandler === 'function') {
        previousHandler(safeError, isFatal);
      }
      return;
    }

    showing = true;
    const stack = String(safeError.stack || '').split('\n').slice(0, 8).join('\n');
    try {
      Alert.alert(
        isFatal ? 'Erro fatal — envia uma captura' : 'Erro — envia uma captura',
        (safeError.message || String(error)) + (stack ? '\n\n' + stack : ''),
        [{ text: 'OK', onPress: continueWithOriginalHandler }],
        { cancelable: false }
      );
    } catch (alertError) {
      console.error('[KONECTA CrashAlert] Não foi possível mostrar o alerta:', alertError);
      continueWithOriginalHandler();
    }

    // Erros não fatais continuam a seguir o comportamento normal do React Native.
    if (!isFatal && typeof previousHandler === 'function') {
      previousHandler(safeError, false);
    }
  });

  console.info('[KONECTA CrashAlert] Diagnóstico temporário instalado.');
  return true;
}
