import type {NextConfig} from 'next';
import {PHASE_DEVELOPMENT_SERVER} from 'next/constants';
import firebaseConfig from './firebase-applet-config.json';
import {origensDeImagemDoArmazenamento} from './src/lib/origensDeImagem';

/**
 * Headers de segurança (0.5-D6).
 * CSP liberando só o que o app usa: Firebase Auth (popup do Google), Firestore e as
 * imagens hospedadas fora. 'unsafe-inline' em script é exigido pelo Next sem nonce.
 * frame-ancestors só é aplicado se CSP_FRAME_ANCESTORS for definido, para não quebrar
 * a pré-visualização do AI Studio (que exibe o app dentro de um iframe).
 */
function securityHeaders(dev: boolean) {
  const frameAncestors = process.env.CSP_FRAME_ANCESTORS?.trim();
  // Emulador do Firebase (ciclo de testes, Fase 0): só no servidor de desenvolvimento e com a variável ligada.
  const emulador = dev && process.env.NEXT_PUBLIC_USAR_EMULADOR === '1' ? ' http://127.0.0.1:9099 http://127.0.0.1:8080' : '';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://apis.google.com https://www.gstatic.com https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline'",
    // www.google.com: o canal de rede do Firestore testa a conexão com images/cleardot.gif (BUG-CSP-01; só imagem)
    `img-src 'self' data: blob: https://www.google.com https://i.ibb.co https://i.supaimg.com https://picsum.photos https://lh3.googleusercontent.com ${origensDeImagemDoArmazenamento(process.env.R2_PUBLIC_URL).join(' ')}`,
    "font-src 'self' data:",
    `connect-src 'self' https://*.googleapis.com https://apis.google.com wss://*.firebaseio.com https://*.firebaseio.com https://challenges.cloudflare.com${dev ? ' ws: wss:' : ''}${emulador}`,
    // challenges.cloudflare.com: o anti-bot da criação de personagem (Turnstile, 6.5-5)
    `frame-src 'self' https://${firebaseConfig.authDomain} https://accounts.google.com https://apis.google.com https://challenges.cloudflare.com`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(frameAncestors ? [`frame-ancestors ${frameAncestors}`] : []),
  ].join('; ');

  return [
    {key: 'Content-Security-Policy', value: csp},
    {key: 'X-Content-Type-Options', value: 'nosniff'},
    {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
    {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()'},
    // Popup do login com Google precisa manter a referência à janela que abriu
    {key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups'},
    ...(dev
      ? []
      : [{key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains'}]),
  ];
}

const nextConfig = (phase: string): NextConfig => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  reactStrictMode: true,
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
      {
        protocol: 'https',
        hostname: 'i.supaimg.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  poweredByHeader: false,
  async headers() {
    return [
      {source: '/:path*', headers: securityHeaders(phase === PHASE_DEVELOPMENT_SERVER)},
      // os vídeos têm versão no nome (praca-v1): podem ficar um ano no cache do navegador, sem baixar de novo a cada visita
      {source: '/videos/:path*', headers: [{key: 'Cache-Control', value: 'public, max-age=31536000, immutable'}]},
    ];
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  // Só afeta o servidor de desenvolvimento (HMR/recursos de dev). *.run.app é o host
  // do preview do AI Studio; em produção (next start) esta lista não é usada.
  allowedDevOrigins: ['*.run.app', 'localhost:8080', 'localhost:3000'],
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
});

export default nextConfig;

