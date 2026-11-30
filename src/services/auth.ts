import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { DEMO, type PublicUser } from '../domain/model';
import { emailValido, senhaValida } from '../domain/rules';
import { gravarJSON, lerJSON } from './storage';

type Conta = PublicUser & { salt: string; hash: string; iteracoes: number };
const SESSAO = 'unitask.session.v1';
const CONTAS = 'contas-v1';
const ITERACOES = 600_000;
const demo: PublicUser = { id: DEMO.id, nome: DEMO.nome, email: DEMO.email };
async function contas() {
  const lista = await lerJSON<Conta[]>(CONTAS);
  if (lista === null) return [];
  if (!Array.isArray(lista) || !lista.every(item =>
    item && [item.id, item.nome, item.email].every(v => typeof v === 'string') &&
    /^[0-9a-f]{32}$/.test(item.salt) && /^[0-9a-f]{64}$/.test(item.hash) &&
    Number.isSafeInteger(item.iteracoes) && item.iteracoes >= 1 && item.iteracoes <= 2_000_000)) {
    throw new Error('O cadastro local está corrompido. Os dados foram preservados.');
  }
  return lista;
}
const publico = ({ id, nome, email }: PublicUser): PublicUser => ({ id, nome, email });
function derivar(senha: string, salt: string, iteracoes: number) {
  return pbkdf2Async(sha256, senha, hexToBytes(salt), { c: iteracoes, dkLen: 32, asyncTick: 8 });
}
function verificar(a: Uint8Array, b: Uint8Array) {
  let diferenca = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diferenca |= a[i] ^ b[i];
  return diferenca === 0;
}
export async function autenticar(email: string, senha: string) {
  const normal = email.trim().toLowerCase();
  if (!emailValido(normal)) throw new Error('Informe um e-mail válido.');
  if (!senhaValida(senha)) throw new Error('Informe uma senha de 8 a 128 caracteres.');
  if (normal === demo.email && senha === DEMO.senha) return demo;
  const conta = (await contas()).find(item => item.email === normal);
  if (!conta || !verificar(await derivar(senha, conta.salt, conta.iteracoes), hexToBytes(conta.hash))) {
    throw new Error('E-mail ou senha incorretos.');
  }
  return publico(conta);
}
export async function cadastrar(nome: string, email: string, senha: string, confirmacao: string) {
  const normal = email.trim().toLowerCase();
  if (!nome.trim()) throw new Error('Informe seu nome.');
  if (!emailValido(normal)) throw new Error('Informe um e-mail válido.');
  if (!senhaValida(senha)) throw new Error('Use de 8 a 128 caracteres na senha.');
  if (senha !== confirmacao) throw new Error('A confirmação deve ser igual à senha.');
  const lista = await contas();
  if (normal === demo.email || lista.some(item => item.email === normal)) throw new Error('Este e-mail já está cadastrado.');
  const salt = bytesToHex(await Crypto.getRandomBytesAsync(16));
  const conta = {
    id: Crypto.randomUUID(), nome: nome.trim(), email: normal, salt, iteracoes: ITERACOES,
    hash: bytesToHex(await derivar(senha, salt, ITERACOES)),
  };
  await gravarJSON(CONTAS, [...lista, conta]);
  return publico(conta);
}
export async function recuperarSessao() {
  const id = Platform.OS === 'web' ? globalThis.sessionStorage.getItem(SESSAO) : await SecureStore.getItemAsync(SESSAO);
  if (!id) return null;
  if (id === demo.id) return demo;
  const conta = (await contas()).find(item => item.id === id);
  if (!conta) {
    await salvarSessao(null);
    return null;
  }
  return publico(conta);
}
export async function salvarSessao(id: string | null) {
  if (Platform.OS === 'web') {
    if (id) globalThis.sessionStorage.setItem(SESSAO, id);
    else globalThis.sessionStorage.removeItem(SESSAO);
  } else if (id) {
    await SecureStore.setItemAsync(SESSAO, id, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  } else {
    await SecureStore.deleteItemAsync(SESSAO);
  }
}
