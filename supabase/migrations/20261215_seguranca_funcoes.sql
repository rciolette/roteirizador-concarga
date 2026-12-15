-- Correções dos avisos de segurança do Supabase (revisão de 14/12/2026).
--
-- (a) unaccent_immutable: search_path fixo. Só usa translate() (pg_catalog),
--     então search_path vazio não muda o resultado nem o índice idx_grade_cidade_norm.
alter function public.unaccent_immutable(text) set search_path = '';

-- (b) pode_ver_solicitacoes(): é SECURITY DEFINER e estava executável por anon
--     (grant implícito a PUBLIC). O app não chama via RPC; ela só é usada na
--     política RLS "solicitacoes_somente_raphael_e_marcelo" (role authenticated)
--     de solicitacoes_edicao, por isso authenticated mantém EXECUTE.
revoke execute on function public.pode_ver_solicitacoes() from public, anon;
grant  execute on function public.pode_ver_solicitacoes() to authenticated;

-- (c) meu_perfil(): anon já não executa. Usada nas políticas RLS (authenticated)
--     de perfis_usuario, convites e logs_atividade — authenticated precisa manter.
--     O revoke abaixo é idempotente e só garante o estado.
revoke execute on function public.meu_perfil() from public, anon;
grant  execute on function public.meu_perfil() to authenticated;
