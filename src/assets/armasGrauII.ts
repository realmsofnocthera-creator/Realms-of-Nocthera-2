import { srcDaImagem } from '@/assets/srcDaImagem';
import type { CategoriaArma } from '@/rules/armas';

/**
 * Arte das armas Míticas e Divinas do Grau II (10★ a 12★), em pixel art de 192 x 192 (arte provisória de 01/12/2026, até o Yuri mandar a final).
 * Fluxo: uma folha de 6 armas por monstro gerada no ElevenLabs (modelo gpt-image-2.5-sunburst, 3 colunas x 2 linhas), pixelada com o codixel
 * (`scripts/arte/pixelar-folha.cjs`, 96 x 96 que sobe 2x). A arma que evolui (a 2ª Mítica da 10★ e da 11★ e a Divina da 12★) usa a MESMA arte da anterior
 * com uma aura em pixel (`scripts/arte/aura-arma.cjs`): vermelha no Mítico e branco-pérola no Divino. A origem de cada imagem está em `docs/ARTE_DAS_ARMAS_GRAU_2.md`.
 */
import img_banquete_de_gelo_arma_espadaGrande from './images/forja/armas-grau2/banquete-de-gelo-arma-espadaGrande.webp';
import img_banquete_de_gelo_arma_katana from './images/forja/armas-grau2/banquete-de-gelo-arma-katana.webp';
import img_banquete_de_gelo_arma_lanca from './images/forja/armas-grau2/banquete-de-gelo-arma-lanca.webp';
import img_banquete_de_gelo_arma_espadaEscudo from './images/forja/armas-grau2/banquete-de-gelo-arma-espadaEscudo.webp';
import img_banquete_de_gelo_arma_grimorio from './images/forja/armas-grau2/banquete-de-gelo-arma-grimorio.webp';
import img_banquete_de_gelo_arma_cajado from './images/forja/armas-grau2/banquete-de-gelo-arma-cajado.webp';
import img_bote_da_serpe_ardente_espadaGrande from './images/forja/armas-grau2/bote-da-serpe-ardente-espadaGrande.webp';
import img_bote_da_serpe_ardente_katana from './images/forja/armas-grau2/bote-da-serpe-ardente-katana.webp';
import img_bote_da_serpe_ardente_lanca from './images/forja/armas-grau2/bote-da-serpe-ardente-lanca.webp';
import img_bote_da_serpe_ardente_espadaEscudo from './images/forja/armas-grau2/bote-da-serpe-ardente-espadaEscudo.webp';
import img_bote_da_serpe_ardente_grimorio from './images/forja/armas-grau2/bote-da-serpe-ardente-grimorio.webp';
import img_bote_da_serpe_ardente_cajado from './images/forja/armas-grau2/bote-da-serpe-ardente-cajado.webp';
import img_cinco_cabecas_espadaGrande from './images/forja/armas-grau2/cinco-cabecas-espadaGrande.webp';
import img_cinco_cabecas_katana from './images/forja/armas-grau2/cinco-cabecas-katana.webp';
import img_cinco_cabecas_lanca from './images/forja/armas-grau2/cinco-cabecas-lanca.webp';
import img_cinco_cabecas_espadaEscudo from './images/forja/armas-grau2/cinco-cabecas-espadaEscudo.webp';
import img_cinco_cabecas_grimorio from './images/forja/armas-grau2/cinco-cabecas-grimorio.webp';
import img_cinco_cabecas_cajado from './images/forja/armas-grau2/cinco-cabecas-cajado.webp';
import img_coracao_da_floresta_espadaGrande from './images/forja/armas-grau2/coracao-da-floresta-espadaGrande.webp';
import img_coracao_da_floresta_katana from './images/forja/armas-grau2/coracao-da-floresta-katana.webp';
import img_coracao_da_floresta_lanca from './images/forja/armas-grau2/coracao-da-floresta-lanca.webp';
import img_coracao_da_floresta_espadaEscudo from './images/forja/armas-grau2/coracao-da-floresta-espadaEscudo.webp';
import img_coracao_da_floresta_grimorio from './images/forja/armas-grau2/coracao-da-floresta-grimorio.webp';
import img_coracao_da_floresta_cajado from './images/forja/armas-grau2/coracao-da-floresta-cajado.webp';
import img_coroa_de_tempestade_arma_espadaGrande from './images/forja/armas-grau2/coroa-de-tempestade-arma-espadaGrande.webp';
import img_coroa_de_tempestade_arma_katana from './images/forja/armas-grau2/coroa-de-tempestade-arma-katana.webp';
import img_coroa_de_tempestade_arma_lanca from './images/forja/armas-grau2/coroa-de-tempestade-arma-lanca.webp';
import img_coroa_de_tempestade_arma_espadaEscudo from './images/forja/armas-grau2/coroa-de-tempestade-arma-espadaEscudo.webp';
import img_coroa_de_tempestade_arma_grimorio from './images/forja/armas-grau2/coroa-de-tempestade-arma-grimorio.webp';
import img_coroa_de_tempestade_arma_cajado from './images/forja/armas-grau2/coroa-de-tempestade-arma-cajado.webp';
import img_cryshanth_divina_espadaGrande from './images/forja/armas-grau2/cryshanth-divina-espadaGrande.webp';
import img_cryshanth_divina_katana from './images/forja/armas-grau2/cryshanth-divina-katana.webp';
import img_cryshanth_divina_lanca from './images/forja/armas-grau2/cryshanth-divina-lanca.webp';
import img_cryshanth_divina_espadaEscudo from './images/forja/armas-grau2/cryshanth-divina-espadaEscudo.webp';
import img_cryshanth_divina_grimorio from './images/forja/armas-grau2/cryshanth-divina-grimorio.webp';
import img_cryshanth_divina_cajado from './images/forja/armas-grau2/cryshanth-divina-cajado.webp';
import img_cryshanth_mitica_espadaGrande from './images/forja/armas-grau2/cryshanth-mitica-espadaGrande.webp';
import img_cryshanth_mitica_katana from './images/forja/armas-grau2/cryshanth-mitica-katana.webp';
import img_cryshanth_mitica_lanca from './images/forja/armas-grau2/cryshanth-mitica-lanca.webp';
import img_cryshanth_mitica_espadaEscudo from './images/forja/armas-grau2/cryshanth-mitica-espadaEscudo.webp';
import img_cryshanth_mitica_grimorio from './images/forja/armas-grau2/cryshanth-mitica-grimorio.webp';
import img_cryshanth_mitica_cajado from './images/forja/armas-grau2/cryshanth-mitica-cajado.webp';
import img_drazhkorath_divina_espadaGrande from './images/forja/armas-grau2/drazhkorath-divina-espadaGrande.webp';
import img_drazhkorath_divina_katana from './images/forja/armas-grau2/drazhkorath-divina-katana.webp';
import img_drazhkorath_divina_lanca from './images/forja/armas-grau2/drazhkorath-divina-lanca.webp';
import img_drazhkorath_divina_espadaEscudo from './images/forja/armas-grau2/drazhkorath-divina-espadaEscudo.webp';
import img_drazhkorath_divina_grimorio from './images/forja/armas-grau2/drazhkorath-divina-grimorio.webp';
import img_drazhkorath_divina_cajado from './images/forja/armas-grau2/drazhkorath-divina-cajado.webp';
import img_drazhkorath_mitica_espadaGrande from './images/forja/armas-grau2/drazhkorath-mitica-espadaGrande.webp';
import img_drazhkorath_mitica_katana from './images/forja/armas-grau2/drazhkorath-mitica-katana.webp';
import img_drazhkorath_mitica_lanca from './images/forja/armas-grau2/drazhkorath-mitica-lanca.webp';
import img_drazhkorath_mitica_espadaEscudo from './images/forja/armas-grau2/drazhkorath-mitica-espadaEscudo.webp';
import img_drazhkorath_mitica_grimorio from './images/forja/armas-grau2/drazhkorath-mitica-grimorio.webp';
import img_drazhkorath_mitica_cajado from './images/forja/armas-grau2/drazhkorath-mitica-cajado.webp';
import img_elythrael_divina_espadaGrande from './images/forja/armas-grau2/elythrael-divina-espadaGrande.webp';
import img_elythrael_divina_katana from './images/forja/armas-grau2/elythrael-divina-katana.webp';
import img_elythrael_divina_lanca from './images/forja/armas-grau2/elythrael-divina-lanca.webp';
import img_elythrael_divina_espadaEscudo from './images/forja/armas-grau2/elythrael-divina-espadaEscudo.webp';
import img_elythrael_divina_grimorio from './images/forja/armas-grau2/elythrael-divina-grimorio.webp';
import img_elythrael_divina_cajado from './images/forja/armas-grau2/elythrael-divina-cajado.webp';
import img_elythrael_mitica_espadaGrande from './images/forja/armas-grau2/elythrael-mitica-espadaGrande.webp';
import img_elythrael_mitica_katana from './images/forja/armas-grau2/elythrael-mitica-katana.webp';
import img_elythrael_mitica_lanca from './images/forja/armas-grau2/elythrael-mitica-lanca.webp';
import img_elythrael_mitica_espadaEscudo from './images/forja/armas-grau2/elythrael-mitica-espadaEscudo.webp';
import img_elythrael_mitica_grimorio from './images/forja/armas-grau2/elythrael-mitica-grimorio.webp';
import img_elythrael_mitica_cajado from './images/forja/armas-grau2/elythrael-mitica-cajado.webp';
import img_ishvaleth_divina_espadaGrande from './images/forja/armas-grau2/ishvaleth-divina-espadaGrande.webp';
import img_ishvaleth_divina_katana from './images/forja/armas-grau2/ishvaleth-divina-katana.webp';
import img_ishvaleth_divina_lanca from './images/forja/armas-grau2/ishvaleth-divina-lanca.webp';
import img_ishvaleth_divina_espadaEscudo from './images/forja/armas-grau2/ishvaleth-divina-espadaEscudo.webp';
import img_ishvaleth_divina_grimorio from './images/forja/armas-grau2/ishvaleth-divina-grimorio.webp';
import img_ishvaleth_divina_cajado from './images/forja/armas-grau2/ishvaleth-divina-cajado.webp';
import img_ishvaleth_mitica_espadaGrande from './images/forja/armas-grau2/ishvaleth-mitica-espadaGrande.webp';
import img_ishvaleth_mitica_katana from './images/forja/armas-grau2/ishvaleth-mitica-katana.webp';
import img_ishvaleth_mitica_lanca from './images/forja/armas-grau2/ishvaleth-mitica-lanca.webp';
import img_ishvaleth_mitica_espadaEscudo from './images/forja/armas-grau2/ishvaleth-mitica-espadaEscudo.webp';
import img_ishvaleth_mitica_grimorio from './images/forja/armas-grau2/ishvaleth-mitica-grimorio.webp';
import img_ishvaleth_mitica_cajado from './images/forja/armas-grau2/ishvaleth-mitica-cajado.webp';
import img_kragmoor_divina_espadaGrande from './images/forja/armas-grau2/kragmoor-divina-espadaGrande.webp';
import img_kragmoor_divina_katana from './images/forja/armas-grau2/kragmoor-divina-katana.webp';
import img_kragmoor_divina_lanca from './images/forja/armas-grau2/kragmoor-divina-lanca.webp';
import img_kragmoor_divina_espadaEscudo from './images/forja/armas-grau2/kragmoor-divina-espadaEscudo.webp';
import img_kragmoor_divina_grimorio from './images/forja/armas-grau2/kragmoor-divina-grimorio.webp';
import img_kragmoor_divina_cajado from './images/forja/armas-grau2/kragmoor-divina-cajado.webp';
import img_kragmoor_mitica_espadaGrande from './images/forja/armas-grau2/kragmoor-mitica-espadaGrande.webp';
import img_kragmoor_mitica_katana from './images/forja/armas-grau2/kragmoor-mitica-katana.webp';
import img_kragmoor_mitica_lanca from './images/forja/armas-grau2/kragmoor-mitica-lanca.webp';
import img_kragmoor_mitica_espadaEscudo from './images/forja/armas-grau2/kragmoor-mitica-espadaEscudo.webp';
import img_kragmoor_mitica_grimorio from './images/forja/armas-grau2/kragmoor-mitica-grimorio.webp';
import img_kragmoor_mitica_cajado from './images/forja/armas-grau2/kragmoor-mitica-cajado.webp';
import img_mandibula_roida_arma_espadaGrande from './images/forja/armas-grau2/mandibula-roida-arma-espadaGrande.webp';
import img_mandibula_roida_arma_katana from './images/forja/armas-grau2/mandibula-roida-arma-katana.webp';
import img_mandibula_roida_arma_lanca from './images/forja/armas-grau2/mandibula-roida-arma-lanca.webp';
import img_mandibula_roida_arma_espadaEscudo from './images/forja/armas-grau2/mandibula-roida-arma-espadaEscudo.webp';
import img_mandibula_roida_arma_grimorio from './images/forja/armas-grau2/mandibula-roida-arma-grimorio.webp';
import img_mandibula_roida_arma_cajado from './images/forja/armas-grau2/mandibula-roida-arma-cajado.webp';
import img_mil_maos_espadaGrande from './images/forja/armas-grau2/mil-maos-espadaGrande.webp';
import img_mil_maos_katana from './images/forja/armas-grau2/mil-maos-katana.webp';
import img_mil_maos_lanca from './images/forja/armas-grau2/mil-maos-lanca.webp';
import img_mil_maos_espadaEscudo from './images/forja/armas-grau2/mil-maos-espadaEscudo.webp';
import img_mil_maos_grimorio from './images/forja/armas-grau2/mil-maos-grimorio.webp';
import img_mil_maos_cajado from './images/forja/armas-grau2/mil-maos-cajado.webp';
import img_morgaroth_divina_espadaGrande from './images/forja/armas-grau2/morgaroth-divina-espadaGrande.webp';
import img_morgaroth_divina_katana from './images/forja/armas-grau2/morgaroth-divina-katana.webp';
import img_morgaroth_divina_lanca from './images/forja/armas-grau2/morgaroth-divina-lanca.webp';
import img_morgaroth_divina_espadaEscudo from './images/forja/armas-grau2/morgaroth-divina-espadaEscudo.webp';
import img_morgaroth_divina_grimorio from './images/forja/armas-grau2/morgaroth-divina-grimorio.webp';
import img_morgaroth_divina_cajado from './images/forja/armas-grau2/morgaroth-divina-cajado.webp';
import img_morgaroth_mitica_espadaGrande from './images/forja/armas-grau2/morgaroth-mitica-espadaGrande.webp';
import img_morgaroth_mitica_katana from './images/forja/armas-grau2/morgaroth-mitica-katana.webp';
import img_morgaroth_mitica_lanca from './images/forja/armas-grau2/morgaroth-mitica-lanca.webp';
import img_morgaroth_mitica_espadaEscudo from './images/forja/armas-grau2/morgaroth-mitica-espadaEscudo.webp';
import img_morgaroth_mitica_grimorio from './images/forja/armas-grau2/morgaroth-mitica-grimorio.webp';
import img_morgaroth_mitica_cajado from './images/forja/armas-grau2/morgaroth-mitica-cajado.webp';
import img_nucleo_do_devorador_arma_espadaGrande from './images/forja/armas-grau2/nucleo-do-devorador-arma-espadaGrande.webp';
import img_nucleo_do_devorador_arma_katana from './images/forja/armas-grau2/nucleo-do-devorador-arma-katana.webp';
import img_nucleo_do_devorador_arma_lanca from './images/forja/armas-grau2/nucleo-do-devorador-arma-lanca.webp';
import img_nucleo_do_devorador_arma_espadaEscudo from './images/forja/armas-grau2/nucleo-do-devorador-arma-espadaEscudo.webp';
import img_nucleo_do_devorador_arma_grimorio from './images/forja/armas-grau2/nucleo-do-devorador-arma-grimorio.webp';
import img_nucleo_do_devorador_arma_cajado from './images/forja/armas-grau2/nucleo-do-devorador-arma-cajado.webp';
import img_nyxarael_divina_espadaGrande from './images/forja/armas-grau2/nyxarael-divina-espadaGrande.webp';
import img_nyxarael_divina_katana from './images/forja/armas-grau2/nyxarael-divina-katana.webp';
import img_nyxarael_divina_lanca from './images/forja/armas-grau2/nyxarael-divina-lanca.webp';
import img_nyxarael_divina_espadaEscudo from './images/forja/armas-grau2/nyxarael-divina-espadaEscudo.webp';
import img_nyxarael_divina_grimorio from './images/forja/armas-grau2/nyxarael-divina-grimorio.webp';
import img_nyxarael_divina_cajado from './images/forja/armas-grau2/nyxarael-divina-cajado.webp';
import img_nyxarael_mitica_espadaGrande from './images/forja/armas-grau2/nyxarael-mitica-espadaGrande.webp';
import img_nyxarael_mitica_katana from './images/forja/armas-grau2/nyxarael-mitica-katana.webp';
import img_nyxarael_mitica_lanca from './images/forja/armas-grau2/nyxarael-mitica-lanca.webp';
import img_nyxarael_mitica_espadaEscudo from './images/forja/armas-grau2/nyxarael-mitica-espadaEscudo.webp';
import img_nyxarael_mitica_grimorio from './images/forja/armas-grau2/nyxarael-mitica-grimorio.webp';
import img_nyxarael_mitica_cajado from './images/forja/armas-grau2/nyxarael-mitica-cajado.webp';
import img_ozrakhael_divina_espadaGrande from './images/forja/armas-grau2/ozrakhael-divina-espadaGrande.webp';
import img_ozrakhael_divina_katana from './images/forja/armas-grau2/ozrakhael-divina-katana.webp';
import img_ozrakhael_divina_lanca from './images/forja/armas-grau2/ozrakhael-divina-lanca.webp';
import img_ozrakhael_divina_espadaEscudo from './images/forja/armas-grau2/ozrakhael-divina-espadaEscudo.webp';
import img_ozrakhael_divina_grimorio from './images/forja/armas-grau2/ozrakhael-divina-grimorio.webp';
import img_ozrakhael_divina_cajado from './images/forja/armas-grau2/ozrakhael-divina-cajado.webp';
import img_ozrakhael_mitica_espadaGrande from './images/forja/armas-grau2/ozrakhael-mitica-espadaGrande.webp';
import img_ozrakhael_mitica_katana from './images/forja/armas-grau2/ozrakhael-mitica-katana.webp';
import img_ozrakhael_mitica_lanca from './images/forja/armas-grau2/ozrakhael-mitica-lanca.webp';
import img_ozrakhael_mitica_espadaEscudo from './images/forja/armas-grau2/ozrakhael-mitica-espadaEscudo.webp';
import img_ozrakhael_mitica_grimorio from './images/forja/armas-grau2/ozrakhael-mitica-grimorio.webp';
import img_ozrakhael_mitica_cajado from './images/forja/armas-grau2/ozrakhael-mitica-cajado.webp';
import img_presa_de_brasa_negra_espadaGrande from './images/forja/armas-grau2/presa-de-brasa-negra-espadaGrande.webp';
import img_presa_de_brasa_negra_katana from './images/forja/armas-grau2/presa-de-brasa-negra-katana.webp';
import img_presa_de_brasa_negra_lanca from './images/forja/armas-grau2/presa-de-brasa-negra-lanca.webp';
import img_presa_de_brasa_negra_espadaEscudo from './images/forja/armas-grau2/presa-de-brasa-negra-espadaEscudo.webp';
import img_presa_de_brasa_negra_grimorio from './images/forja/armas-grau2/presa-de-brasa-negra-grimorio.webp';
import img_presa_de_brasa_negra_cajado from './images/forja/armas-grau2/presa-de-brasa-negra-cajado.webp';
import img_raiz_partida_espadaGrande from './images/forja/armas-grau2/raiz-partida-espadaGrande.webp';
import img_raiz_partida_katana from './images/forja/armas-grau2/raiz-partida-katana.webp';
import img_raiz_partida_lanca from './images/forja/armas-grau2/raiz-partida-lanca.webp';
import img_raiz_partida_espadaEscudo from './images/forja/armas-grau2/raiz-partida-espadaEscudo.webp';
import img_raiz_partida_grimorio from './images/forja/armas-grau2/raiz-partida-grimorio.webp';
import img_raiz_partida_cajado from './images/forja/armas-grau2/raiz-partida-cajado.webp';
import img_sentenca_de_ouro_espadaGrande from './images/forja/armas-grau2/sentenca-de-ouro-espadaGrande.webp';
import img_sentenca_de_ouro_katana from './images/forja/armas-grau2/sentenca-de-ouro-katana.webp';
import img_sentenca_de_ouro_lanca from './images/forja/armas-grau2/sentenca-de-ouro-lanca.webp';
import img_sentenca_de_ouro_espadaEscudo from './images/forja/armas-grau2/sentenca-de-ouro-espadaEscudo.webp';
import img_sentenca_de_ouro_grimorio from './images/forja/armas-grau2/sentenca-de-ouro-grimorio.webp';
import img_sentenca_de_ouro_cajado from './images/forja/armas-grau2/sentenca-de-ouro-cajado.webp';
import img_seraphyel_divina_espadaGrande from './images/forja/armas-grau2/seraphyel-divina-espadaGrande.webp';
import img_seraphyel_divina_katana from './images/forja/armas-grau2/seraphyel-divina-katana.webp';
import img_seraphyel_divina_lanca from './images/forja/armas-grau2/seraphyel-divina-lanca.webp';
import img_seraphyel_divina_espadaEscudo from './images/forja/armas-grau2/seraphyel-divina-espadaEscudo.webp';
import img_seraphyel_divina_grimorio from './images/forja/armas-grau2/seraphyel-divina-grimorio.webp';
import img_seraphyel_divina_cajado from './images/forja/armas-grau2/seraphyel-divina-cajado.webp';
import img_seraphyel_mitica_espadaGrande from './images/forja/armas-grau2/seraphyel-mitica-espadaGrande.webp';
import img_seraphyel_mitica_katana from './images/forja/armas-grau2/seraphyel-mitica-katana.webp';
import img_seraphyel_mitica_lanca from './images/forja/armas-grau2/seraphyel-mitica-lanca.webp';
import img_seraphyel_mitica_espadaEscudo from './images/forja/armas-grau2/seraphyel-mitica-espadaEscudo.webp';
import img_seraphyel_mitica_grimorio from './images/forja/armas-grau2/seraphyel-mitica-grimorio.webp';
import img_seraphyel_mitica_cajado from './images/forja/armas-grau2/seraphyel-mitica-cajado.webp';
import img_sussurro_do_vazio_arma_espadaGrande from './images/forja/armas-grau2/sussurro-do-vazio-arma-espadaGrande.webp';
import img_sussurro_do_vazio_arma_katana from './images/forja/armas-grau2/sussurro-do-vazio-arma-katana.webp';
import img_sussurro_do_vazio_arma_lanca from './images/forja/armas-grau2/sussurro-do-vazio-arma-lanca.webp';
import img_sussurro_do_vazio_arma_espadaEscudo from './images/forja/armas-grau2/sussurro-do-vazio-arma-espadaEscudo.webp';
import img_sussurro_do_vazio_arma_grimorio from './images/forja/armas-grau2/sussurro-do-vazio-arma-grimorio.webp';
import img_sussurro_do_vazio_arma_cajado from './images/forja/armas-grau2/sussurro-do-vazio-arma-cajado.webp';
import img_teia_gelida_arma_espadaGrande from './images/forja/armas-grau2/teia-gelida-arma-espadaGrande.webp';
import img_teia_gelida_arma_katana from './images/forja/armas-grau2/teia-gelida-arma-katana.webp';
import img_teia_gelida_arma_lanca from './images/forja/armas-grau2/teia-gelida-arma-lanca.webp';
import img_teia_gelida_arma_espadaEscudo from './images/forja/armas-grau2/teia-gelida-arma-espadaEscudo.webp';
import img_teia_gelida_arma_grimorio from './images/forja/armas-grau2/teia-gelida-arma-grimorio.webp';
import img_teia_gelida_arma_cajado from './images/forja/armas-grau2/teia-gelida-arma-cajado.webp';
import img_tempestade_morta_arma_espadaGrande from './images/forja/armas-grau2/tempestade-morta-arma-espadaGrande.webp';
import img_tempestade_morta_arma_katana from './images/forja/armas-grau2/tempestade-morta-arma-katana.webp';
import img_tempestade_morta_arma_lanca from './images/forja/armas-grau2/tempestade-morta-arma-lanca.webp';
import img_tempestade_morta_arma_espadaEscudo from './images/forja/armas-grau2/tempestade-morta-arma-espadaEscudo.webp';
import img_tempestade_morta_arma_grimorio from './images/forja/armas-grau2/tempestade-morta-arma-grimorio.webp';
import img_tempestade_morta_arma_cajado from './images/forja/armas-grau2/tempestade-morta-arma-cajado.webp';
import img_thyrmakar_divina_espadaGrande from './images/forja/armas-grau2/thyrmakar-divina-espadaGrande.webp';
import img_thyrmakar_divina_katana from './images/forja/armas-grau2/thyrmakar-divina-katana.webp';
import img_thyrmakar_divina_lanca from './images/forja/armas-grau2/thyrmakar-divina-lanca.webp';
import img_thyrmakar_divina_espadaEscudo from './images/forja/armas-grau2/thyrmakar-divina-espadaEscudo.webp';
import img_thyrmakar_divina_grimorio from './images/forja/armas-grau2/thyrmakar-divina-grimorio.webp';
import img_thyrmakar_divina_cajado from './images/forja/armas-grau2/thyrmakar-divina-cajado.webp';
import img_thyrmakar_mitica_espadaGrande from './images/forja/armas-grau2/thyrmakar-mitica-espadaGrande.webp';
import img_thyrmakar_mitica_katana from './images/forja/armas-grau2/thyrmakar-mitica-katana.webp';
import img_thyrmakar_mitica_lanca from './images/forja/armas-grau2/thyrmakar-mitica-lanca.webp';
import img_thyrmakar_mitica_espadaEscudo from './images/forja/armas-grau2/thyrmakar-mitica-espadaEscudo.webp';
import img_thyrmakar_mitica_grimorio from './images/forja/armas-grau2/thyrmakar-mitica-grimorio.webp';
import img_thyrmakar_mitica_cajado from './images/forja/armas-grau2/thyrmakar-mitica-cajado.webp';
import img_trono_esquecido_espadaGrande from './images/forja/armas-grau2/trono-esquecido-espadaGrande.webp';
import img_trono_esquecido_katana from './images/forja/armas-grau2/trono-esquecido-katana.webp';
import img_trono_esquecido_lanca from './images/forja/armas-grau2/trono-esquecido-lanca.webp';
import img_trono_esquecido_espadaEscudo from './images/forja/armas-grau2/trono-esquecido-espadaEscudo.webp';
import img_trono_esquecido_grimorio from './images/forja/armas-grau2/trono-esquecido-grimorio.webp';
import img_trono_esquecido_cajado from './images/forja/armas-grau2/trono-esquecido-cajado.webp';
import img_veu_das_mil_almas_arma_espadaGrande from './images/forja/armas-grau2/veu-das-mil-almas-arma-espadaGrande.webp';
import img_veu_das_mil_almas_arma_katana from './images/forja/armas-grau2/veu-das-mil-almas-arma-katana.webp';
import img_veu_das_mil_almas_arma_lanca from './images/forja/armas-grau2/veu-das-mil-almas-arma-lanca.webp';
import img_veu_das_mil_almas_arma_espadaEscudo from './images/forja/armas-grau2/veu-das-mil-almas-arma-espadaEscudo.webp';
import img_veu_das_mil_almas_arma_grimorio from './images/forja/armas-grau2/veu-das-mil-almas-arma-grimorio.webp';
import img_veu_das_mil_almas_arma_cajado from './images/forja/armas-grau2/veu-das-mil-almas-arma-cajado.webp';
import img_vhorgrim_divina_espadaGrande from './images/forja/armas-grau2/vhorgrim-divina-espadaGrande.webp';
import img_vhorgrim_divina_katana from './images/forja/armas-grau2/vhorgrim-divina-katana.webp';
import img_vhorgrim_divina_lanca from './images/forja/armas-grau2/vhorgrim-divina-lanca.webp';
import img_vhorgrim_divina_espadaEscudo from './images/forja/armas-grau2/vhorgrim-divina-espadaEscudo.webp';
import img_vhorgrim_divina_grimorio from './images/forja/armas-grau2/vhorgrim-divina-grimorio.webp';
import img_vhorgrim_divina_cajado from './images/forja/armas-grau2/vhorgrim-divina-cajado.webp';
import img_vhorgrim_mitica_espadaGrande from './images/forja/armas-grau2/vhorgrim-mitica-espadaGrande.webp';
import img_vhorgrim_mitica_katana from './images/forja/armas-grau2/vhorgrim-mitica-katana.webp';
import img_vhorgrim_mitica_lanca from './images/forja/armas-grau2/vhorgrim-mitica-lanca.webp';
import img_vhorgrim_mitica_espadaEscudo from './images/forja/armas-grau2/vhorgrim-mitica-espadaEscudo.webp';
import img_vhorgrim_mitica_grimorio from './images/forja/armas-grau2/vhorgrim-mitica-grimorio.webp';
import img_vhorgrim_mitica_cajado from './images/forja/armas-grau2/vhorgrim-mitica-cajado.webp';
import img_zhallurex_divina_espadaGrande from './images/forja/armas-grau2/zhallurex-divina-espadaGrande.webp';
import img_zhallurex_divina_katana from './images/forja/armas-grau2/zhallurex-divina-katana.webp';
import img_zhallurex_divina_lanca from './images/forja/armas-grau2/zhallurex-divina-lanca.webp';
import img_zhallurex_divina_espadaEscudo from './images/forja/armas-grau2/zhallurex-divina-espadaEscudo.webp';
import img_zhallurex_divina_grimorio from './images/forja/armas-grau2/zhallurex-divina-grimorio.webp';
import img_zhallurex_divina_cajado from './images/forja/armas-grau2/zhallurex-divina-cajado.webp';
import img_zhallurex_mitica_espadaGrande from './images/forja/armas-grau2/zhallurex-mitica-espadaGrande.webp';
import img_zhallurex_mitica_katana from './images/forja/armas-grau2/zhallurex-mitica-katana.webp';
import img_zhallurex_mitica_lanca from './images/forja/armas-grau2/zhallurex-mitica-lanca.webp';
import img_zhallurex_mitica_espadaEscudo from './images/forja/armas-grau2/zhallurex-mitica-espadaEscudo.webp';
import img_zhallurex_mitica_grimorio from './images/forja/armas-grau2/zhallurex-mitica-grimorio.webp';
import img_zhallurex_mitica_cajado from './images/forja/armas-grau2/zhallurex-mitica-cajado.webp';

