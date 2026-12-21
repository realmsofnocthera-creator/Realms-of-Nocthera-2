/**
 * O idioma do jogo neste aparelho (21/12/2026): "auto" segue o idioma do navegador (português para quem usa português, inglês para os demais)
 * e o jogador troca em Configurações. A escolha fica no localStorage, como o som e o "Reduzir movimento".
 */
export const IDIOMAS = ['pt', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];
export type PreferenciaDeIdioma = Idioma | 'auto';

export const CHAVE_DO_IDIOMA = 'nocthera:idioma';
/** Cada idioma aparece sempre com o próprio nome, para quem abriu o jogo no idioma errado achar o seu. */
export const NOME_DO_IDIOMA: Readonly<Record<Idioma, string>> = { pt: 'Português (Brasil)', en: 'English' };
export const TAG_DO_IDIOMA: Readonly<Record<Idioma, string>> = { pt: 'pt-BR', en: 'en' };

export const ehIdioma = (v: unknown): v is Idioma => IDIOMAS.includes(v as Idioma);

/** O primeiro idioma do navegador que o jogo fala; sem nenhum, inglês. */
export function idiomaDoNavegador(preferidos: readonly string[]): Idioma {
  for (const p of preferidos) {
    const base = p.toLowerCase().split('-')[0];
    if (ehIdioma(base)) return base;
  }
  return preferidos.length ? 'en' : 'pt';
}

export function preferenciaDeIdioma(): PreferenciaDeIdioma {
  try {
    const v = window.localStorage.getItem(CHAVE_DO_IDIOMA);
    return ehIdioma(v) ? v : 'auto';
  } catch {
    return 'auto';
  }
}

export function idiomaAtual(): Idioma {
  if (typeof window === 'undefined') return 'pt';
  const p = preferenciaDeIdioma();
  return p === 'auto' ? idiomaDoNavegador(window.navigator.languages ?? [window.navigator.language]) : p;
}

/** Guarda a escolha e recarrega: a tela inteira volta a ser desenhada no idioma novo. */
export function definirIdioma(p: PreferenciaDeIdioma): void {
  const antes = idiomaAtual();
  try {
    if (p === 'auto') window.localStorage.removeItem(CHAVE_DO_IDIOMA);
    else window.localStorage.setItem(CHAVE_DO_IDIOMA, p);
  } catch {
    return; // sem armazenamento não há como lembrar a escolha
  }
  if (idiomaAtual() !== antes) window.location.reload();
}

/**
 * Roda antes da primeira pintura (no <head>): marca o idioma no <html> e segura a tela até o dicionário chegar, para o jogo não piscar em
 * português. Se algo falhar, a tela aparece de qualquer jeito depois de 4 segundos.
 */
export const SCRIPT_DO_IDIOMA = `(function(){try{var p=localStorage.getItem('${CHAVE_DO_IDIOMA}'),l=navigator.languages||[navigator.language],i=p;if(i!=='pt'&&i!=='en'){i=l.length?'en':'pt';for(var k=0;k<l.length;k++){var b=String(l[k]).toLowerCase().split('-')[0];if(b==='pt'||b==='en'){i=b;break}}}if(i==='en'){var h=document.documentElement;h.lang='en';h.setAttribute('data-traduzindo','');setTimeout(function(){h.removeAttribute('data-traduzindo')},4000)}}catch(e){}})()`;
