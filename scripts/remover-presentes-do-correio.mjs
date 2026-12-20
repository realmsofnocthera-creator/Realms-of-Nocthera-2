#!/usr/bin/env node
/**
 * REMOVER PRESENTES DO CORREIO — tira do Correio as mensagens com presente que AINDA NÃO foram resgatadas.
 * Não mexe no que o jogador já resgatou (isso já entrou no personagem) nem nas mensagens sem presente.
 * Por padrão só LISTA (ensaio). IRREVERSÍVEL ao executar.
 *
 *   node scripts/remover-presentes-do-correio.mjs                       # ensaio: lista as mensagens com presente
 *   node scripts/remover-presentes-do-correio.mjs --executar            # apaga as mensagens "para todos" com presente
 *   node scripts/remover-presentes-do-correio.mjs --executar --jogadores  # e também as das caixas individuais, ainda não resgatadas
 *   (acrescente --ids=id1,id2 para apagar só essas mensagens "para todos")
 *
 * Usa as credenciais do gcloud (gcloud auth application-default login).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const resumo = (p) => {
  const mats = p?.materiais ? Object.values(p.materiais).reduce((a, b) => a + Number(b || 0), 0) : 0;
  const outros = Object.entries(p ?? {}).filter(([k, v]) => k !== 'materiais' && v && (typeof v !== 'object' || Object.keys(v).length)).map(([k]) => k);
  return [mats ? `${mats} materiais` : '', ...outros].filter(Boolean).join(', ') || '(vazio)';
};

const aqui = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(resolve(aqui, '../firebase-applet-config.json'), 'utf8'));
const args = process.argv.slice(2);
const executar = args.includes('--executar');
const jogadores = args.includes('--jogadores');
const ids = args.find((a) => a.startsWith('--ids='))?.slice(6).split(',').filter(Boolean) ?? null;

const { initializeApp } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: config.projectId }), config.firestoreDatabaseId);
console.log(`Projeto: ${config.projectId}\nModo:    ${executar ? 'EXECUTAR (apaga de verdade)' : 'ENSAIO (não apaga nada)'}\n`);

// 1. Mensagens "para todos" (coleção correioGeral)
const gerais = (await db.collection('correioGeral').get()).docs.filter((d) => d.data().presente && (!ids || ids.includes(d.id)));
console.log(`Mensagens PARA TODOS com presente: ${gerais.length}`);
for (const d of gerais) console.log(`  ${d.id}  "${d.data().titulo}"  [${resumo(d.data().presente)}]  criada em ${d.data().criadaEm}`);
if (executar) for (const d of gerais) await d.ref.delete();

// 2. Caixas individuais (campo correio de cada personagem)
if (jogadores) {
  let msgs = 0, pers = 0;
  const snap = await db.collection('characters').get();
  for (const d of snap.docs) {
    const caixa = d.data().correio;
    if (!Array.isArray(caixa)) continue;
    const mantidas = caixa.filter((m) => !(m?.presente && !m?.resgatada));
    const removidas = caixa.length - mantidas.length;
    if (!removidas) continue;
    msgs += removidas; pers++;
    if (executar) await d.ref.update({ correio: mantidas });
  }
  console.log(`\nCaixas individuais: ${msgs} mensagens com presente em ${pers} personagens.`);
}
console.log(executar ? '\nFEITO.' : '\nNada foi apagado. Para apagar de verdade, acrescente --executar.');
