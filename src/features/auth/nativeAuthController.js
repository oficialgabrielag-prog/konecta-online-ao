import { authenticateNativeUser, registerNativeAccount } from './nativeAuthService';
import { normalizeRegistrationBirthDate } from '../../utils/nativeFormatters';

export function createAuthController({ supabase, Alert, state , state }) {
  const { setRegisterData, email, password, registerStep, setRegisterStep, registerData, session, setSession, authMode, registerBusy, setRegisterBusy } = state;
const updateRegisterField = (key, value) => setRegisterData(current => ({...current,[key]:value}));


  const nextRegisterStep = () => {
    if (registerStep===1 && !registerData.username.trim()) return Alert.alert('Nome de utilizador','Escolhe o teu nome de utilizador.');
    if (registerStep===2) {
      const normalizedBirthDate = normalizeRegistrationBirthDate(registerData.birthDate);
      if (!registerData.fullName.trim() || !normalizedBirthDate) {
        return Alert.alert('Dados pessoais','Indica o nome completo e uma data de nascimento válida. Podes escrever no formato DD/MM/AAAA, MM/AAAA/DD ou AAAA-MM-DD.');
      }
      updateRegisterField('birthDate', normalizedBirthDate);
    }
    if (registerStep===3 && (!/^\S+@\S+\.\S+$/.test(registerData.email.trim()) || registerData.password.length<6)) return Alert.alert('Acesso à conta','Indica um email válido e uma palavra-passe com pelo menos 6 caracteres.');
    if (registerStep===4 && (!registerData.country.trim() || !registerData.province.trim() || !registerData.municipality.trim())) return Alert.alert('Localização','Indica o país, a província e o município.');
    if (registerStep<5) setRegisterStep(value=>value+1);
  };


  const signIn = async () => {
    if (registerBusy) return;
    if (authMode==='login') {
      if (!email.trim() || !password) return Alert.alert('Preenche os campos','Indica o email e a palavra-passe.');
      try {
        const result = await authenticateNativeUser(supabase, email.trim(), password);
        if(result.error) Alert.alert('Autenticação',result.error.message);
      } catch (error) {
        Alert.alert('Autenticação',error?.message||'Não foi possível iniciar sessão. Verifica a ligação e tenta novamente.');
      }
      return;
    }
    if(registerStep!==5)return nextRegisterStep();
    const d=registerData;
    const cleanUsername=String(d.username||'').trim().replace(/^@/,'').toLowerCase();
    const normalizedEmail=String(d.email||'').trim().toLowerCase();
    const normalizedBirthDate=normalizeRegistrationBirthDate(d.birthDate);
    const missingFields=[];
    if(!cleanUsername) missingFields.push('nome de utilizador');
    if(!d.fullName?.trim()) missingFields.push('nome completo');
    if(!normalizedBirthDate) missingFields.push('data de nascimento');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizedEmail)) missingFields.push('e-mail válido');
    if(!d.password||d.password.length<6) missingFields.push('palavra-passe (mínimo 6 caracteres)');
    if(!d.country?.trim()) missingFields.push('país');
    if(!d.province?.trim()) missingFields.push('província');
    if(missingFields.length) return Alert.alert('Verifica os teus dados','Falta preencher: '+missingFields.join(', ')+'. Volta ao passo indicado e corrige apenas esse campo.');
    setRegisterBusy(true);
    try {
      const result = await registerNativeAccount(supabase, d, normalizedBirthDate);
      if(result.usernameTaken) return Alert.alert('Nome de utilizador','Este nome já está em uso. Escolhe outro.');
      if(result.data?.session) setSession(result.data.session);
      setRegisterStep(6);
      if(!result.data?.session) Alert.alert('Confirma o email','Enviámos um link de confirmação. Continua a personalizar a tua experiência enquanto confirmas o endereço.');
    } catch(error) {
      console.warn('KONECTA registration error:',error?.message||error);
      Alert.alert('Não foi possível criar a conta',error?.message||'Ocorreu um erro inesperado. Tenta novamente.');
    } finally {
      setRegisterBusy(false);
    }
  };


  return { updateRegisterField, nextRegisterStep, signIn };
}
