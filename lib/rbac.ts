// Mapeamento de rotas → ação de permissão. Fonte única usada por proxy e Sidebar.

// Páginas. Valor null = qualquer usuário autenticado pode acessar.
export const ROTA_PERMISSAO: Record<string, string | null> = {
  '/':              'dashboard',
  '/rotas':         'rotas',
  '/rotas/acoes':   'aprovar',
  '/aprovacoes':    'aprovar',
  '/historico':     'historico',
  '/frota':         'frota',
  '/configuracoes': 'configuracoes',
  '/usuarios':      'usuarios',
  '/perfil':        null,
}

// API routes — REFERÊNCIA, não enforcement. Quem tranca de fato é a própria
// rota, que chama `exigirPermissao('<ação>')` no handler (ver lib/auth-server.ts);
// o proxy deixa /api/* passar e espera o 401/403 do handler. Esta tabela existe
// para dar o mapa completo de uma olhada — mantenha-a em dia ao criar uma rota.
export const API_PERMISSAO: Record<string, string> = {
  '/api/config':                'webhooks',
  '/api/siat':                  'importar',
  '/api/siat/motoristas':       'importar',
  '/api/sync-frota':            'importar',  // POST; o GET do cron usa CRON_SECRET
  '/api/seed-disponibilidade':  'importar',
  '/api/usuarios':              'usuarios',
  '/api/convites':              'usuarios',
  '/api/empresa':               'empresa',
  '/api/logs':                  'logs',
  '/api/logs/acesso':           'logs',
  // Sem ação específica: exigem apenas sessão válida.
  // /api/perfil · /api/avatar · /api/geocode
  // Públicas por natureza (fluxo de convite): /api/ativar-conta · /api/convites/aceitar
}

// Retorna a ação exigida para uma rota de página.
// undefined = rota não mapeada (sem restrição de perfil além de estar logado).
export function permissaoDaRota(pathname: string): string | null | undefined {
  if (pathname in ROTA_PERMISSAO) return ROTA_PERMISSAO[pathname]
  if (pathname.startsWith('/rotas/acoes'))    return 'aprovar'
  if (pathname.startsWith('/rotas'))          return 'rotas'
  if (pathname.startsWith('/frota'))          return 'frota'
  if (pathname.startsWith('/historico'))      return 'historico'
  if (pathname.startsWith('/configuracoes'))  return 'configuracoes'
  if (pathname.startsWith('/usuarios'))       return 'usuarios'
  if (pathname.startsWith('/perfil'))         return null
  return undefined
}
