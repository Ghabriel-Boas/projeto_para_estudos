import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';

export async function selecionarFoto() {
  // O seletor do sistema dá acesso somente à imagem escolhida.
  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.45, base64: Platform.OS === 'web',
  });
  if (resultado.canceled) return;
  const imagem = resultado.assets[0];
  if (Platform.OS === 'web') {
    if (!imagem.base64) throw new Error('Não foi possível ler a imagem selecionada.');
    return 'data:' + (imagem.mimeType || 'image/jpeg') + ';base64,' + imagem.base64;
  }
  const pasta = new Directory(Paths.document, 'unitask-perfis');
  pasta.create({ idempotent: true, intermediates: true });
  const extensao = imagem.uri.match(/\.(jpe?g|png|webp|heic|heif|gif|avif)(?:\?|$)/i)?.[1] ?? 'jpg';
  const nome = randomUUID() + '.' + extensao;
  new File(imagem.uri).copy(new File(pasta, nome));
  return nome;
}
export function uriFoto(foto?: string) {
  if (!foto || Platform.OS === 'web' || foto.startsWith('file:')) return foto;
  return new File(Paths.document, 'unitask-perfis', foto).uri;
}
export function limparFoto(foto?: string) {
  if (!foto || Platform.OS === 'web' || !/^[a-f0-9-]+\.[a-z]+$/i.test(foto)) return;
  try {
    const arquivo = new File(Paths.document, 'unitask-perfis', foto);
    if (arquivo.exists) arquivo.delete();
  } catch {
    // A foto persistida mais recente continua válida mesmo se a limpeza falhar.
  }
}