export const ARTE_DAS_ARMAS_DO_GRAU_II: Readonly<Record<string, Readonly<Record<CategoriaArma, string>>>> = {
  'banquete-de-gelo-arma': { espadaGrande: srcDaImagem(img_banquete_de_gelo_arma_espadaGrande), katana: srcDaImagem(img_banquete_de_gelo_arma_katana), lanca: srcDaImagem(img_banquete_de_gelo_arma_lanca), espadaEscudo: srcDaImagem(img_banquete_de_gelo_arma_espadaEscudo), grimorio: srcDaImagem(img_banquete_de_gelo_arma_grimorio), cajado: srcDaImagem(img_banquete_de_gelo_arma_cajado) },
  'bote-da-serpe-ardente': { espadaGrande: srcDaImagem(img_bote_da_serpe_ardente_espadaGrande), katana: srcDaImagem(img_bote_da_serpe_ardente_katana), lanca: srcDaImagem(img_bote_da_serpe_ardente_lanca), espadaEscudo: srcDaImagem(img_bote_da_serpe_ardente_espadaEscudo), grimorio: srcDaImagem(img_bote_da_serpe_ardente_grimorio), cajado: srcDaImagem(img_bote_da_serpe_ardente_cajado) },
  'cinco-cabecas': { espadaGrande: srcDaImagem(img_cinco_cabecas_espadaGrande), katana: srcDaImagem(img_cinco_cabecas_katana), lanca: srcDaImagem(img_cinco_cabecas_lanca), espadaEscudo: srcDaImagem(img_cinco_cabecas_espadaEscudo), grimorio: srcDaImagem(img_cinco_cabecas_grimorio), cajado: srcDaImagem(img_cinco_cabecas_cajado) },
  'coracao-da-floresta': { espadaGrande: srcDaImagem(img_coracao_da_floresta_espadaGrande), katana: srcDaImagem(img_coracao_da_floresta_katana), lanca: srcDaImagem(img_coracao_da_floresta_lanca), espadaEscudo: srcDaImagem(img_coracao_da_floresta_espadaEscudo), grimorio: srcDaImagem(img_coracao_da_floresta_grimorio), cajado: srcDaImagem(img_coracao_da_floresta_cajado) },
  'coroa-de-tempestade-arma': { espadaGrande: srcDaImagem(img_coroa_de_tempestade_arma_espadaGrande), katana: srcDaImagem(img_coroa_de_tempestade_arma_katana), lanca: srcDaImagem(img_coroa_de_tempestade_arma_lanca), espadaEscudo: srcDaImagem(img_coroa_de_tempestade_arma_espadaEscudo), grimorio: srcDaImagem(img_coroa_de_tempestade_arma_grimorio), cajado: srcDaImagem(img_coroa_de_tempestade_arma_cajado) },
  'cryshanth-divina': { espadaGrande: srcDaImagem(img_cryshanth_divina_espadaGrande), katana: srcDaImagem(img_cryshanth_divina_katana), lanca: srcDaImagem(img_cryshanth_divina_lanca), espadaEscudo: srcDaImagem(img_cryshanth_divina_espadaEscudo), grimorio: srcDaImagem(img_cryshanth_divina_grimorio), cajado: srcDaImagem(img_cryshanth_divina_cajado) },
  'cryshanth-mitica': { espadaGrande: srcDaImagem(img_cryshanth_mitica_espadaGrande), katana: srcDaImagem(img_cryshanth_mitica_katana), lanca: srcDaImagem(img_cryshanth_mitica_lanca), espadaEscudo: srcDaImagem(img_cryshanth_mitica_espadaEscudo), grimorio: srcDaImagem(img_cryshanth_mitica_grimorio), cajado: srcDaImagem(img_cryshanth_mitica_cajado) },
  'drazhkorath-divina': { espadaGrande: srcDaImagem(img_drazhkorath_divina_espadaGrande), katana: srcDaImagem(img_drazhkorath_divina_katana), lanca: srcDaImagem(img_drazhkorath_divina_lanca), espadaEscudo: srcDaImagem(img_drazhkorath_divina_espadaEscudo), grimorio: srcDaImagem(img_drazhkorath_divina_grimorio), cajado: srcDaImagem(img_drazhkorath_divina_cajado) },
  'drazhkorath-mitica': { espadaGrande: srcDaImagem(img_drazhkorath_mitica_espadaGrande), katana: srcDaImagem(img_drazhkorath_mitica_katana), lanca: srcDaImagem(img_drazhkorath_mitica_lanca), espadaEscudo: srcDaImagem(img_drazhkorath_mitica_espadaEscudo), grimorio: srcDaImagem(img_drazhkorath_mitica_grimorio), cajado: srcDaImagem(img_drazhkorath_mitica_cajado) },
  'elythrael-divina': { espadaGrande: srcDaImagem(img_elythrael_divina_espadaGrande), katana: srcDaImagem(img_elythrael_divina_katana), lanca: srcDaImagem(img_elythrael_divina_lanca), espadaEscudo: srcDaImagem(img_elythrael_divina_espadaEscudo), grimorio: srcDaImagem(img_elythrael_divina_grimorio), cajado: srcDaImagem(img_elythrael_divina_cajado) },
  'elythrael-mitica': { espadaGrande: srcDaImagem(img_elythrael_mitica_espadaGrande), katana: srcDaImagem(img_elythrael_mitica_katana), lanca: srcDaImagem(img_elythrael_mitica_lanca), espadaEscudo: srcDaImagem(img_elythrael_mitica_espadaEscudo), grimorio: srcDaImagem(img_elythrael_mitica_grimorio), cajado: srcDaImagem(img_elythrael_mitica_cajado) },
  'ishvaleth-divina': { espadaGrande: srcDaImagem(img_ishvaleth_divina_espadaGrande), katana: srcDaImagem(img_ishvaleth_divina_katana), lanca: srcDaImagem(img_ishvaleth_divina_lanca), espadaEscudo: srcDaImagem(img_ishvaleth_divina_espadaEscudo), grimorio: srcDaImagem(img_ishvaleth_divina_grimorio), cajado: srcDaImagem(img_ishvaleth_divina_cajado) },
  'ishvaleth-mitica': { espadaGrande: srcDaImagem(img_ishvaleth_mitica_espadaGrande), katana: srcDaImagem(img_ishvaleth_mitica_katana), lanca: srcDaImagem(img_ishvaleth_mitica_lanca), espadaEscudo: srcDaImagem(img_ishvaleth_mitica_espadaEscudo), grimorio: srcDaImagem(img_ishvaleth_mitica_grimorio), cajado: srcDaImagem(img_ishvaleth_mitica_cajado) },
  'kragmoor-divina': { espadaGrande: srcDaImagem(img_kragmoor_divina_espadaGrande), katana: srcDaImagem(img_kragmoor_divina_katana), lanca: srcDaImagem(img_kragmoor_divina_lanca), espadaEscudo: srcDaImagem(img_kragmoor_divina_espadaEscudo), grimorio: srcDaImagem(img_kragmoor_divina_grimorio), cajado: srcDaImagem(img_kragmoor_divina_cajado) },
  'kragmoor-mitica': { espadaGrande: srcDaImagem(img_kragmoor_mitica_espadaGrande), katana: srcDaImagem(img_kragmoor_mitica_katana), lanca: srcDaImagem(img_kragmoor_mitica_lanca), espadaEscudo: srcDaImagem(img_kragmoor_mitica_espadaEscudo), grimorio: srcDaImagem(img_kragmoor_mitica_grimorio), cajado: srcDaImagem(img_kragmoor_mitica_cajado) },
  'mandibula-roida-arma': { espadaGrande: srcDaImagem(img_mandibula_roida_arma_espadaGrande), katana: srcDaImagem(img_mandibula_roida_arma_katana), lanca: srcDaImagem(img_mandibula_roida_arma_lanca), espadaEscudo: srcDaImagem(img_mandibula_roida_arma_espadaEscudo), grimorio: srcDaImagem(img_mandibula_roida_arma_grimorio), cajado: srcDaImagem(img_mandibula_roida_arma_cajado) },
  'mil-maos': { espadaGrande: srcDaImagem(img_mil_maos_espadaGrande), katana: srcDaImagem(img_mil_maos_katana), lanca: srcDaImagem(img_mil_maos_lanca), espadaEscudo: srcDaImagem(img_mil_maos_espadaEscudo), grimorio: srcDaImagem(img_mil_maos_grimorio), cajado: srcDaImagem(img_mil_maos_cajado) },
  'morgaroth-divina': { espadaGrande: srcDaImagem(img_morgaroth_divina_espadaGrande), katana: srcDaImagem(img_morgaroth_divina_katana), lanca: srcDaImagem(img_morgaroth_divina_lanca), espadaEscudo: srcDaImagem(img_morgaroth_divina_espadaEscudo), grimorio: srcDaImagem(img_morgaroth_divina_grimorio), cajado: srcDaImagem(img_morgaroth_divina_cajado) },
  'morgaroth-mitica': { espadaGrande: srcDaImagem(img_morgaroth_mitica_espadaGrande), katana: srcDaImagem(img_morgaroth_mitica_katana), lanca: srcDaImagem(img_morgaroth_mitica_lanca), espadaEscudo: srcDaImagem(img_morgaroth_mitica_espadaEscudo), grimorio: srcDaImagem(img_morgaroth_mitica_grimorio), cajado: srcDaImagem(img_morgaroth_mitica_cajado) },
  'nucleo-do-devorador-arma': { espadaGrande: srcDaImagem(img_nucleo_do_devorador_arma_espadaGrande), katana: srcDaImagem(img_nucleo_do_devorador_arma_katana), lanca: srcDaImagem(img_nucleo_do_devorador_arma_lanca), espadaEscudo: srcDaImagem(img_nucleo_do_devorador_arma_espadaEscudo), grimorio: srcDaImagem(img_nucleo_do_devorador_arma_grimorio), cajado: srcDaImagem(img_nucleo_do_devorador_arma_cajado) },
  'nyxarael-divina': { espadaGrande: srcDaImagem(img_nyxarael_divina_espadaGrande), katana: srcDaImagem(img_nyxarael_divina_katana), lanca: srcDaImagem(img_nyxarael_divina_lanca), espadaEscudo: srcDaImagem(img_nyxarael_divina_espadaEscudo), grimorio: srcDaImagem(img_nyxarael_divina_grimorio), cajado: srcDaImagem(img_nyxarael_divina_cajado) },
  'nyxarael-mitica': { espadaGrande: srcDaImagem(img_nyxarael_mitica_espadaGrande), katana: srcDaImagem(img_nyxarael_mitica_katana), lanca: srcDaImagem(img_nyxarael_mitica_lanca), espadaEscudo: srcDaImagem(img_nyxarael_mitica_espadaEscudo), grimorio: srcDaImagem(img_nyxarael_mitica_grimorio), cajado: srcDaImagem(img_nyxarael_mitica_cajado) },
  'ozrakhael-divina': { espadaGrande: srcDaImagem(img_ozrakhael_divina_espadaGrande), katana: srcDaImagem(img_ozrakhael_divina_katana), lanca: srcDaImagem(img_ozrakhael_divina_lanca), espadaEscudo: srcDaImagem(img_ozrakhael_divina_espadaEscudo), grimorio: srcDaImagem(img_ozrakhael_divina_grimorio), cajado: srcDaImagem(img_ozrakhael_divina_cajado) },
  'ozrakhael-mitica': { espadaGrande: srcDaImagem(img_ozrakhael_mitica_espadaGrande), katana: srcDaImagem(img_ozrakhael_mitica_katana), lanca: srcDaImagem(img_ozrakhael_mitica_lanca), espadaEscudo: srcDaImagem(img_ozrakhael_mitica_espadaEscudo), grimorio: srcDaImagem(img_ozrakhael_mitica_grimorio), cajado: srcDaImagem(img_ozrakhael_mitica_cajado) },
  'presa-de-brasa-negra': { espadaGrande: srcDaImagem(img_presa_de_brasa_negra_espadaGrande), katana: srcDaImagem(img_presa_de_brasa_negra_katana), lanca: srcDaImagem(img_presa_de_brasa_negra_lanca), espadaEscudo: srcDaImagem(img_presa_de_brasa_negra_espadaEscudo), grimorio: srcDaImagem(img_presa_de_brasa_negra_grimorio), cajado: srcDaImagem(img_presa_de_brasa_negra_cajado) },
  'raiz-partida': { espadaGrande: srcDaImagem(img_raiz_partida_espadaGrande), katana: srcDaImagem(img_raiz_partida_katana), lanca: srcDaImagem(img_raiz_partida_lanca), espadaEscudo: srcDaImagem(img_raiz_partida_espadaEscudo), grimorio: srcDaImagem(img_raiz_partida_grimorio), cajado: srcDaImagem(img_raiz_partida_cajado) },
  'sentenca-de-ouro': { espadaGrande: srcDaImagem(img_sentenca_de_ouro_espadaGrande), katana: srcDaImagem(img_sentenca_de_ouro_katana), lanca: srcDaImagem(img_sentenca_de_ouro_lanca), espadaEscudo: srcDaImagem(img_sentenca_de_ouro_espadaEscudo), grimorio: srcDaImagem(img_sentenca_de_ouro_grimorio), cajado: srcDaImagem(img_sentenca_de_ouro_cajado) },
  'seraphyel-divina': { espadaGrande: srcDaImagem(img_seraphyel_divina_espadaGrande), katana: srcDaImagem(img_seraphyel_divina_katana), lanca: srcDaImagem(img_seraphyel_divina_lanca), espadaEscudo: srcDaImagem(img_seraphyel_divina_espadaEscudo), grimorio: srcDaImagem(img_seraphyel_divina_grimorio), cajado: srcDaImagem(img_seraphyel_divina_cajado) },
  'seraphyel-mitica': { espadaGrande: srcDaImagem(img_seraphyel_mitica_espadaGrande), katana: srcDaImagem(img_seraphyel_mitica_katana), lanca: srcDaImagem(img_seraphyel_mitica_lanca), espadaEscudo: srcDaImagem(img_seraphyel_mitica_espadaEscudo), grimorio: srcDaImagem(img_seraphyel_mitica_grimorio), cajado: srcDaImagem(img_seraphyel_mitica_cajado) },
  'sussurro-do-vazio-arma': { espadaGrande: srcDaImagem(img_sussurro_do_vazio_arma_espadaGrande), katana: srcDaImagem(img_sussurro_do_vazio_arma_katana), lanca: srcDaImagem(img_sussurro_do_vazio_arma_lanca), espadaEscudo: srcDaImagem(img_sussurro_do_vazio_arma_espadaEscudo), grimorio: srcDaImagem(img_sussurro_do_vazio_arma_grimorio), cajado: srcDaImagem(img_sussurro_do_vazio_arma_cajado) },
  'teia-gelida-arma': { espadaGrande: srcDaImagem(img_teia_gelida_arma_espadaGrande), katana: srcDaImagem(img_teia_gelida_arma_katana), lanca: srcDaImagem(img_teia_gelida_arma_lanca), espadaEscudo: srcDaImagem(img_teia_gelida_arma_espadaEscudo), grimorio: srcDaImagem(img_teia_gelida_arma_grimorio), cajado: srcDaImagem(img_teia_gelida_arma_cajado) },
  'tempestade-morta-arma': { espadaGrande: srcDaImagem(img_tempestade_morta_arma_espadaGrande), katana: srcDaImagem(img_tempestade_morta_arma_katana), lanca: srcDaImagem(img_tempestade_morta_arma_lanca), espadaEscudo: srcDaImagem(img_tempestade_morta_arma_espadaEscudo), grimorio: srcDaImagem(img_tempestade_morta_arma_grimorio), cajado: srcDaImagem(img_tempestade_morta_arma_cajado) },
  'thyrmakar-divina': { espadaGrande: srcDaImagem(img_thyrmakar_divina_espadaGrande), katana: srcDaImagem(img_thyrmakar_divina_katana), lanca: srcDaImagem(img_thyrmakar_divina_lanca), espadaEscudo: srcDaImagem(img_thyrmakar_divina_espadaEscudo), grimorio: srcDaImagem(img_thyrmakar_divina_grimorio), cajado: srcDaImagem(img_thyrmakar_divina_cajado) },
  'thyrmakar-mitica': { espadaGrande: srcDaImagem(img_thyrmakar_mitica_espadaGrande), katana: srcDaImagem(img_thyrmakar_mitica_katana), lanca: srcDaImagem(img_thyrmakar_mitica_lanca), espadaEscudo: srcDaImagem(img_thyrmakar_mitica_espadaEscudo), grimorio: srcDaImagem(img_thyrmakar_mitica_grimorio), cajado: srcDaImagem(img_thyrmakar_mitica_cajado) },
  'trono-esquecido': { espadaGrande: srcDaImagem(img_trono_esquecido_espadaGrande), katana: srcDaImagem(img_trono_esquecido_katana), lanca: srcDaImagem(img_trono_esquecido_lanca), espadaEscudo: srcDaImagem(img_trono_esquecido_espadaEscudo), grimorio: srcDaImagem(img_trono_esquecido_grimorio), cajado: srcDaImagem(img_trono_esquecido_cajado) },
  'veu-das-mil-almas-arma': { espadaGrande: srcDaImagem(img_veu_das_mil_almas_arma_espadaGrande), katana: srcDaImagem(img_veu_das_mil_almas_arma_katana), lanca: srcDaImagem(img_veu_das_mil_almas_arma_lanca), espadaEscudo: srcDaImagem(img_veu_das_mil_almas_arma_espadaEscudo), grimorio: srcDaImagem(img_veu_das_mil_almas_arma_grimorio), cajado: srcDaImagem(img_veu_das_mil_almas_arma_cajado) },
  'vhorgrim-divina': { espadaGrande: srcDaImagem(img_vhorgrim_divina_espadaGrande), katana: srcDaImagem(img_vhorgrim_divina_katana), lanca: srcDaImagem(img_vhorgrim_divina_lanca), espadaEscudo: srcDaImagem(img_vhorgrim_divina_espadaEscudo), grimorio: srcDaImagem(img_vhorgrim_divina_grimorio), cajado: srcDaImagem(img_vhorgrim_divina_cajado) },
  'vhorgrim-mitica': { espadaGrande: srcDaImagem(img_vhorgrim_mitica_espadaGrande), katana: srcDaImagem(img_vhorgrim_mitica_katana), lanca: srcDaImagem(img_vhorgrim_mitica_lanca), espadaEscudo: srcDaImagem(img_vhorgrim_mitica_espadaEscudo), grimorio: srcDaImagem(img_vhorgrim_mitica_grimorio), cajado: srcDaImagem(img_vhorgrim_mitica_cajado) },
  'zhallurex-divina': { espadaGrande: srcDaImagem(img_zhallurex_divina_espadaGrande), katana: srcDaImagem(img_zhallurex_divina_katana), lanca: srcDaImagem(img_zhallurex_divina_lanca), espadaEscudo: srcDaImagem(img_zhallurex_divina_espadaEscudo), grimorio: srcDaImagem(img_zhallurex_divina_grimorio), cajado: srcDaImagem(img_zhallurex_divina_cajado) },
  'zhallurex-mitica': { espadaGrande: srcDaImagem(img_zhallurex_mitica_espadaGrande), katana: srcDaImagem(img_zhallurex_mitica_katana), lanca: srcDaImagem(img_zhallurex_mitica_lanca), espadaEscudo: srcDaImagem(img_zhallurex_mitica_espadaEscudo), grimorio: srcDaImagem(img_zhallurex_mitica_grimorio), cajado: srcDaImagem(img_zhallurex_mitica_cajado) },
};
