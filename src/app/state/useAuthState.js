import { useRef, useState } from 'react';

export function useAuthState() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [registerStep, setRegisterStep] = useState(0);
  const [registerData, setRegisterData] = useState({
    username: '',
    fullName: '',
    birthDate: '',
    email: '',
    password: '',
    country: 'Angola',
    province: '',
    municipality: '',
    language: 'pt',
  });
  const [registerBusy, setRegisterBusy] = useState(false);
  return {
    email,
    setEmail,
    password,
    setPassword,
    authMode,
    setAuthMode,
    registerStep,
    setRegisterStep,
    registerData,
    setRegisterData,
    registerBusy,
    setRegisterBusy
  };
}
