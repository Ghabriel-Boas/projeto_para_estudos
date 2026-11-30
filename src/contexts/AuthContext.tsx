import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PublicUser } from '../domain/model';
import { autenticar, cadastrar, recuperarSessao, salvarSessao } from '../services/auth';
import { encerrarConta } from '../services/academic';

type Sessao = {
  usuario: PublicUser | null; carregando: boolean; erro: string; recuperar: () => void;
  login: (email: string, senha: string) => Promise<void>;
  cadastro: (nome: string, email: string, senha: string, confirmacao: string) => Promise<void>;
  logout: () => Promise<void>;
};
const Auth = createContext<Sessao | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<PublicUser | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const ocupado = useRef(false);
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    let montado = true;
    recuperarSessao().then(pessoa => {
      if (montado) setUsuario(pessoa);
    }).catch(() => {
      if (montado) setErro('Não foi possível recuperar sua sessão.');
    }).finally(() => {
      if (montado) setCarregando(false);
    });
    return () => { montado = false; };
  }, [tentativa]);
  function recuperar() {
    setCarregando(true);
    setErro('');
    setTentativa(n => n + 1);
  }
  async function entrar(conta: () => Promise<PublicUser>) {
    if (ocupado.current) throw new Error('Já existe uma operação em andamento.');
    ocupado.current = true;
    try {
      const pessoa = await conta();
      await salvarSessao(pessoa.id);
      setUsuario(pessoa);
    } finally { ocupado.current = false; }
  }
  return <Auth.Provider value={{
    usuario, carregando, erro, recuperar,
    login: (email, senha) => entrar(() => autenticar(email, senha)),
    cadastro: (nome, email, senha, confirmacao) => entrar(() => cadastrar(nome, email, senha, confirmacao)),
    logout: async () => {
      if (!usuario || ocupado.current) return;
      ocupado.current = true;
      try {
        await encerrarConta(usuario.id);
        setUsuario(null);
      } finally { ocupado.current = false; }
    },
  }}>{children}</Auth.Provider>;
}
export function useAuth() {
  const sessao = useContext(Auth);
  if (!sessao) throw new Error('Provedor de autenticação indisponível.');
  return sessao;
}
