# Operação diária — Roteirizador Concarga

Como o painel é usado num dia normal, o que roda sozinho e o que fazer quando
algo sai do lugar. Escrito para quem opera (Marcelo) e para quem dá suporte
(Raphael).

---

## O dia, do começo ao fim

| Quando | O quê | Quem |
|---|---|---|
| 06:10 (automático) | Vercel Cron sincroniza frota e motoristas do SIAT | sistema |
| Início do expediente | **Frota** → conferir quais veículos realmente saem hoje | operador |
| Ao abrir as notas | **Rotas do dia** → *Importar NFs* | operador |
| Montagem | Filtrar nos segmentadores → marcar as notas → escolher a placa → *Salvar rota* | operador |
| Conferência | *Acerto de canhoto (xlsx)* para separar as notas | operador |
| Fechamento | *Aprovar* cada carga (ou *Aprovar todas*) | operador |
| Saída | Copiar o link do Maps e mandar ao motorista | operador |
| Depois da saída | Marcar a carga como *Enviada* | operador |

A saída dos veículos é às 03h; a janela de montagem vai até 23h (Configurações →
Operação).

---

## Montar uma carga

1. **Filtre** pelos segmentadores — Rota de Entrega é o corte mais usado.
   O padrão já esconde Solução SAC resolvida e mostra Vazio + REENTREGA.
2. **Confira a seleção.** Tudo que está filtrado entra; desmarque o que ficar de
   fora. Nota desmarcada não é puxada pela reserva da rota de entrega.
3. **Escolha a placa.** O bloco Placa abre com *SUGERIDO PARA \<rota\>*, vindo do
   cadastro em Frota → Rotas de entrega, e depois a sugestão por peso.
4. **Salve.** Sem placa escolhida, o botão fica âmbar e a carga nasce com
   "placa a definir" — dá para salvar, mas não dá para aprovar até definir.

O cabeçalho azul mostra peso, rota, **entregas** (destinatários distintos) e NFs.
Ocupação acima do limite do tipo de veículo aparece em vermelho.

## Corrigir uma carga

| Situação | O que fazer |
|---|---|
| Carga errada, ainda não aprovada | *Excluir* — as notas voltam para Pendentes na hora |
| Carga já aprovada ou enviada | *Reabrir* → volta para aguardando → edite → aprove de novo |
| Trocar o veículo | *Substituir veículo* no card da rota; o anterior fica livre |
| Mover notas entre cargas | Pelo card da rota, em Gerenciar |
| Recomeçar o dia inteiro | *Resetar o dia* — apaga só rascunho e aguardando; aprovadas e enviadas ficam |

Excluir rascunho apaga de vez: a carga não fica salva em lugar nenhum, mas a
exclusão fica registrada no Histórico.

---

## O que roda sozinho

- **Sync da frota** — Vercel Cron, 06:10, `GET /api/sync-frota`, autenticado por
  `CRON_SECRET`. Traz veículos e motoristas do SIAT.
- **Cache de geocodificação** — endereços já consultados não voltam ao Google.

Não existe disparo automático de mensagem para o motorista. "Enviada" é marcação
manual do operador.

---

## Quando algo dá errado

**A importação do SIAT falha.** A mensagem diz se é servidor fora do ar ou IP não
liberado no firewall. O app tenta duas vezes antes de desistir. Se persistir, é
do lado do SIAT — o painel não tem como contornar.

**As notas não aparecem.** Veja a aba *Em uso*: elas podem estar reservadas por
uma carga ativa. Excluir ou resetar o dia devolve.

**A frota aparece enorme (mais de mil veículos).** O SIAT marca como disponível
quase tudo. A frota real são ~104 ativos. A tela Frota conta só os ativos; o
operador declara quem sai hoje.

**Alguém perdeu o acesso.** Configurações → Acessos, para convidar ou reativar.
Perfis: `owner` (tudo), `administrador` (tudo menos webhooks e logs),
`operador` (sem configurações e sem usuários), `visualizador` (só leitura).

**Pedido de mudança.** Botão *Solicitar edições*, no canto inferior direito —
visível só para Raphael e Marcelo. Fica registrado com tela, urgência e status.

---

## Integrações e onde elas vivem

| Integração | Para quê | Onde se configura |
|---|---|---|
| Supabase | Banco, login e permissões | `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY` |
| SIAT (SQL Server) | Notas fiscais, frota e motoristas | `SIAT_HOST`, `SIAT_PORT`, `SIAT_DATABASE`, `SIAT_USER`, `SIAT_PASSWORD` |
| Google Maps | Geocodificação dos endereços | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` |
| Vercel Cron | Sync diário da frota | `CRON_SECRET` + `vercel.json` |

O link multi-parada é montado no próprio app (`lib/maps.ts`), sem serviço
externo. Não há n8n, nem motor de IA: ambos foram aposentados em 02/11/2026.

---

## Limites que valem conhecer

- O link do Google Maps aceita **25 paradas**. Acima disso o app corta e avisa
  quantas ficaram de fora.
- Listagens grandes (motoristas, veículos) são paginadas de mil em mil pelo
  PostgREST — o app já faz isso sozinho.
- A data de "hoje" é a de **Brasília**, não a do computador de quem abre.
