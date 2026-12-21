import type { Tradutor } from './tradutor';

/**
 * Traduz o que está na tela e o que entrar nela depois. Um observador vê cada texto que o React escreve e troca antes da pintura, sem piscar.
 * Textos vizinhos ("Faltam ", "3", " dias") são lidos como uma frase só, para a ordem das palavras sair certa em inglês.
 * Nada dentro de `translate="no"` é tocado: chat, nomes de jogadores e textos que os jogadores escrevem.
 */
const ATRIBUTOS = ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext', 'aria-description'];
const FORA = '[translate="no"], script, style, textarea, code, noscript';

interface Marca {
  original: string;
  escrito: string;
}

export interface OpcoesDaTela {
  /** As imagens com texto desenhado: endereço em português para o endereço da versão traduzida. */
  imagens?: Readonly<Record<string, string>>;
  aoFaltar?: (texto: string) => void;
}

export function traduzirTela(raiz: HTMLElement, tradutor: Tradutor, { imagens = {}, aoFaltar }: OpcoesDaTela = {}): () => void {
  const textos = new WeakMap<Text, Marca>();
  const atributos = new WeakMap<Element, Record<string, Marca>>();

  const original = (n: Text) => {
    const m = textos.get(n);
    return m && m.escrito === n.data ? m.original : n.data;
  };
  const escrever = (n: Text, orig: string, novo: string) => {
    textos.set(n, { original: orig, escrito: novo });
    if (n.data !== novo) n.data = novo;
  };
  const traduzir = (s: string) => {
    if (aoFaltar && !tradutor.completo(s)) aoFaltar(s.trim());
    return tradutor.traduzir(s);
  };

  function sequencia(nos: Text[]) {
    const orig = nos.map(original);
    const frase = orig.join('');
    if (!frase.trim()) return;
    if (nos.length > 1 && tradutor.conhece(frase)) {
      nos.forEach((n, i) => escrever(n, orig[i], i === 0 ? traduzir(frase) : ''));
      return;
    }
    nos.forEach((n, i) => escrever(n, orig[i], traduzir(orig[i])));
  }

  function filhos(el: Element) {
    let seq: Text[] = [];
    for (let n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) seq.push(n as Text);
      else if (n.nodeType !== 8) {
        if (seq.length) sequencia(seq);
        seq = [];
      }
    }
    if (seq.length) sequencia(seq);
  }

  function atributo(el: Element, nome: string) {
    const atual = el.getAttribute(nome);
    if (!atual) return;
    const marcas = atributos.get(el) ?? {};
    const m = marcas[nome];
    const orig = m && m.escrito === atual ? m.original : atual;
    const novo = traduzir(orig);
    marcas[nome] = { original: orig, escrito: novo };
    atributos.set(el, marcas);
    if (novo !== atual) el.setAttribute(nome, novo);
  }

  function imagem(el: Element) {
    const nova = imagens[el.getAttribute('src') ?? ''];
    if (nova) el.setAttribute('src', nova);
  }

  function elemento(el: Element) {
    filhos(el);
    if (el.tagName === 'IMG') imagem(el);
    for (const a of ATRIBUTOS) if (el.hasAttribute(a)) atributo(el, a);
  }

  function arvore(el: Element) {
    if (el.closest(FORA)) return;
    elemento(el);
    for (let f = el.firstElementChild; f; f = f.nextElementSibling) if (!f.matches(FORA)) arvoreInterna(f);
  }
  function arvoreInterna(el: Element) {
    elemento(el);
    for (let f = el.firstElementChild; f; f = f.nextElementSibling) if (!f.matches(FORA)) arvoreInterna(f);
  }

  const observador = new MutationObserver((registros) => {
    const pais = new Set<Element>();
    const novos = new Set<Element>();
    for (const r of registros) {
      if (r.type === 'attributes') {
        const el = r.target as Element;
        if (r.attributeName === 'src') imagem(el);
        else if (el.isConnected && !el.closest(FORA)) atributo(el, r.attributeName!);
      } else if (r.type === 'characterData') {
        // o que nós escrevemos é descartado abaixo: esta mudança veio do jogo, e o valor atual é o original novo
        textos.delete(r.target as Text);
        if (r.target.parentElement) pais.add(r.target.parentElement);
      } else {
        if (r.target.nodeType === 1) pais.add(r.target as Element);
        r.addedNodes.forEach((n) => n.nodeType === 1 && novos.add(n as Element));
      }
    }
    for (const el of novos) if (el.isConnected) arvore(el);
    for (const el of pais) if (el.isConnected && !el.closest(FORA)) filhos(el);
    observador.takeRecords();
  });

  arvore(raiz);
  observador.observe(raiz, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUTOS, 'src'] });
  return () => observador.disconnect();
}
