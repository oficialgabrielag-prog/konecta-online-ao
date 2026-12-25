/**
 * Operações de autenticação e criação de conta da aplicação nativa KONECTA.
 * A validação de formulários, mensagens e estado de sessão pertencem ao App.js.
 */
export async function authenticateNativeUser(supabase, email, password) {
  if (!supabase?.auth?.signInWithPassword) {
    throw new Error('Serviço de autenticação indisponível.');
  }
  return supabase.auth.signInWithPassword({ email, password });
}

export async function registerNativeAccount(supabase, registrationData, normalizedBirthDate) {
  if (!supabase?.auth?.signUp || !supabase?.from) {
    throw new Error('Serviço de registo indisponível.');
  }

  const data = registrationData || {};
  const cleanUsername = String(data.username || '').trim().replace(/^@/, '').toLowerCase();
  const normalizedEmail = String(data.email || '').trim().toLowerCase();

  const { data: existingUsername, error: usernameCheckError } = await supabase
    .from('profiles')
    .select('user_id')
    .eq('username', cleanUsername)
    .maybeSingle();
  if (usernameCheckError) throw usernameCheckError;
  if (existingUsername) return { usernameTaken: true, data: null };

  const result = await supabase.auth.signUp({
    email: normalizedEmail,
    password: data.password,
    options: {
      data: {
        // Mantém os metadados já utilizados pelo registo web e nativo.
        full_name: String(data.fullName || '').trim(),
        username: cleanUsername,
        province: String(data.province || '').trim(),
        municipality: String(data.municipality || '').trim(),
        language: data.language === 'en' ? 'en' : 'pt',
        display_name: String(data.fullName || '').trim(),
        birth_date: normalizedBirthDate,
        country: String(data.country || '').trim(),
        preferred_language: data.language === 'en' ? 'en' : 'pt'
      }
    }
  });

  if (result.error) throw result.error;
  return { ...result, usernameTaken: false };
}
