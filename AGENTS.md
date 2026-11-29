# Instruções do projeto: Plataforma de Sites de Casamento

Este arquivo é a fonte de verdade para o agente. Siga exatamente o que está escrito. Não contradiga nenhuma diretriz. Em caso de dúvida, lacuna ou conflito, pergunte ao dono do projeto antes de implementar. Nunca invente requisito.

## 1. Visão

Plataforma em que casais criam um site de casamento personalizável, com lista de presentes, confirmação de presença, notificações, controle de entrada por QR code e um jogo diário opcional. O casal paga uma única vez pelo acesso à plataforma; o valor e as condições ficam centralizados em configuração. Todos os presentes são pagos diretamente aos noivos por Pix. A plataforma não recebe nem processa valores de presentes.

Nome do produto: usar o nome já definido no Codex. Manter o nome em uma única constante de configuração, nunca espalhado pelo código.

## 2. Regras de trabalho (obrigatórias)

- O repositório serve apenas para versionar. O deploy é feito pela integração Git do Cloudflare. Não criar pipelines de deploy próprios.
- O dono do projeto autoriza commits diretos em `main` neste repositório. Antes de qualquer commit ou merge, atualizar as referências remotas e conferir o estado de `main`, `hen` e `lar`, as alterações locais e se já existe um merge em andamento.
- Antes de integrar branches, revisar os commits e arquivos que cada uma altera e verificar conflitos. Não presumir que uma branch está atualizada nem descartar alterações com resolução automática ampla (`ours` ou `theirs`).
- Se houver alterações pendentes de outra pessoa, merge em andamento, conflito ou arquivo/instrução que contradiga outra fonte do projeto, parar a ação afetada e perguntar ao dono do projeto como proceder antes de editar, sobrescrever, resolver ou enviar. Continuar apenas trabalho independente que não dependa dessa decisão.
- Depois de resolver uma integração, revisar o diff completo e executar build, lint e os testes existentes antes de atualizar `main` ou enviar a branch. Nunca usar force push para contornar divergências.
- `main` é a referência principal e `hen` e `lar` são branches de trabalho compartilhadas. Depois que uma branch receber um novo commit, avisar o dono nesta conversa e indicar às pessoas responsáveis pelas outras branches qual commit precisam buscar e integrar.
- Manter `main`, `hen` e `lar` apontando para o mesmo commit depois de cada integração concluída. Atualizar as demais por fast-forward quando possível; preservar e integrar todos os commits exclusivos antes de sincronizar. Não considerar uma entrega compartilhada enquanto alguma branch estiver atrasada.
- Se uma branch tiver commits ou alterações locais ainda não integrados, avisar o dono e a pessoa responsável por ela antes de sincronizar. Nunca apagar, sobrescrever ou reescrever esse trabalho para igualar as branches; resolver divergências sem perda e pedir orientação ao dono se houver conflito.
- O banco D1 é criado pelo dono do projeto no painel da Cloudflare. Deixar o binding no arquivo de configuração do Wrangler com identificador a preencher e nunca inventar IDs.
- Código limpo, sem nenhum tipo de comentário, em nenhum arquivo.
- Criar o mínimo de arquivos .md. Os únicos permitidos são este AGENTS.md e, se estritamente necessário, um README curto. Não criar documentação extra.
- Todas as páginas públicas têm rodapé com o crédito "henriquesouzas.com", com link para o site.
- Segredos (Stripe, chaves VAPID, assinatura de tokens) ficam apenas em secrets do Worker. Nunca no repositório.
- Mockups só podem mostrar o que é implementável com a stack deste documento. Nada impossível.
- Antes de definir a versão final do visual, gerar mockups das opções para o dono do projeto escolher. As referências de sites do dono do projeto têm prioridade sobre as da seção 17.
- Implementar na ordem das fases da seção 16. Não adiantar fases sem pedido.
- Antes de concluir qualquer entrega, rodar build e lint e corrigir os erros.

## 3. Diretrizes do produto (não negociáveis)

1. Frontend inteiro em React.js, com foco em beleza, personalização e animações.
2. Responsivo para qualquer dispositivo, com abordagem mobile first.
3. Infraestrutura Cloudflare, com banco D1.
4. Os noivos usam o painel pela web.
5. Os convidados acessam por três caminhos, todos obrigatórios: QR code, link curto e link de acesso fornecido pelos noivos no site.
6. PWA primeiro. Deixar os projetos Android e iOS prontos apenas para compilar. O dono do projeto compra as contas e publica nas lojas.
7. Lista de presentes.
8. Lista de presença (RSVP).
9. Notificação push 30 dias antes do casamento, com mensagem personalizada pelos noivos, oferecendo adicionar o evento ao calendário. O sistema pergunta qual calendário o convidado usa: Google, Outlook ou Apple.
10. Site dos noivos totalmente personalizável dentro de limites definidos. Personalização curada, nunca infinita.
11. Presentes por Pix direto aos noivos. O convidado monta o carrinho, confere o total e transfere pelo próprio banco; a plataforma não redireciona para lojas nem recebe, processa, guarda ou repassa dinheiro.
12. Modo de controle de entrada: parte do app dedicada a ler QR code no dia do evento, substituindo a lista física.
13. Jogo diário, uma partida por dia por convidado, com ranking entre convidados. Opcional: os noivos ligam ou desligam.
14. Idioma do piloto: somente português brasileiro (pt-BR). Suporte multilíngue é uma evolução futura que depende de autorização do dono.
15. Cada casal tem seu subdomínio.
16. Cobrar uma única vez pelo acesso do casal à plataforma, conforme preço centralizado em configuração. Não cobrar taxa por presente, nem processar valores de presentes.
17. A lista contém sugestões de presentes pagas via Pix direto aos noivos. O convidado escolhe os itens e transfere o total pelo próprio banco. A cobrança pelo acesso à plataforma é uma transação separada.
18. O preço único e as condições de reembolso do acesso podem ser comunicados claramente; não sugerir que a plataforma processa presentes ou cobra convidados.
19. O painel apresenta o planejamento de despesas com fornecedores, registro de valores e vencimentos e lembretes mensais por e-mail ou push como parte da experiência da plataforma.
20. Convites físicos e digitais usam a identidade do site. O casal pode preparar arquivos de impressão em formatos definidos e qualidade adequada, e adicionar o convite à carteira digital quando o recurso estiver implementado.

## 4. Arquitetura (Cloudflare)

- Frontend: React + Vite, servido por Worker com assets estáticos, necessário para atender subdomínios curingas. Validar na implementação.
- API: Cloudflare Workers com Hono, no mesmo repositório.
- Banco: D1 (SQL), com migrations versionadas.
- Imagens e galeria: R2, com redimensionamento no envio.
- Link curto: slug único por casamento, resolvido pelo Worker, com tabela no D1 e cache em KV.
- QR code: gerado no cliente a partir do link curto.
- Anti-bot nos formulários públicos: Turnstile.
- Agendamentos: Cron Triggers.
- Isolamento: todo registro carrega o identificador do casamento e toda consulta filtra por ele.

## 5. Subdomínios

- Formato casal.dominio.com, com DNS curinga e rota curinga apontando para o Worker.
- O Worker identifica o casamento pelo cabeçalho Host, consulta o D1 e guarda em cache no KV.
- Validação do subdomínio: 3 a 30 caracteres, letras minúsculas, números e hífen, único, com lista de nomes reservados (www, app, api, admin, painel, status, mail) e filtro de palavrões.
- O link curto redireciona para o subdomínio.
- O painel dos noivos fica em endereço próprio da plataforma, separado dos subdomínios dos casais.
- Domínio próprio do casal é evolução futura via Cloudflare for SaaS. Não implementar agora.
- O domínio base ainda não foi definido. Perguntar antes de fixar.

## 6. Idiomas

- No piloto, toda a interface e o conteúdo editável usam somente pt-BR. Não exibir seletor de idioma nem pedir traduções ao casal.
- Não detectar ou persistir idioma do visitante no piloto. Datas, horários e moeda são formatados com `Intl` usando pt-BR; valores de presente sempre em BRL.
- A estrutura multilíngue (react-i18next, en e es, campos traduzidos e fallback para pt-BR) só entra após nova autorização expressa do dono.
- A notificação dos 30 dias, quando implementada, usa pt-BR no piloto.

## 7. Site dos convidados e personalização

Objetivo: cada casal monta o site do seu jeito, com o nível de controle dos melhores construtores de sites de casamento, mas com pré-visualização real, verificação antes de publicar e proteções que impedem um site feio, ilegível ou quebrado. A personalização é profunda, porém sempre dentro de um sistema de design com limites (diretriz 10). Nunca oferecer CSS, HTML ou JavaScript livre, nem editor de posicionamento por pixel.

### 7.1 Princípios

- O casal começa escolhendo a foto que quer usar no convite; pode continuar sem foto e voltar depois. A prévia sem imagem usa um espaço neutro, nunca fotos de modelo. Exemplos de texto e tema devem ser identificados como demonstração.
- Tudo o que o casal altera aparece na pré-visualização ao vivo, em celular, tablet e desktop, antes de publicar.
- Todo controle é feito de tokens de design (cores, fontes, espaçamentos, raios, animações). Trocar um token nunca quebra o layout, o contraste nem a responsividade.
- Trocar de tema preserva todo o conteúdo, as fotos e as configurações de seções.
- Rascunho e versão publicada são separados. O site dos convidados só muda quando o casal publica.
- O site é mobile first: cada opção precisa funcionar bem em tela de celular antes de qualquer outra.

### 7.2 Assistente inicial

- O primeiro fluxo público começa pela foto e sua composição; o arquivo é enviado depois da criação do acesso, no painel. Em seguida vêm nomes, data, estilo, paleta e escala de texto. Local e horários são cadastrados em Eventos. O idioma do piloto é pt-BR.
- O casal pode pular etapas e voltar depois. A prévia sem foto usa um espaço neutro, sem fotografia de modelo.
- Ao enviar a foto de capa, o app sugere paletas extraídas da imagem (cálculo no navegador, sem serviço externo) e o ponto focal para recorte.

### 7.3 Temas

- 8 temas prontos no lançamento. Cada tema é um conjunto de tokens: paleta, par de fontes, raio de borda, estilo de botão, estilo de divisores, layout padrão da capa e preset de animação.
- Cada tema traz 6 paletas curadas, todas com contraste validado.
- Os temas devem ser visualmente distintos entre si (claro, escuro, serifado clássico, moderno sem serifa, floral, minimalista, rústico, praia ou tropical).
- Pré-visualização de tema com o conteúdo real do casal antes de aplicar.

### 7.4 Cores

- Escolha entre as paletas do tema, mais cor de destaque personalizada por seletor.
- Ao escolher cor própria, o sistema ajusta automaticamente tons de texto e fundo para manter contraste mínimo de 4,5:1 (WCAG AA) e avisa quando precisou corrigir.
- Papéis de cor fixos: fundo, superfície, texto, texto secundário, destaque, texto sobre destaque, linhas. O casal altera os papéis, nunca elementos soltos.
- Modo claro, escuro ou automático pela preferência do dispositivo, quando o tema suportar.
- A cor do site também define a cor do QR code estilizado, do ícone do PWA e da prévia de compartilhamento.

### 7.5 Tipografia

- 8 pares de fontes pré-definidos (título e corpo), todos com suporte à acentuação do português brasileiro.
- Escala de tamanho do texto: pequena, média ou grande.
- Opções de estilo do título: peso, caixa alta nos rótulos e espaçamento entre letras, dentro de faixas seguras.
- Fontes servidas pelo próprio projeto, com subconjunto de caracteres e carregamento otimizado. Não permitir upload de fontes nem fontes arbitrárias.

### 7.6 Capa

- No piloto, oferecer somente as três composições já implementadas: foto em destaque, foto ao lado e foto em moldura. Tipografia sem foto, vídeo de abertura e colagem ficam fora do seletor até terem prévia, persistência e saída publicada validadas e uma nova aprovação visual.
- Controles: alinhamento do texto, intensidade da camada escura sobre a foto, ponto focal da imagem separado para celular e desktop, frase de apresentação, formato da data.
- Contagem regressiva com formato dias, completo ou oculta.
- Botões de ação da capa à escolha do casal entre: confirmar presença, presentear, ver local, jogar o quiz (se ativo).
- Vídeo da capa: curto, silencioso, comprimido e com foto de reserva para conexões lentas.

### 7.7 Seções

Biblioteca de seções. Cada uma pode ser ligada, desligada e reordenada (arrastar com toque, mouse e teclado), tem título editável em pt-BR e de 2 a 3 variações de layout:
- Capa com contagem regressiva.
- Nossa história, com texto e fotos.
- Linha do tempo do casal.
- Eventos: cerimônia, recepção e eventos extras, com mapa e como chegar.
- Cronograma do dia.
- Dress code, com paleta sugerida.
- Padrinhos e madrinhas, com foto e frase.
- Lista de presentes.
- Confirmação de presença.
- Galeria, com álbuns e legendas.
- Mural de recados.
- Hospedagem, transporte e dicas.
- Perguntas frequentes.
- Playlist: pedido de músicas e link externo da lista, sem integração obrigatória.
- Vídeo, por link externo ou arquivo curto.
- Contato dos noivos ou do cerimonial.
- Quiz dos Noivos (somente se ativo).
- Seções livres: até 6 blocos de texto, imagem ou links, para o que não estiver na biblioteca.

Opções por seção, sempre em listas fechadas: fundo (cor da paleta, imagem ou padrão sutil), espaçamento (compacto, padrão ou amplo), alinhamento (esquerda ou centro) e largura de leitura.

### 7.8 Eventos e visibilidade por grupo

- Até 6 eventos por casamento (cerimônia, recepção, ensaio, churrasco, brunch e outros), cada um com data, horário, local, mapa, dress code e observações.
- Cada grupo de convidados vê apenas os eventos para os quais foi convidado (por exemplo: padrinhos no ensaio, todos na cerimônia, parte da lista na festa).
- A confirmação de presença é feita por evento e por grupo, com acompanhantes, restrições alimentares e escolha de cardápio quando o casal ativar.
- Mensagem de boas-vindas personalizada com o nome do convidado ou da família.
- Seções inteiras também podem ser limitadas a um grupo de convidados.

### 7.9 Navegação e rodapé

- O menu é gerado automaticamente a partir das seções ativas, com rótulos editáveis em pt-BR.
- Estilos de menu: fixo no topo, recolhido em menu lateral no celular ou barra inferior no PWA.
- Botão flutuante opcional de confirmar presença.
- O rodapé sempre mostra o crédito "henriquesouzas.com" com link. O casal não pode removê-lo.

### 7.10 Animações

- Presets: suave, elegante, festivo e nenhum. Cada tema define o preset padrão.
- Efeitos disponíveis: entrada das seções ao rolar (fade e deslize), movimento leve na capa, contagem regressiva animada, confete ao confirmar presença e tela de entrada opcional com envelope animado que abre para o site.
- Intensidade: completa, reduzida ou desligada, escolhida pelo casal e também respeitando prefers-reduced-motion e o modo de economia de dados.
- Animar somente transform e opacity, para manter fluidez em celulares simples. Desativar efeitos pesados automaticamente em dispositivos de baixo desempenho.

### 7.11 Imagens e mídia

- Upload para o R2 com compressão, conversão para formatos modernos (WebP ou AVIF), tamanhos responsivos e limite de tamanho por arquivo.
- Recorte guiado por ponto focal, nunca por posicionamento livre.
- Texto alternativo por imagem em pt-BR, com lembrete quando faltar.
- Galeria com ordem por arrastar, álbuns (pré-casamento, viagens, família), legendas e visualização ampliada.
- Limites de quantidade por casamento definidos em configuração, não fixos no código.

### 7.12 Idiomas e conteúdo

- Durante o piloto, o idioma é pt-BR e cada conteúdo editável tem um único campo.
- Não exibir seletor de idioma, completude de tradução nem campos paralelos de conteúdo.
- Datas e horários usam pt-BR; valores de presentes permanecem em BRL.
- Uma futura expansão multilíngue precisa de autorização do dono e revisão desta seção antes de começar.

### 7.13 Compartilhamento e identidade

- Prévia ao compartilhar o link (imagem, título e descrição em pt-BR), pensada para o WhatsApp e redes sociais.
- Monograma gerado a partir das iniciais do casal, usando a fonte e as cores do tema. O monograma gera o favicon, o ícone do PWA e a tela de abertura do app instalado.
- Link curto e subdomínio exibidos no painel, com QR code estilizado nas cores do tema e arte pronta para imprimir (PNG e PDF) em formatos de cartão e de convite.
- Mensagem da notificação dos 30 dias em pt-BR, com variáveis como nome do convidado, dias restantes e data, pré-visualização e envio de teste para o próprio casal.
- Título e descrição do evento no calendário (.ics) em pt-BR.

### 7.14 Privacidade e acesso

- Três níveis, à escolha do casal: site aberto a quem tem o link, site protegido por senha simples, ou acesso apenas por link individual do convidado.
- Buscadores bloqueados por padrão (noindex). O casal pode liberar.
- Dados de convidados e respostas nunca aparecem em seções públicas.
- O mural de recados pode ser moderado antes de aparecer.

### 7.15 Editor, rascunho e publicação

- Autosave contínuo no rascunho, com desfazer e refazer.
- Pré-visualização ao vivo com alternância entre celular, tablet e desktop. O conteúdo usa pt-BR.
- Link privado de pré-visualização para o casal mostrar o rascunho a quem quiser antes de publicar.
- Verificador antes de publicar, com lista de pendências: contraste, texto obrigatório ausente, imagem sem texto alternativo, imagem muito pesada, seção ativa vazia, local sem endereço e chave Pix ausente quando o Modo B estiver ativo. Pendências de acessibilidade bloqueiam a publicação; as demais apenas avisam.
- Publicação imediata ou agendada.
- Histórico das últimas 20 versões publicadas, com restauração em um toque.
- Colaboradores com papéis: administrador (os noivos), editor (cerimonialista, familiar), leitor e equipe de entrada (acesso somente ao leitor de QR).
- Edição simultânea por duas pessoas é resolvida com aviso de alteração mais nova, sem sobrescrever em silêncio.

### 7.16 Depois do casamento

- Modo agradecimento: a capa muda para mensagem de agradecimento e galeria do evento, e o casal escolhe manter ou fechar RSVP e presentes.
- Encerramento do quiz com revelação do campeão.
- Exclusão ou anonimização dos dados conforme a política de LGPD, com aviso prévio ao casal.

### 7.17 Garantias de qualidade

- Contraste mínimo WCAG AA em qualquer combinação oferecida.
- Alvos de toque de pelo menos 44 px, foco visível, rótulos em todos os campos e navegação completa por teclado.
- Responsivo em todas as larguras, sem rolagem horizontal.
- Meta de desempenho: carregamento da capa rápido em 4G, com imagens responsivas, fontes em subconjunto e carregamento sob demanda das seções abaixo da dobra.
- Todo recurso de personalização do piloto é testado em pt-BR e nos 8 temas.

### 7.18 Modelo de dados

- A configuração do site é um documento JSON com versão e esquema validado, guardado no D1: tema, tokens escolhidos, seções (ordem, ativa, variação, conteúdo em pt-BR), eventos, grupos e acesso.
- Rascunho e publicado são registros separados. Publicar gera um instantâneo imutável servido a partir do cache (KV), o que dá velocidade e permite restaurar versões.
- O esquema é validado no servidor e no cliente. Valor fora das listas permitidas é rejeitado.
- Migração de esquema versionada para que sites antigos continuem abrindo.

### 7.19 Limites (o que não fazer)

- Sem CSS, HTML ou JavaScript livre. Sem upload de fontes. Sem editor de posicionamento por pixel. Sem número ilimitado de seções livres ou de eventos.
- Sem modificar nem remover o crédito do rodapé.
- Novos temas, fontes e layouts entram apenas por atualização do projeto, nunca pelo casal.

### 7.20 Entrega por fase

- Fase 1: assistente inicial, temas, cores, fontes, capa, biblioteca de seções (ligar, desligar, reordenar, variações), eventos, idioma pt-BR, imagens com ponto focal, pré-visualização ao vivo, rascunho e publicação, verificador básico, presets simples de animação.
- Fase 2: personalização dos presentes, carrinho e chave Pix direta dos noivos.
- Fase 3: mensagem dos 30 dias com variáveis, título do calendário, monograma e ícone do PWA, prévia de compartilhamento, QR estilizado e arte para impressão, envelope animado e confete.
- Fase 5: personalização do quiz (perguntas, prêmio e encerramento).
- Antes da fase 6: visibilidade por grupo refinada, histórico de versões, colaboradores e modo agradecimento, se não tiverem entrado antes por necessidade.
- Se algum item acima for necessário antes da fase indicada, perguntar ao dono do projeto.

### 7.21 Como superamos os sites atuais

- Referências de funcionalidade: Joy (vários eventos, RSVP detalhado), Zola e The Knot (site e lista integrados), iCasei (mural, enquetes, contagem regressiva), Casar.com (lista em dinheiro com Pix), Squarespace e Riley & Grey (tipografia, galeria e acabamento visual), Greenvelope (envelope animado).
- Diferenciais a entregar: pré-visualização real em três dispositivos, verificador de qualidade antes de publicar, paleta sugerida pela foto de capa, conteúdo e eventos por grupo de convidados, modo agradecimento, histórico de versões, QR e monograma estilizados com a identidade do casal e o mesmo sistema de design em site, PWA e notificação.

## 8. Painel dos noivos

- Convidados: cadastro manual, importação por planilha CSV, grupos e famílias, acompanhantes, restrições alimentares.
- Presença: status por convidado, relatório e exportação.
- Presentes: catálogo de itens, carrinho e transferência Pix direta aos noivos. Não redirecionar para lojas nem registrar recebimentos ou taxas.
- Convites: link curto, QR code, subdomínio, link de acesso individual ou por grupo.
- Mensagem da notificação dos 30 dias em pt-BR.
- Controle de entrada: lista de quem já entrou, em tempo real.
- Jogo: ligar ou desligar, perguntas personalizadas, ranking.
- Personalização do site com pré-visualização ao vivo.
- Planejamento: despesas, fornecedores, vencimentos e lembretes mensais por e-mail ou push.
- Convites: identidade visual compartilhada com o site, arquivos de impressão em formatos definidos e convites digitais para carteiras compatíveis.

### 8.1 Perfis e áreas de acesso

- Superadmin: administração global de contas, casamentos, status e auditoria. A área exige login com senha e segundo fator TOTP. A autorização é validada no servidor em toda operação; esconder uma rota no frontend não é controle de acesso.
- Noivos: administradores do próprio casamento, com acesso aos convidados, RSVP, presentes, convites e personalização daquele casamento.
- Convidados: acesso somente ao convite individual, eventos autorizados, RSVP, presentes e recursos habilitados pelos noivos.
- Padrinhos: não têm acesso à lista de convidados. A área individual pode mostrar apenas eventos, orientações e tarefas atribuídas ao próprio padrinho.
- Equipe do evento: acesso restrito aos eventos atribuídos. Pode consultar e exportar em PDF a lista necessária para o evento, sem acesso amplo a contatos ou dados de outros casamentos. O PDF do site público usa apenas conteúdo publicado.
- Equipe de entrada: permissão separada para check-in do evento, sem acesso às configurações financeiras ou de personalização.
- Todas as consultas e mutações de dados verificam conta, papel, casamento e evento no servidor. O cliente nunca escolhe livremente o identificador do casamento autorizado.
- Convidados e padrinhos usam token individual armazenado apenas como hash; o servidor limita eventos pelo grupo autorizado. Padrinhos só consultam e atualizam tarefas ligadas ao próprio convite.
- Equipe do evento e equipe de entrada só consultam eventos atribuídos por `membership_event_access`. A lista da equipe não inclui e-mail ou telefone; somente `checkin_staff` pode registrar entradas e acompanhantes de última hora.
- A exclusão administrativa remove ou anonimiza dados pessoais de convidados conforme política de retenção, preservando trilha de auditoria e, se existirem, registros históricos legados de presentes. O fluxo atual de Pix direto não cria registros financeiros. Operações irreversíveis exigem reautenticação, confirmação explícita e registro de auditoria.
- Nenhuma tela do casal ou superadmin deve sugerir que a plataforma recebe ou repassa valores de presentes. A cobrança única de acesso é uma transação separada, identificada como pagamento à plataforma.

## 9. Notificações push (VAPID)

- Web Push padrão, com chaves VAPID geradas uma vez e guardadas como secrets.
- O service worker do PWA recebe o push e exibe a notificação.
- Inscrições (endpoint e chaves) salvas no D1, ligadas ao convidado e ao casamento.
- Um Cron Trigger diário procura casamentos a 30 dias e envia a mensagem personalizada pelos noivos.
- Em Workers, o pacote web-push do Node não é confiável. Implementar com Web Crypto: assinatura ES256 do VAPID e criptografia aes128gcm.
- Remover inscrições que retornarem 404 ou 410.
- iOS: o push só funciona com o PWA instalado na tela de início (iOS 16.4 ou superior). O fluxo deve convidar claramente a instalar o PWA. Para quem não instalar, o lembrete também sai com link de calendário.
- Pedir permissão de notificação em momento contextual, após confirmar presença. Nunca ao abrir o site.

## 10. Calendário

- Ao tocar na notificação ou após o RSVP, perguntar: Google, Outlook ou Apple.
- Google: link de template do Google Calendar com título, data, local e descrição.
- Outlook: deep link do Outlook Web.
- Apple e demais: arquivo .ics gerado pelo Worker.
- Guardar a escolha do convidado para não perguntar de novo.

## 11. Presentes por Pix direto

- A plataforma não recebe, processa, guarda ou repassa dinheiro dos presentes. Não criar checkout, split, comissão, ledger financeiro ou confirmação automática de pagamento para este fluxo.
- O casal cadastra uma chave Pix. O convidado escolhe presentes, confere o total e transfere pelo aplicativo do próprio banco diretamente ao casal. A plataforma mostra instruções e copia a chave; a confirmação fica fora do site.
- Todos os itens da lista representam sugestões de valor para uma contribuição Pix. A experiência pública mantém o convidado no convite até exibir a chave Pix; não abre lojas externas.
- A lista só fica disponível aos convidados quando a chave Pix está ativa e publicada.
- Não cobrar taxa por presente. A cobrança única pelo acesso da plataforma é separada da lista de presentes.
- A lista pública mostra somente formas habilitadas pelo casal e dados explicitamente marcados como públicos.

## 11.1 Cobrança única pelo acesso à plataforma

- O casal paga uma única vez pelo acesso à plataforma. O preço é definido em uma única configuração compartilhada entre checkout, interface e comunicações; não duplicar valores no código.
- A cobrança é processada por um provedor de pagamentos. O provedor recebe e liquida o pagamento; a plataforma recebe apenas os identificadores, estados e valores necessários para provisionar acesso, conciliar pagamentos, processar reembolsos e auditoria.
- Checkout, credenciais, tokens do provedor e assinatura de webhooks são exclusivos do lado servidor e ficam em secrets do Worker. Nunca confiar na URL de retorno, no estado enviado pelo navegador ou no conteúdo não autenticado de um webhook para liberar acesso ou devolver dinheiro.
- Validar a assinatura do webhook e consultar o pagamento no provedor antes de mudar o estado do pedido. Operações devem ser idempotentes, vinculadas a um pedido interno imutável e registradas com IDs do provedor, valores, moeda, datas, estado e trilha de auditoria.
- Após confirmação do pagamento, liberar a criação do site. O acesso continua ativo depois da liquidação, salvo cancelamento, reembolso, fraude ou outra regra informada na oferta.
- Informar antes da compra o preço total, que é uma cobrança única, o que está incluído, os meios aceitos, o momento de início do serviço, a identificação do fornecedor e os canais de atendimento/cancelamento. Não publicar a oferta enquanto a página de compra e os termos aplicáveis não estiverem revisados.
- Garantir o direito de arrependimento de sete dias corridos para contratação à distância, contado conforme a legislação aplicável. Exibir claramente que são dias corridos. Não exigir justificativa nem impor validação discricionária que atrase ou impeça pedido feito no prazo.
- Exibir no comprovante e na área da compra a data e hora do pagamento e a data e hora-limite calculada para o pedido dentro dos sete dias corridos, após revisão do marco inicial aplicável aos serviços digitais.
- Ao receber pedido dentro do prazo legal, registrar imediatamente sua data e hora, confirmar o recebimento ao comprador sem demora e enviar imediatamente ao provedor a solicitação de cancelamento/reembolso. A confirmação final do provedor pode depender do meio de pagamento, mas o sistema deve exibir o protocolo e o estado atualizado; não prometer prazo bancário que não controla.
- Pedidos de reembolso voluntário recebidos após o prazo legal podem ser avaliados em até dois dias úteis, com decisão registrada e comunicação ao comprador. Esta análise discricionária não pode reduzir direitos legais por defeito, cobrança indevida ou outros fundamentos aplicáveis.
- Não usar a janela de repasse como período de análise do pedido de arrependimento. O prazo de repasse não altera o direito de solicitar cancelamento dentro dos sete dias.
- Para gestão de caixa, registrar `paid_at`, `refund_deadline`, `release_at` (dez dias corridos após a confirmação do pagamento), status de reembolso/contestação e ID de repasse. Webhook registra eventos; um Cron Trigger consulta pagamentos elegíveis e solicita o payout apenas quando houver saldo disponível e nenhuma solicitação de reembolso, contestação ou bloqueio pendente. Usar idempotência e nunca repetir um payout já confirmado.
- A automação de payout deve permanecer desligada por padrão com `PAYOUT_AUTOMATION_ENABLED=false`. Enquanto estiver desligada, o sistema pode registrar elegibilidade e mostrar uma prévia de repasse, mas não pode enviar instrução de transferência ao provedor. Só ativar após validar a conta, testar o fluxo e receber autorização expressa do dono.
- Dez dias de retenção são uma política operacional, não uma garantia contra contestação posterior. Manter reserva financeira compatível com reembolsos, chargebacks, tarifas e tributos; não tratar como livre para uso o saldo ainda indisponível ou reservado pelo provedor.
- Definir a retenção dos registros de pedidos, pagamentos e reembolsos com orientação contábil, distinguindo dados necessários para obrigações fiscais e defesa de direitos dos dados de convidados sujeitos aos prazos da política de privacidade.
- Transferências automáticas para uma conta cadastrada só podem ser ativadas após confirmar elegibilidade da conta e do produto de payout do provedor, custos, limites, prazo de liquidação, tratamento de falhas e requisitos cadastrais. Começar com conta de titularidade do responsável pelo produto; não implementar split nem repasses a terceiros.
- A plataforma não vende presentes, não recebe nem repassa valores dos convidados destinados aos noivos e não cobra comissão sobre presentes.
## 12. Controle de entrada

- Cada convidado recebe QR único com token assinado e não adivinhável.
- Leitor dentro do PWA usando a câmera, em tela própria para a equipe do evento.
- Funcionar offline: lista baixada antes do evento, check-ins gravados localmente (IndexedDB) e sincronizados quando houver conexão. O sinal em salões costuma ser ruim.
- Impedir entrada duplicada e avisar quando o QR já foi usado.
- Acesso do leitor protegido por código ou por conta de staff criada pelos noivos.

## 13. Jogo diário: Quiz dos Noivos

- 5 perguntas por dia, uma tentativa por dia por convidado, controlada no servidor (D1) com chave convidado e data no fuso do casamento.
- Perguntas: banco padrão curado (tradições de casamento, músicas românticas, cultura pop) mais perguntas personalizadas dos noivos, com foto opcional. O banco padrão garante conteúdo todos os dias até o evento.
- Pontuação: acerto mais bônus de velocidade, sequência de dias seguidos (streak) e selos.
- Ranking semanal e geral por casamento, com apelido do convidado e opção de ocultar pontos.
- Encerramento no dia do casamento, com revelação do campeão e prêmio simbólico definido pelos noivos.
- Validação no servidor: a resposta correta nunca vai ao cliente antes de o convidado responder, e o tempo é medido pelo Worker.
- Totalmente opcional: se desligado, nenhuma tela ou menu do jogo aparece.
- Evolução futura, opcional e separada: "Palpites do grande dia". Não implementar agora.

## 14. Apps de loja

- Empacotar o PWA com Capacitor. Deixar os projetos Android e iOS gerados e configurados, prontos para compilar.
- Push nativo entra apenas nessa fase. No PWA vale o VAPID.
- Risco a tratar na fase das lojas: a Apple pode rejeitar app que seja só um site empacotado, e há regras sobre pagamentos dentro do app.

## 15. Segurança e privacidade

- LGPD: consentimento explícito, política de privacidade e exclusão de dados após o evento.
- A minuta acessível em `/documentos-legais/rascunho` não é política ou termo vigente. O responsável confirmou nome, CPF, e-mail e prazos de retenção de três meses para dados identificáveis de convidados e respostas e seis meses para fotos e demais dados do casamento. Não adicionar links de aceite nem apresentá-la como final até implementar e validar esses prazos, confirmar a natureza jurídica da operação e os operadores de dados, e revisar o documento.
- Dados de convidados visíveis somente aos noivos do respectivo casamento.
- Limite de requisições e Turnstile nos formulários públicos.
- Tokens de QR e links de acesso assinados, com expiração quando aplicável.
- Superadmin protegido pelo Cloudflare Access com política para o e-mail autorizado e MFA independente. O middleware Pages valida assinatura, emissor, audiência, validade e identidade do token nas rotas `/superadmin/*` e `/api/superadmin/*`.
- Configurar `ACCESS_TEAM_DOMAIN`, `ACCESS_APPLICATION_AUD` e `SUPERADMIN_EMAIL` como variáveis do Pages e `MFA_ENCRYPTION_KEY` como secret. A rota falha fechada se a configuração ou o token estiver ausente ou inválido.
- Cloudflare Access é uma barreira adicional. A API ainda valida a sessão do produto, papel superadmin e autorização no D1 em cada operação.
- Sessões do produto usam cookie seguro HttpOnly, hash do token no D1, validade limitada e senha PBKDF2. TOTP é obrigatório somente para superadmin; contas de noivos e equipe usam senha, limites de tentativa, escopo de papel e casamento e confirmação explícita nas ações destrutivas.
- Anonimização global exige MFA validado nos últimos cinco minutos, frase com o ID do casamento e gravação de auditoria. Preservar registros históricos legados de presentes, quando existirem, e trilha de auditoria; o fluxo atual de presentes não cria linhas financeiras.

## 16. Fases

0. Cobrança e acesso: checkout único da plataforma, verificação server-side do pagamento, início do prazo legal de arrependimento, solicitação de reembolso e controle de liquidação/repasse em dez dias. Não habilitar transferências automáticas antes de confirmar as permissões, tarifas, saldo disponível e regras do provedor.
1. Personalização: assistente inicial, tokens de tema e fonte aplicados à prévia e ao convite publicado, conteúdo e seções, mídia, responsividade, rascunho e publicação.
2. Convidados e convites: lista, grupos, eventos, RSVP, acesso individual por link curto e QR code.
3. Entrada: leitor de QR para a equipe, funcionamento offline, registro manual de última hora, buffet e exportação de entradas.
4. Despesas: fornecedores, orçamento, pagamentos, vencimentos e lembretes por e-mail ou push.
5. Convites físicos e digitais: formatos de impressão em alta resolução, QR estilizado e integração de carteira digital.
6. Presentes: lista pública com carrinho e Pix direto aos noivos; sem redirecionamento para loja, checkout, ledger financeiro, split ou repasse pela plataforma. Esta etapa vem depois do controle de despesas.
7. PWA, notificações e calendários: instalação, lembrete personalizado e escolha de calendário em pt-BR.
8. Quiz diário.
9. Empacotamento para as lojas.

Executar em ordem crescente de dependência e esforço, concluindo e validando cada etapa antes de abrir a seguinte. Na interface do painel, deixar personalização como primeira entrada e presentes após planejamento financeiro. Manter exceção manual para convidados de última hora; o fluxo regular de entrada usa QR code.

## 17. Referências

- Direção visual aprovada para a identidade principal: jardim editorial, com fotografia de casamento em destaque, tons pastéis e detalhes florais leves. Priorizar leitura confortável, navegação clara e contraste antes de ornamentos.

Brasil
- Casar.com: lista de presentes em dinheiro com saque por Pix e itens editáveis. Levantamento deles indica que 74% dos casais preferem lista convertida em dinheiro. Referência principal de modelo de negócio e taxa.
- iCasei: site completo com lista, enquetes, contagem regressiva e mural de recados.
- Wedy: layout moderno, confirmação de presença por WhatsApp e formas de arrecadar dinheiro.
- Lista de presentes vinculada ao convite do casal, com Pix direto ou links externos de lojas.
- Padrões a seguir: lista de presentes para todos os bolsos, opção de lua de mel, resgate via Pix, confirmação pelo WhatsApp.

Internacional (design e produto)
- Joy (withjoy.com): plano gratuito mais completo, com RSVP detalhado (cardápio e acompanhantes) e vários eventos.
- Zola: integração profunda entre site e lista, com fundos em dinheiro.
- The Knot: suíte gratuita completa com RSVP e planejamento.
- Riley & Grey e Bliss & Bone: design autoral, referência de acabamento visual.
- Minted: identidade visual coesa entre papelaria e site.
- Squarespace: tipografia e galeria em tela cheia.
- Greenvelope: convite em envelope animado, referência de animação de abertura.

Jogos
- Betting on the Wedding: palpites sobre o casamento, entrada por link ou QR sem baixar app.
- MyWeddingTrivia e Trivia Anywhere: quiz sobre o casal com entrada por QR e ranking.
- gotrivia (github.com/RKelln/gotrivia): quiz de casamento de código aberto com ranking.
- Kahoot (kahoot.com/home/wedding-games): modelos de perguntas sobre o casal e tradições.
- Hallow (Daily Trivia): 5 perguntas por dia e ranking semanal de segunda a domingo.
- QuizWorld: quiz diário com streaks, XP, selos e ranking local.

Stripe
- docs.stripe.com/payments/pix
- stripe.com/docs/connect/direct-charges
- edge-docs.stripe.com/connect/saas/tasks/app-fees

## 18. Perguntar ao dono do projeto antes de implementar

- Domínio base dos subdomínios.
- A cobrança de acesso à plataforma é separada dos presentes. O provedor e a disponibilidade de payout precisam ser confirmados na conta do responsável antes da integração; não implementar split ou repasses a terceiros.
- Não cobrar taxa por presente. O preço único de acesso aprovado é R$ 90,00; mantê-lo centralizado em configuração, sujeito à validação dos custos e da oferta antes de publicar o checkout.
- Idioma confirmado para o piloto: somente pt-BR. Idiomas adicionais dependem de nova decisão do dono.
- Referências próprias do dono do projeto, a enviar.
- Serviço de e-mail transacional para verificação de conta e recuperação de senha.

## 19. Estado para continuidade em outro Codex

Estas notas registram o estado conhecido em 15/10/2026. Atualize-as quando o trabalho for validado, enviado ou publicado. Elas nao substituem as diretrizes anteriores.

### Decisoes confirmadas pelo dono

- O dono retomou o desenvolvimento nesta conversa. Continue o trabalho a partir das fases definidas neste arquivo; nao trate a transferencia anterior como uma pausa vigente.
- A identidade visual aprovada para a landing e jardim editorial: fotografia de casamento em destaque, tons pasteis e detalhes florais discretos, com texto legivel e navegacao clara.
- Decisão atual de 19/10/2026: o casal paga R$ 90,00 uma única vez pelo acesso à plataforma. O pagamento não tem relação com presentes.
- A lista de presentes aceita Pix direto aos noivos e links externos de lojas; a plataforma apenas exibe o Pix ou encaminha para a loja, sem processar pagamentos de presentes.
- O Pix é pago diretamente ao casal, fora da plataforma. Não mencionar split, repasse nem taxas sobre presentes.
- A cobrança única de acesso à plataforma é separada do Pix de presentes e pode ser informada com preço e condições próprios; nunca apresentar o valor como taxa sobre presentes.
- O fluxo público de presentes pode oferecer Pix direto ao casal e redirecionamento para loja externa, sem compra dentro da plataforma.
- A prioridade e corrigir a porta de entrada e preparar o personalizador para a Fase 1 da secao 7.20. O personalizador deve ser curado e seguro, sem CSS, HTML ou JavaScript livre.
- O dono pediu para nao usar numeracao decorativa nos blocos de etapas da landing.
- Nao alterar decisoes aprovadas sem perguntar quando houver uma lacuna material. Nao pedir novamente uma decisao que ja consta neste arquivo.

### Estado confirmado na transferencia

- Repositorio: `https://github.com/henriquesouza1832001-eng/tudocomecoudeumsim.git`.
- Commit mais recente: `2d9b55b Clarify Pix gifts and wedding site editor`, enviado para `origin/main`. A arvore de trabalho estava limpa no ultimo check.
- Esse commit alterou `AGENTS.md`, `functions/api/[[route]].js`, `src/App.jsx`, `src/MarketingLanding.css`, `src/MarketingLanding.jsx` e `src/styles.css`.
- A landing explica a experiência do produto sem sugerir processamento de pagamentos; presentes usam Pix direto aos noivos ou redirecionamento para loja.
- O commit adiciona `storyMessages` a configuracao, campos de historia por idioma no personalizador, previa desse texto e exibicao no convite individual publicado. Limite atual: 3000 caracteres por idioma; fallback para pt-BR.
- O personalizador existente ja tinha escolhas curadas de tema, paleta, par de fontes, layout de capa, idioma, animacao, secoes reordenaveis, rascunho, publicacao e previa de dispositivo. Confira a implementacao antes de descrever o conjunto como completo; parte da previa pode ser apenas visual.
- `npm run lint` e `npm run build` passaram para o commit `2d9b55b`.
- O push para GitHub foi confirmado. A publicacao Cloudflare Pages nao foi confirmada. No ultimo acesso a `https://tudocomecoudeumsim.pages.dev`, o bundle remoto ainda continha a frase antiga "Estamos estruturando o pagamento". A verificacao posterior foi interrompida; confira novamente o estado atual antes de informar se publicou.

### Acoes para concluir o trabalho

- Confirmado em 15/10/2026: o Pages serviu os bundles da entrega `b8c5297` em `https://tudocomecoudeumsim.pages.dev`. Deploy pela integracao Git do Cloudflare; nao fazer deploy manual nem criar pipeline.
- Conferir a landing publicada: explicar que o Pix vai direto ao casal e os links externos levam às lojas para concluir a compra.
- O dono pediu para continuar o desenvolvimento seguindo este arquivo. A landing pode apresentar a visão completa do produto conforme a decisão da seção 20; não anunciar oficialmente o lançamento antes da autorização do dono nem ativar fluxos incompletos como se estivessem operacionais.
- Concluir e conferir o personalizador da Fase 1 dentro dos limites definidos na secao 7. Nao considerar layouts ou temas implementados so porque aparecem numa previa: comparar controles, persistencia e saida publicada.
- `npm run lint`, `npm run build` e `git diff --check` passaram para `b8c5297`; repetir depois de qualquer nova alteracao.
- A decisão comercial foi atualizada em 19/10/2026: implementar cobrança única de acesso conforme a seção 11.1. Esta cobrança não habilita processamento de presentes.
- Segredos e credenciais nao devem ser copiados para este arquivo, para o repositorio ou para mensagens. Usar secrets e variaveis apropriados e confirmar valores sem revela-los.

## 20. Atualizacao de desenvolvimento em 15/10/2026

- Decisao posterior do dono: o piloto usa somente pt-BR. O editor e as previas nao oferecem seletor nem campos em ingles/espanhol. A API grava/publica `language: 'pt-BR'`; campos multilíngues preexistentes sao mantidos apenas para compatibilidade e nao sao exibidos.
- Dominio e subdominios (07/11/2026): o dominio canonico e `meualtar.date` e o produto se chama Meu Altar, definidos em `src/product-config.js`. O dominio principal e servido pelo Cloudflare Pages (deploy pela integracao Git); `www` redireciona para a raiz e o endereco antigo `tudocomecoudeumsim.pages.dev` redireciona em 301 por Bulk Redirect. Os subdominios `casal.meualtar.date` sao servidos pelo Worker de `wrangler.worker.jsonc` na rota `*.meualtar.date/*`, com DNS curinga AAAA `*` proxied. Os segredos do Worker ficam separados dos do Pages e precisam ser mantidos iguais. Pendentes: incluir o dominio no Cloudflare Access do superadmin e atualizar o webhook do Mercado Pago.
- A entrega `b8c5297` adicionou campos multilíngues de título e texto por seção. A decisão posterior do dono restringiu a interface do piloto a pt-BR; os campos em outros idiomas podem permanecer nos dados antigos por compatibilidade, mas não são oferecidos no painel.
- A landing evolui para apresentar a plataforma de ponta a ponta, com fotografia de casamento, identidade pastel/floral, textos legíveis e seções dedicadas a RSVP, presentes por Pix direto ou links de loja, convites, check-in, despesas, PWA e calendário. Evitar numeração decorativa nos cards de etapas.
- A Fase 1 continua incompleta. O editor já permite enviar fotos ao R2, definir ponto focal por dispositivo, verificar contraste de cores e descrições acessíveis antes de publicar, além de aplicar três variantes curadas por seção: clássico, moldura suave e compacto. O assistente inicial `/criar-site` foi conectado depois, conforme o registro de 18/10/2026; continuam pendentes a biblioteca completa de seções e partes do site público. O idioma do piloto foi confirmado como pt-BR. Não apresentar o personalizador como completo até verificar os itens da seção 7.20.
- A edição de títulos em pt-BR agora alcança 16 seções renderizadas, com rascunho, prévia, navegação e convite publicado conectados. Hospedagem e dicas, perguntas frequentes e contato usam texto; playlist e vídeo aceitam links HTTPS, e vídeo também pode usar arquivo enviado. Padrinhos e madrinhas têm perfis públicos escolhidos pelo casal, com foto, nome e mensagem. A paleta pode sugerir cores extraídas localmente da foto de capa, preservando o ajuste de contraste. O mural permite envio público protegido por Turnstile e moderação do casal antes de publicar. O quiz ainda precisa de seu fluxo próprio, então a biblioteca da Fase 1 permanece incompleta.
- A diretriz mais recente do dono determina que a comunicacao da landing descreva a experiencia completa do produto sem rotulos ou ressalvas de desenvolvimento, pois o lancamento publico ainda sera anunciado por ele. Essa decisao substitui as notas anteriores que pediam omitir recursos futuros.
- Links externos de lojas são permitidos somente como redirecionamento para compra fora da plataforma. Não processar pagamento de presentes nem cobrar taxa sobre eles. A cobrança de R$ 90,00 pelo acesso é separada e segue a seção 11.1.
- A tela de cadastro recebeu ajuste de escala tipografica e marca; confirmar no Pages que o monograma nao empilha letras em telas estreitas.
- Em 15/10/2026, o dono reorganizou a entrega por esforço e dependencias: personalizador primeiro; convidados/convites e QR; controle de entrada por QR com excecao manual; despesas antes de presentes; presentes por Pix direto ou links externos; impressao/carteira digital depois da base de convites.
- O painel dos noivos agora abre em “Personalizar site” e ordena as abas pelo fluxo, deixando Presentes no fim. Os oito pares tipograficos curados agora fornecem tokens de fonte para a previa do editor e o convite individual publicado, com familias locais do sistema e fallbacks.
- Em 15/10/2026, o commit `4577b15` publicou a landing completa com blocos de RSVP, presentes Pix, convites digitais/impressos/carteira, check-in com entrada manual e relatorios, despesas e lembretes, PWA e calendario. O rodape tem links internos validos e contatos. O menu mobile permite rolagem horizontal sem estourar a viewport.
- O mesmo commit atualizou title, description, Open Graph e `public/llms.txt` para refletir a plataforma. Confirmados HTTP 200 na pagina inicial, `/cadastro` e `/llms.txt`; os novos assets e estilos de cadastro estavam presentes no Pages.
- `npm run lint`, `npm run build` e `git diff --check` passaram antes do push. Commits `6b2b897` e `4577b15` enviados a `origin/main`; Cloudflare Pages confirmou os arquivos publicados.
- Em 15/10/2026, o commit `70640f5` iniciou essa ordem: o painel abre em Personalizar site, coloca presentes após as áreas operacionais e aplica o par tipográfico escolhido à prévia e ao convite publicado. `npm run lint`, `npm run build` e `git diff --check` passaram; os arquivos de aplicação e estilos foram verificados no Cloudflare Pages.
- Em 15/10/2026, `/criar-site` abre a personalização pública sem login e salva rascunho local. `/cadastro` cria a conta e grava o conteúdo validado no D1. Não escolher domínio base nem alterar o endereço dos convites nesta etapa.

## Diretriz de comunicação visual e textual

- Para a página inicial, aplicar como referências de revisão os repositórios `miqdadbadjuber/anti-slop`, `petergyang/no-ai-slop` e `conorbronsdon/avoid-ai-writing`.
- Usar português direto, específico e natural. Evitar frases promocionais genéricas, títulos artificiais em caixa alta, ícones decorativos repetidos e setas em todos os links.
- Não inventar valores, resultados, nomes, depoimentos, números de uso ou estados de interface para ilustrar recursos. Identificar exemplos visuais como exemplos e usar informações configuradas pelo casal.
- Preservar a direção aprovada de jardim editorial: fotos de casamento identificadas, tons pastéis, detalhes florais leves, leitura confortável e navegação clara.

- Em 15/10/2026, `/criar-site` foi ampliado para permitir a escolha de tema, paleta, par tipográfico, escala de leitura e composição da capa antes do cadastro. A prévia acompanha as escolhas em computador, tablet e celular.
- O catálogo mantém oito temas curados. `Rock & romance` e `Festa no jardim` atendem casais que querem uma estética mais marcante sem liberar CSS ou cores sem limite. O seletor de capa ativo oferece `full`, `split` e `arch`.
- O painel autenticado envia fotos e um vídeo de abertura ao R2; o navegador converte fotos para WebP antes do envio. `/criar-site` não envia mídia antes da criação de acesso e orienta o casal a escolher a foto no painel.

## Auditoria de contradições — 19/10/2026

- Na demonstração `/painel/demo`, o seletor de capa foi alinhado às três composições permitidas: foto em destaque, foto ao lado e foto em moldura. O vídeo continua opcional em controle separado no painel autenticado; não é uma composição.
- `main`, `hen` e `lar` estavam no mesmo commit antes desta correção. `npm test` (123 testes), `npm run lint`, `npm run build` e `git diff --check` passaram.
- O painel autenticado mantém Personalizar como primeira área. Grupos são organizados dentro de Convidados e não têm aba própria.
- O atributo `lang="pt-BR"` já existia no HTML. A landing da raiz agora é pré-renderizada no build com o H1 e CSS; o middleware adiciona canonical e JSON-LD WebSite somente na raiz. O sitemap inclui apenas a landing, e convites, rascunho legal, cadastro e demonstrações recebem `X-Robots-Tag: noindex, nofollow`.
- A consulta à API do PageSpeed Insights retornou HTTP 429; não foi possível obter uma pontuação real nesta rodada.

## Continuidade de trabalho — personalizador e convite compacto

Registro histórico atualizado em 17/10/2026. Esta seção preserva o pedido e o estado da branch `hen` daquele momento; consulte o estado Git atual antes de continuar.

### Pedido confirmado

- O personalizador deve começar com uma tela visual coerente com a identidade do painel e do convite: jardim editorial, tons pastéis, leitura confortável e poucas escolhas por vez.
- Conferir cada opção de personalização. Toda opção apresentada precisa alterar de forma perceptível a prévia e, quando aplicável, o convite publicado. Remover controles sem efeito ou deixar claro onde se aplicam.
- Corrigir as paletas: no estado anterior, várias opções pareciam iguais. A cor selecionada deve aparecer na prévia e no site real, preservando contraste e legibilidade.
- Simplificar o convite do convidado. Deve apresentar o casal, data e local/evento, uma mensagem curta, fotos escolhidas e ações claras. Evitar um convite longo com blocos de texto redundantes; história, cardápio e traje são informações opcionais e resumidas.
- Reduzir campos no personalizador e evitar despejar muitas configurações em uma tela. Separar o essencial de informações opcionais, com linguagem direta.
- Não pedir ao casal para escrever o mesmo texto em três idiomas. A interface mantém o idioma normal do produto; não replicar campos de conteúdo por idioma neste fluxo simplificado sem uma decisão nova do dono.
- Carrossel ou galeria de fotos deve ser opcional e compacto. Não exigir detalhes íntimos ou perguntas sobre o casal para concluir um convite.

### Histórico da branch de prévia

- Naquele período, a antiga branch `preview` havia sido renomeada para `hen` e `lar` partia do mesmo commit. Atualmente, `main`, `hen` e `lar` devem ser conferidas e sincronizadas conforme as regras da seção 2.
- O dono autorizou integrar em `main` as alterações da personalização depois de validar testes, lint e build. Antes de iniciar a integração, verificar se existe merge, rebase ou cherry-pick em andamento e confirmar que a árvore está limpa após o commit.
- Há alterações de trabalho em `src/App.jsx` e `src/styles.css` que simplificam o editor autenticado do painel para duas áreas, aparência e recado/detalhes. O editor reduz a escolha inicial de temas, permite expandir os demais e mostra na prévia a paleta, foto, composição, mensagem, história curta e informações do evento.
- A lista de paletas foi alterada para produzir cores visivelmente distintas; o tema noturno deixou de impor um fundo que anulava a paleta escolhida.
- O convite publicado recebeu ajustes para usar a composição selecionada e manter detalhes opcionais recolhidos. Eventos e RSVP foram compactados em linhas expansíveis; o convite deve continuar sendo conferido visualmente em celular e desktop.
- Esses ajustes foram posteriormente conferidos e integrados à versão de produção. Não declarar novos controles concluídos apenas porque aparecem na prévia.
- Registro anterior à revisão de 18/10/2026: o fluxo público `/criar-site` precisava ser simplificado e conectado ao editor autenticado. Essa pendência foi atendida em duas etapas curtas com foto e composição primeiro, depois dados e estilo; a foto é enviada após a criação do acesso, no painel. Não deixar que o fluxo aberto e o painel ofereçam modelos incompatíveis.
- Conferir o ciclo completo: criar/alterar rascunho, recarregar, salvar, publicar e abrir o convite do convidado. Verificar especialmente tema, paleta, foto, composição, mensagem, história curta e detalhes do evento.
- Verificar responsividade, contraste, controles de toque e ausência de rolagem horizontal. Não ampliar novamente o convite ou o personalizador sem necessidade demonstrável.

### Validação registrada nesta continuação

- `npm run lint`, `npm run build` e `git diff --check` passaram para as alterações em andamento de `src/App.jsx` e `src/styles.css`.
- `npm test` teve 10 de 11 testes aprovados. O teste `event staff can read only assigned event rosters without contact fields` falhou em `tests/wedding-role-access.test.js:101`, ao acessar `name` na linha 107. O fluxo testado não foi alterado nesta continuação; investigar a falha antes de atribuí-la às mudanças de interface.
- A versão revisada do convite compacto foi integrada e publicada pelo fluxo Git do Cloudflare; mudanças posteriores devem repetir validação e integração.

## Personalizador público simplificado — 17/10/2026

- Esta etapa começou na antiga branch `preview`, que depois foi renomeada para `hen`; `lar` foi criada no mesmo commit. A personalização simplificada foi integrada à versão de produção no commit `82a8505`.
- `/criar-site` agora tem duas etapas curtas: foto e composição primeiro, depois nomes, data, tema, paleta e escala. O arquivo de foto é escolhido no painel após a criação de acesso. O idioma de texto começa em pt-BR e não há campos repetidos por idioma nem seletor de idioma apenas para a prévia.
- A prévia mostra um convite compacto com a foto, composição, nomes, data, recado e os detalhes opcionais que foram preenchidos. Foram removidos os blocos longos de conteúdo fictício e os controles de personalização que não eram necessários para começar.
- As três composições oferecidas (`full`, `split`, `arch`) existem no convite publicado e são aceitas pela validação da API. Rascunhos locais antigos com layouts `type`, `video` ou `collage` são normalizados para o layout correspondente ao tema escolhido.
- Alterar a história curta ativa a seção de história no rascunho, para o conteúdo da prévia também poder aparecer no convite após cadastro/publicação.
- O editor autenticado continua com duas áreas. Foi removido um bloco duplicado de cardápio e traje encontrado durante a revisão.
- A API lê configurações antigas com seis layouts para compatibilidade, mas normaliza `type`, `video` e `collage` para `full` ao servir o convite. Novas gravações e publicações aceitam somente `full`, `split` e `arch`. Não reintroduzir controles antigos sem validar a saída real.
- `npm run lint`, `npm run build` e `git diff --check` passaram após essas alterações. A versão foi promovida à produção depois da validação registrada na seção seguinte.

## Publicação após validação — 17/10/2026

- O dono autorizou levar alterações concluídas para produção depois de validar. Para esta entrega, rodar `npm test`, `npm run lint` e `npm run build`; se passarem, integrar a branch de trabalho em `main` e enviar pelo Git para o deploy automático do Cloudflare Pages. Não fazer deploy manual nem criar pipeline.
- O teste da equipe do evento falhava porque o mock da base não respondia à consulta reduzida da rota de `event_staff`. A fixture em `tests/wedding-role-access.test.js` agora responde a essa consulta com apenas `id` e `name`; a implementação de autorização não foi alterada.
- Validação desta promoção: `npm test` passou com 11/11 testes; `npm run lint` e `npm run build` também passaram. O commit `6335794` foi integrado e enviado a `main`; depois do push, `https://tudocomecoudeumsim.pages.dev` respondeu HTTP 200 e serviu o novo bundle de produção.

## Tamanho de texto no personalizador — 17/10/2026

- O campo `fontScale` já era aceito e persistido pela API, mas não tinha controle visível no personalizador e a prévia do painel forçava tamanho padrão.
- `FontScalePicker` oferece Compacto, Padrão e Ampliado tanto em `/criar-site` quanto no editor autenticado, dentro da etapa Aparência. As escolhas atualizam as prévias na hora e são guardadas no mesmo rascunho.
- A escala também é aplicada ao convite individual publicado, incluindo capa, recado e detalhes. Valores permitidos continuam sendo `small`, `medium` e `large`, validados pela API.
- Validação: `npm test` passou com 11/11 testes, `npm run lint`, `npm run build` e `git diff --check` passaram. O commit `5f1c6eb` foi enviado por `hen` e integrado por fast-forward a `main`. A página de produção respondeu HTTP 200 e serviu o bundle com o seletor de tamanho e as regras CSS correspondentes.

## 21. Decisão de produto confirmada em 17/10/2026

- Registro histórico de 17/10/2026, supersedido pela decisão comercial de 19/10/2026: objetivo era um piloto gratuito para o chá de panela e o casamento.
- Decisão atual: acesso à plataforma custa R$ 90,00 em cobrança única; presentes continuam sendo Pix diretamente aos noivos ou redirecionamento para loja externa, sem recebimento, repasse ou taxa por presente.
- Priorizar a experiência real do casal e dos convidados, especialmente site público, mobile, compartilhamento por link/QR, informações do evento, RSVP e presentes configurados pelo casal.
- Não confundir mockups, dados de demonstração ou controles visuais com recursos persistidos e funcionais.
- Exceção histórica de ordem aprovada para o piloto: concluir Presentes por Pix direto e links externos antes da Fase 4 (Despesas), para uso imediato no chá de panela. A regra para cobrança de acesso está descrita na seção 11.1 e na Fase 0.
- Em 17/10, o D1 tinha as migrations até `0015` aplicadas; não renomear nem reaplicar as duas migrations `0014`, pois alteram tabelas/colunas distintas e o histórico registra o nome exato.
- Auditoria remota de 18/10/2026: o D1 `tudocomecoudeumsim-db` tem aplicadas todas as migrations de `0001` a `0018`, incluindo as duas `0014`; Wrangler informou que não há migrations pendentes. A próxima migration deve usar o prefixo `0019`. Esta conferência só consulta o histórico; não aplicou SQL.

## Presentes utilizáveis no piloto — 17/10/2026

- O painel do casal cadastra contribuições com valor Pix sugerido ou livre e presentes físicos com URL HTTPS de loja. Para presentes de loja não se pede nem se exibe preço, que pode mudar; compra e entrega são concluídas fora da plataforma.
- Ativar o Pix no painel também ativa a seção de presentes no rascunho. A chave só aparece aos convidados depois de publicada e fica visível para quem acessa a lista. O convite permite copiar a chave, mostra como usar um valor sugerido e lembra conferir o titular no app do banco.
- A lista pública oculta contribuições Pix quando a chave não está publicada; cada contribuição visível aponta para o Pix direto. Itens físicos abrem o endereço HTTPS em outra aba e informam que compra e entrega são combinadas com a loja.
- Registro histórico: a landing, os estudos visuais de presentes e o painel de demonstração explicavam o modelo gratuito anterior. Atualizar textos comerciais quando a oferta de R$ 90,00 e os termos de cobrança/reembolso forem implementados e validados.
- Nenhuma migration ou dado remoto foi alterado nesta etapa. A migration `0015_gift_fulfillment_options.sql` já está aplicada no D1 e dá suporte ao tipo e URL de loja.
- Validação: `npm run lint`, `npm test` (29/29), `npm run build` e `git diff --check` passaram.
- O primeiro check do Pages para `9e3af68` publicou apenas o preview de `hen`. Depois da atualização única em `main` no commit `f88b718`, `https://tudocomecoudeumsim.pages.dev` respondeu HTTP 200 e passou a servir os assets gerados pelo build validado (`index-DBbvOpQJ.js`, `App-f-ODa_og.js` e `MarketingLanding-4Q1wuAh-.js`). A publicação foi feita pela integração Git do Cloudflare.

## Auditoria de contradições — 18/10/2026

- O painel permite reordenar com botões acessíveis as seções de contagem regressiva, história, linha do tempo, eventos, fotos, presentes/Pix e RSVP. Essa ordem é salva no rascunho, refletida na prévia e usada pelo convite publicado e sua navegação. O carrossel ativo aparece junto à seção de fotos.
- A reordenação cobre contagem regressiva, história, linha do tempo, eventos, fotos, presentes/Pix e RSVP. Presentes/Pix e RSVP acompanham a ordem escolhida no convite e na prévia. A biblioteca completa da seção 7.7 ainda não está implementada; várias seções listadas ainda não têm editor nem renderização pública. Não declarar a biblioteca ou o requisito de reordenação de todas as seções concluídos.
- A paleta oferece seis combinações curadas por tema e um seletor opcional de cor de destaque. A API valida e persiste a cor; prévia e convite usam a cor corrigida para obter contraste mínimo de 4,5:1 contra o papel. O teste cobre as paletas dos oito temas e a correção da cor personalizada. Ainda falta o verificador antes de publicar para todas as pendências de contraste e acessibilidade da seção 7.15.
- O enquadramento da capa agora tem controles separados para computador e celular, com prévia responsiva e persistência no JSON existente. Convites antigos que só têm `coverImagePosition` continuam funcionando e usam essa posição nos dois dispositivos até o casal personalizar cada uma.
- A biblioteca de fotos permite registrar texto alternativo em português para cada imagem. O texto é limitado a 250 caracteres, validado pela API e salvo junto ao rascunho; capa, galeria, linha do tempo, carrossel e fotos de presentes o usam na prévia e no convite. Quando está vazio, o painel avisa e o site usa uma descrição padrão.
- Variantes por seção agora têm três opções curadas no editor, são salvas no rascunho e snapshot publicado e rejeitam valores fora da lista permitida. O assistente inicial `/criar-site` está conectado; concluir a biblioteca de seções antes de considerar o personalizador finalizado.
- Validação local da reordenação: `npm run lint`, `npm run build`, `npm test` (77 testes) e `git diff --check` passaram. Os branches remotos `main`, `hen` e `lar` foram sincronizados no commit `a8a8a27`.
- O seletor personalizado de cor de destaque está presente no fluxo público e no painel. A configuração usa a coluna JSON já existente, sem migration; testes verificam validação/gravação da configuração e leitura no convite público. Após essa alteração, `npm run lint`, `npm run build`, `npm test` (79 testes) e `git diff --check` passaram.
- O enquadramento independente da capa para computador e celular foi adicionado ao editor, à prévia e à configuração pública. A API valida ambos e converte configurações antigas sem perda; a mudança não exige migration D1. Validação local: `npm run lint`, `npm run build`, `npm test` (80 testes) e `git diff --check` passaram.
- Texto alternativo editável por imagem foi adicionado ao painel e é renderizado nos usos públicos das fotos. A API valida o formato e o limite de 250 caracteres e remove descrições ligadas a fotos excluídas. A lista fica no JSON de configuração já existente, sem migration D1. Validação local: `npm run lint`, `npm run build`, `npm test` (80 testes) e `git diff --check` passaram.
- A ordem salva agora também inclui presentes/Pix e RSVP; Pix acompanha a seção de presentes. Os recursos continuam com ativação independente. A biblioteca completa de seções permanece incompleta. Validação local naquela entrega: `npm run lint`, `npm run build`, `npm test` (81 testes) e `git diff --check` passaram.
- Em 18/10/2026, a aparência das seções recebeu três variantes curadas por seção, gravadas no JSON do rascunho existente e aplicadas à prévia e ao convite publicado. A API rejeita chaves de seção e variantes fora das listas permitidas; não exige migration. `npm run lint`, `npm run build`, `npm test` (121 testes) e `git diff --check` passaram. `main`, `hen` e `lar` estão no commit `0aa8805`.
- A capa do site e a abertura do convite individual usam a foto escolhida como `poster` do vídeo, mantendo uma imagem visível enquanto o navegador carrega a abertura. O vídeo ainda não é recomprimido nem tem duração validada; a interface limita o arquivo a 15 MB, mas a diretriz de mídia da seção 7.6 continua parcialmente pendente.
- O upload de vídeo preserva a composição de capa válida e grava somente `coverVideoId`; não definir `coverLayout: 'video'`, pois a API aceita apenas `full`, `split` e `arch` nas novas configurações.
- Os presets Suave, Elegante, Festivo e Nenhum agora têm ritmos distintos para a animação da capa; o vídeo não inicia sozinho com Nenhum, `prefers-reduced-motion` ou `saveData` ativo. O convidado ainda pode iniciar o vídeo manualmente quando o autoplay é suspenso.
- Em 18/10/2026, o rascunho iniciado em `/criar-site` segue ao cadastro e é validado pelo Worker antes de ser gravado junto ao casamento pendente no D1. A rota do assistente foi reconectada; nomes, data, tema, paleta, escala, composição e textos sobrevivem à confirmação de e-mail. Fotos continuam sendo enviadas pelo painel autenticado, sem aceitar IDs ou arquivos do navegador no cadastro. O cadastro permanece em português, conforme decisão do dono.
- Em 18/10/2026, o personalizador autenticado salva automaticamente perfil e configuração no D1, oferece desfazer/refazer com histórico limitado às 50 alterações recentes e remonta quando muda o casamento selecionado. O salvamento de perfil aceita rascunhos incompletos e só muda o slug quando os dois nomes estão preenchidos; a publicação continua bloqueada até completar o perfil. Não exige migration. Validação final desta rodada: `npm run lint`, `npm run build`, `npm test` (102 testes) e `git diff --check` passaram.
- O rascunho de política e termos exibe o nome, CPF e e-mail informados pelo responsável e registra os prazos escolhidos para convidados, fotos e demais dados. Não inclui endereço físico. Continua explicitamente como minuta porque a execução dos prazos ainda não foi implementada e os subprocessadores e a natureza jurídica da operação precisam ser confirmados.
- O verificador de publicação avisa quando o Pix consta como ativo sem chave preenchida, cobrindo configurações inconsistentes além da validação normal do editor e da API. `npm run lint`, `npm run build`, `npm test` (123 testes) e `git diff --check` passaram. `main`, `hen` e `lar` foram sincronizadas nos commits `682ef95` e `081b268`.

## 22. Auditoria de fluxos e navegação — 20/10/2026

- A auditoria confirmou que o quiz não tem endpoints, gravação de respostas ou ranking. A tela existente era apenas uma demonstração com estado local; removi o item e os controles que pareciam funcionais do menu demonstrativo e retirei o quiz da seleção de seções até a Fase 8. Não apresentar o jogo como disponível.
- As 107 rotas HTTP estão distribuídas entre autenticação, casal, convite público/individual, padrinhos, equipe e superadmin. A suíte antes da auditoria tinha 131 testes em 17 arquivos; depois das novas verificações de rotas e do simulador local, há 19 arquivos de teste. A suíte não equivale a uma passagem de ponta a ponta autenticada por todas as telas nem a chamadas reais de provedores externos.
- Adicionado `tests/api-route-surface.test.js`, que despacha todas as 107 definições de rota com chamada não autenticada ou corpo inválido e rejeita rotas desconhecidas e respostas HTTP 500. Esse teste de superfície não cobre resultado de sucesso, persistência real, sessão válida em cada papel ou provedor externo; não afirmar que todos os fluxos ponta a ponta estão validados.
- O README foi alinhado ao preço único de R$ 90,00 definido em `src/product-config.js`, aos presentes pagos diretamente aos noivos ou comprados em lojas externas, e ao estado de teste do Mercado Pago.
- O preço do acesso foi alinhado na minuta de termos. O texto continua identificado como minuta e precisa da revisão jurídica e operacional prevista nas seções 11.1 e 19 antes de ser tratado como documento vigente ou de publicar checkout.
- `src/NavigationConcepts.jsx` e seu CSS apresentam duas alternativas locais, em `/estudo-navegacao` somente durante o Vite em desenvolvimento: navegação lateral por áreas e etapas compactas no topo com atalhos. São mockups funcionais de interface, sem dados de produção; aguardar a escolha do dono antes de alterar a navegação final e adicionar onboarding ao painel real.
- Lighthouse do site público em produção, em 20/10/2026: mobile 83/100 em desempenho e 100/100 em acessibilidade, boas práticas e SEO; LCP 4,5 s, FCP 2,0 s, TBT 0 ms, CLS 0. No build local depois de corrigir o reload extra do service worker e a ordem duplicada da capa: mobile 88/100, desktop 100/100, acessibilidade/boas práticas/SEO 100/100 em ambos; nenhum audit binário falhou. Mobile ainda tem LCP de 3,9 s e requer otimização antes de afirmar que passou em desempenho.
- A cobertura estática do build confirmou que o mockup `/estudo-navegacao` só pode ser carregado no Vite de desenvolvimento e que o chunk da prévia não entra no build de produção. A rota local respondeu HTTP 200.
- Foi adicionado `src/development-access-simulator.js`, carregado somente em Vite DEV com `?teste-local=1`. A barra de demonstração abre páginas do casal, convite público, convidado, padrinhos, equipe e superadmin com dados fictícios; chamadas `/api/*` são interceptadas no navegador e não alcançam o Worker. As respostas de escrita são temporárias e não persistem. O módulo e o marcador de modo local não aparecem no build de produção. Isso valida renderização e navegação da UI, não substitui autenticação real, testes de integração com D1 nem autorização no servidor.
- `tests/development-access-simulator.test.js` verifica amostras das respostas simuladas de casal, site público, convidado, padrinho, equipe e superadmin, incluindo bloqueio de chamadas de rede para rotas `/api/*` não mapeadas.
- `npm test` passou com 263/263 casos, incluindo os 107 casos de despacho, verificações do simulador e fluxos executados em SQLite com todas as migrações locais; `npm run lint`, `npm run build`, `git diff --check` e `wrangler pages functions build` passaram na revisão de 21/10/2026. Os fluxos SQL usam SQLite local e não equivalem a validar cada endpoint em Worker remoto.
- Foi criado um ambiente temporário de prévia Cloudflare para a revisão manual: D1 `tudocomecoudeumsim-qa-20261021`, bucket R2 `tudocomecoudeumsim-qa-20261021`, binding apenas em `env.preview`, migrations 0001–0020 aplicadas e registros fictícios preparados por `scripts/qa-preview-seed.sql`. Não inserir dados reais. Excluir esses dois recursos depois que o dono confirmar o fim dos testes.
- `public/verificar/index.html` é o índice responsivo das telas a conferir. A simulação sem login só é ativada com `?teste-local=1` no Vite local ou num subdomínio de prévia `*.tudocomecoudeumsim.pages.dev`; a API continua exigindo autenticação. O superadmin só ignora Cloudflare Access para servir a página estática dessa demonstração; `/api/superadmin/*` continua protegido. A simulação intercepta as chamadas no navegador, não persiste no D1. A base temporária serve para a próxima rodada de integração dos endpoints autenticados.
- A navegação visual foi exercitada em Chromium nas larguras 360, 768 e 1440 px. As abas de casal e superadmin renderizaram sem exceções JavaScript e sem rolagem horizontal. O teste encontrou e corrigiu dados de pagamento ausentes no fixture de despesas e rótulos abaixo de 14 px em grupos e superadmin. Testes de provedor, e-mail, envio para R2 no Cloudflare e todas as mutações ponta a ponta ainda dependem de validação autenticada específica.
- Lighthouse mobile local da página inicial em 21/10/2026: desempenho 99, acessibilidade 100, boas práticas 100 e SEO 100; FCP 1,4 s, LCP 2,0 s e TTI 2,0 s. O teste usa build local e não é PageSpeed público nem resultado do deploy do Cloudflare.

## 23. Acompanhamento do backlog do relatório — 05/11/2026

- O commit d74e430 contém as correções de interface e integridade registradas na seção 22. A árvore estava limpa após esse envio; a revisão posterior retirou do HTML público a foto genérica em og:image, removeu o preload antigo e apagou os quatro arquivos de banco sem uso.
- Validação local do estado revisado: pnpm run lint, pnpm test (277 casos), pnpm run build e git diff --check passaram.
- O diagnóstico de cadastro fornecido pelo dono indicou NOT NULL constraint failed: weddings.partner_one_name. A rota atual normaliza nomes opcionais ausentes para string vazia antes da inserção; tests/api-access.test.js cobre esse caso. Isso valida o código local, não confirma o Worker de produção.
- O seletor real de arquivos do navegador não foi exercitado. Os testes automatizados verificam upload válido, rejeições e falha de armazenamento, mas não substituem a seleção de um arquivo no navegador.
- A consulta de 05/11/2026 encontrou uma resposta sintética aprovada. O dono executou a exclusão do convidado gerado e da solicitação; a verificação pelo ID retornou nenhuma linha. O segundo nome de QA não apareceu na consulta. Isso não confirma que todos os registros de auditoria anteriores foram conciliados.
- Fotos próprias/autorizadas e capturas reais do convite ainda não foram fornecidas; o dono fará essa parte depois. Enquanto isso, as imagens de banco não são usadas e a metatag de imagem social fica ausente.
- O deploy é acionado pela integração Git do Cloudflare. Só confirmar publicação depois que o manifesto público mostrar o bundle do commit enviado; push aceito pelo Git não comprova deploy. Logs de build do Cloudflare não estão disponíveis nesta sessão.
- Em 05/11/2026, o cadastro foi dividido em três etapas, com retomada local sem guardar senha, endereço personalizado validado e exclusivo, preferências de presentes e seções selecionadas. O D1 salva esses campos na configuração JSON existente; não foi necessária migration.
- Em 05/11/2026, nomes, data, horário e endereço curto receberam área própria no painel. O slug deixa de ser recalculado silenciosamente pelo nome, e fica bloqueado depois da publicação para preservar links compartilhados. O perfil grava nomes opcionais como strings vazias para respeitar a restrição NOT NULL de `weddings.partner_one_name` e `weddings.partner_two_name`.
- Em 05/11/2026, o primeiro acesso do casal abre um tour com avançar, voltar, pular e concluir, reabrível pelo menu Ajuda. O estado de conclusão fica no navegador deste usuário.
- Os e-mails transacionais e os lembretes mensais de despesas usam um template responsivo compartilhado, com botão principal, link alternativo, aviso de expiração ou de pagamento direto e escape dos valores variáveis. A suíte verifica a estrutura e o escape.
- Validação local em 05/11/2026: `node --test tests/*.test.js` (281 casos), ESLint pelo binário local, build Vite e prerender passaram. `pnpm run lint/build` neste ambiente tenta instalar dependências e falha porque o pnpm bloqueia o script de `esbuild`; o uso dos binários já instalados contornou esse bloqueio sem alterar permissões.
- Permanecem pendentes a seleção real de fotos no navegador, fotos próprias/autorizadas e capturas do convite, testes autenticados em produção e revisão jurídica/operacional. A integração/publicação e o estado desses fluxos externos precisam ser verificados separadamente antes de declarar homologação integral.

## 23. Auditoria do painel — 05/11/2026

- Aplicadas as migrations 0021 a 0023 no D1 de produção (colunas `events.status` e `guest_rsvps.source`, tabela `signup_diagnostics`) após backup. Esta falta explicava erros de salvamento e carregamento. Próxima migration: `0024`.
- Eventos arquivados saem da prévia, da checagem de publicação e dos seletores de confirmação manual, permissões e equipe. Contadores mostram convites e pessoas separadamente.
- Editor: cartão Dados do casamento (nomes, data, horário), prévia ampliável em tela cheia, controles visuais de alinhamento e ponto focal da capa, catálogo de presentes com miniaturas, seletores sem identificadores internos, aviso de descrição acessível com ação para abrir o campo pendente.
- Cada tema tem 6 paletas próprias com contraste validado em teste; Rústico e Praia deixaram de compartilhar o mesmo par de fontes.
- Segurança: Content-Security-Policy, HSTS de um ano e isolamento de janela no middleware, com teste.
- Landing: o visual novo vale apenas a partir de 901 px; celular e tablet mantêm o desenho anterior aprovado pelo dono. O fundo floral da landing e do painel foi mantido por decisão do dono.
- Registros de teste da auditoria foram apagados do D1 de produção após backup; sem registros órfãos.
- Teste ponta a ponta executado em ambiente local (Worker real, D1 e R2 locais com todas as migrations, sessão semeada) cobrindo perfil, eventos, grupos, convidados, importação, RSVP manual, despesas, pagamentos, presentes, validação de Pix e links, upload, publicação, convite público, aprovação de confirmações e acompanhantes, padrinhos, equipe, isolamento entre casamentos e cabeçalhos de segurança. Teste de interface cobriu painel, prévia ampliada, dados do casamento, Pix e responsividade em 360, 390 e 768 px.
- Defeitos encontrados e corrigidos nesse teste: a aprovação ou recusa de confirmações de presença e de acompanhantes falhava (coluna inexistente em consulta e gravação do `guest_id` antes do convidado existir); evento arquivado era aceito em acesso de equipe e em autorização de convidado; lista de eventos estourava a largura a 768 px.
- Limites do teste local: login, cadastro e formulários públicos dependem de Turnstile real e de provedor de e-mail e não foram exercitados de ponta a ponta; o upload de vídeo, a importação de planilha pelo navegador e o envio de fotos por convidados não foram executados.

## 24. Redesenho aprovado: papelaria na vitrine, organização no painel — 06/11/2026

- O dono aprovou o estudo de redesenho: direção A (papelaria: papel quente, tinta, vinho como único acento, Cormorant Garamond nos títulos e DM Sans na interface) na landing e no convite, e direção C (abas no topo, tabela, uma ação principal por tela) no painel, com a paleta de A.
- Implementado em `src/redesign-landing.css` e `src/redesign-panel.css`. A aparência (papel, fontes, rótulos, botões, cartões planos) vale em todas as larguras e em landing, painel, cadastro, convidado, equipe, superadmin e ajuda; a composição (hero em duas colunas, abas no topo, linhas de convidados) vale só a partir de 901 px. O layout do celular e do tablet não foi alterado. O convite temático do casal e a tela de entrada da equipe (escura) ficam fora.
- Regras do novo visual: sem cartões coloridos como estrutura, sem rótulos acima de títulos, sem ícones decorativos em círculo, sem barra colorida lateral em item ativo, sem sombras decorativas, fundo de papel liso no desktop.
- O fundo de folhas saiu da interface do produto em todas as larguras e permanece no tema Floral do convite; a retirada segue o estudo aprovado e é reversível removendo os dois arquivos de estilo.
- Em 08/11/2026, foram escolhidas fotos do Pexels para a landing de marketing e a tela de acesso do painel dos noivos, com créditos aos fotógrafos. São imagens ilustrativas; a prévia real do convite continua sem foto até o casal escolher a própria.
- Em 08/11/2026, as fotos preenchem as molduras do convite; o casal pode escolher a área focal da capa separadamente para computador e celular.
- Pendente: revisar a capa e os temas do convite com a mesma disciplina.

## 25. Autorização do dono para testes ponta a ponta — 07/11/2026

- O dono, Henrique, autorizou expressamente que, em testes ponta a ponta de cadastro, a confirmação de e-mail de **contas de teste** seja feita diretamente no D1 de produção (marcar a conta como ativa, o vínculo como ativo e o desafio de verificação como consumido), usando qualquer e-mail de teste, em vez de depender do link recebido por e-mail.
- Escopo: apenas contas criadas para teste (por exemplo, e-mails com alias `+meualtar-e2e`), identificadas por id e e-mail na própria instrução SQL. Não vale para contas de casais reais, nem para apagar ou alterar dados de terceiros.
- Registrado a pedido do dono em 07/11/2026.

## 26. Decisão atual sobre presentes — 08/11/2026

- O dono definiu que todos os presentes são pagos via Pix diretamente aos noivos. A lista mantém seu layout com banner, atalhos, resumo e cartões; a mudança no convite é oferecer o carrinho e mostrar o Pix do casal ao final.
- O convidado escolhe itens, confere o total e faz a transferência no próprio banco. O site não abre loja, inicia ou confirma transferência, recebe ou movimenta dinheiro.
- A lista pública exige uma chave Pix ativa e publicada. O valor total e a chave são apresentados no convite, com cópia manual da chave e titular.
- Novos presentes são gravados como `pix_direct`. A API rejeita criação e edição com `store_link`, e respostas públicas não expõem URLs de loja. Registros antigos de loja podem ser editados/restaurados como Pix; nunca devem abrir redirecionamento externo.
- Esta decisão substitui as instruções anteriores que permitiam presentes por links de lojas. As anotações datadas permanecem como histórico, não como comportamento atual.

## 27. Layout no celular aprovado em 28/11/2026

- O dono aprovou a publicação do desenho para telas de até 700 px, concentrado em `src/mobile-visual.css` e no final de `src/landing-v2.css`. O computador mantém o desenho anterior.
- Prioridades no celular: pouca rolagem, escala única de títulos, textos, botões e campos, e a aparência da aba Presentes como referência para as demais abas do painel (faixa com foto, cartões brancos arredondados, botões verdes ou brancos).
- No painel, opções do editor e formulários secundários ficam em blocos recolhíveis, fotos deslizam na horizontal e os atalhos de Convidados e Eventos ficam ocultos.
- Na landing, o topo mostra somente Entrar; Criar meu site aparece no início e no fim da página.
- No convite, história e recado da capa usam a fonte de leitura; nomes e títulos mantêm a fonte do tema.

## 28. Layout do painel escolhido em 29/11/2026

- O dono pediu o layout parecido com as referências enviadas, mantendo as funções atuais, sem plano premium, taxa, extrato nem recursos novos de convidados ou presentes.
- O painel abre em Início, com foto, contagem regressiva, link e compartilhamento do convite e cartões de resumo. O menu fica no topo com ícone e nome.
- Em Personalizar, uma categoria por vez (fotos, temas e cores, capa, letras, textos, seções, detalhes e compartilhar) com a prévia ao lado no computador e abaixo no celular.
- Esta decisão substitui a abertura do painel em Personalizar registrada nas seções 16 e 22.

## 29. QR code impresso para fotos dos convidados, 29/11/2026

- O dono pediu um QR code que os noivos imprimem e deixam no casamento. O convidado abre `/fotos`, autoriza o envio, passa pelo Turnstile (ação `camera`) e envia fotos ao álbum privado do painel, sem convite individual. Nada é exibido publicamente.
- O código é um token aleatório no fragmento do endereço, guardado como hash e cifrado em `open_camera_links`. Gerar um novo invalida o anterior e as sessões abertas. Só funciona com a câmera ativada no convite publicado.
- Limites: o limite total do álbum escolhido pelo casal vale para os dois caminhos, 40 fotos por sessão de 24 horas e limite de abertura de sessões por rede.
- A arte impressa usa foto de capa, paleta e letras do convite publicado, em A5. O cartão do painel é compacto, com miniatura.
- Migration `0024_open_camera.sql`. A próxima deve usar o prefixo `0025`. Aplicar no D1 de produção antes de publicar o código.

## 30. Lista de presentes com listas prontas, 29/11/2026

- O dono pediu a lista no padrão das referências: listas prontas com capa, total e opção de adicionar tudo ou item a item, catálogo com busca, presente criado pelo casal e, no convite, cartões com Presentear, carrinho e no final somente o Pix do casal para copiar.
- Nenhum pagamento passa pela plataforma, conforme a seção 26. A cobrança continua adiada.
- Em 29/11/2026 o dono pediu fotos reais. As imagens em `public/images/presentes/` são CC0 ou de domínio público obtidas pela busca Openverse, ilustrativas, listadas em `src/gift-photos.js`. Presente criado pelo casal usa foto parecida ou a genérica; a foto enviada pelo casal tem prioridade.
- No convite a lista não tem ordenação; o carrinho e o Pix abrem em menu lateral.


## 31. Letra da mensagem aos convidados, 29/11/2026

- O dono pediu fonte e tamanho próprios para o recado da capa: `coverMessageFont` e `coverMessagePt` na configuração do site, opcionais, em listas fechadas. Vazio mantém a aparência do tema.

- Em 29/11/2026 o dono pediu mais presentes prontos: entraram listas de vasilhas e organização, eletrodomésticos, lavanderia, sala e decoração e a categoria Pessoais, com filtro de categoria no catálogo.

- Em 29/11/2026, a pedido do dono: no celular a galeria do convite tem duas fotos por linha, com toque para ampliar; formulários do convite usam escala própria de letras; traje, orientações e cardápio aparecem na seção de traje quando a programação dos eventos está desligada; carrinho e Pix abrem sobre a página inteira.

## 32. Foto de capa como fundo do painel, 29/11/2026

- O dono pediu a foto de capa do convite como plano de fundo do painel dos noivos, com um sombreado; no Início, onde ficava a foto, aparecem somente nomes e data. O enquadramento segue o escolhido para o convite. Sem foto de capa, o painel mantém o fundo anterior.

## 33. Convite no celular, 29/11/2026

- O dono pediu o convite no celular no nível dos melhores convites e autorizou publicar. Regras em `src/invite-mobile.css`: foto no alto sem texto sobre os rostos, nomes em uma linha, data, botão e depois o recado (com teto de tamanho no celular); seções centralizadas, cartões brancos para evento e formulários, traje e orientações em uma coluna, galeria com foto de destaque e pares.

## 34. Padrão de texto do painel, 29/11/2026

- Pedido do dono: títulos de cartão em DM Sans 18 px (16,5 px no celular), texto 14 px, campos e botões padronizados em `src/panel-type.css`. Com foto de fundo, as abas além do Início ficam sobre um painel claro para ler bem em qualquer foto.

## 35. QR code de entrada, 29/11/2026

- O QR individual abre `/passe#convite/<token>` no domínio principal: nome, situação da presença por evento, entrada já registrada e hora ao vivo. Equipe de entrada com sessão ativa registra a entrada ali; o leitor em `/equipe` continua sendo o caminho que impede duplicidade e funciona sem internet, e aceita os QR antigos.
- O convite individual de quem confirmou mostra o próprio QR no topo, inclusive para acompanhantes aprovados.

## 36. Resultado da leitura na entrada, 29/11/2026

- Pedido do dono: toda leitura ou registro manual abre uma tela cheia (verde libera, amarelo já entrou, vermelho não libera) com o nome, e só fecha no toque. O registro continua automático na leitura. Horários de entrada vêm do D1 em UTC e são exibidos no horário local por `src/checkin-time.js`.

## 37. Aba Convidados simplificada, 29/11/2026

- Pedido do dono: aba mais simples e autoexplicativa. Resumo no topo, seis áreas (Lista, Confirmações, Planilha, Padrinhos, Recados, Regras), uma por vez, cada uma com título e explicação curta, e botões com texto na lista. As funções permanecem as mesmas.

## 38. Acessos sem vencimento rápido, equipe compartilhada e presença, 29/11/2026

- Pedido do dono: o preparo do casamento pode levar anos. O link individual do convidado não vence; ver o convite no painel devolve o mesmo link e só gera outro com confirmação.
- O link da equipe não vence enquanto o acesso estiver ativo e, depois de ativado, continua abrindo a entrada por senha. O dono decidiu que várias pessoas da portaria usam o mesmo link e a mesma conta, em aparelhos diferentes; o registro de entrada passa a identificar a conta compartilhada, não a pessoa. Sessões de contas somente de equipe duram 30 dias. Convites de administrador, editor e leitor continuam com 7 dias.
- Painel do casal (Início e Confirmações) e área da equipe mostram quantos confirmaram, quantos chegaram, quantos faltam e entradas de última hora, atualizando sozinhos.

## 39. Tela do cerimonial e janela do convite, 29/11/2026

- Pedido do dono: a função Cerimonialista mostra somente os dias que faltam, quantos confirmaram, quantos chegaram e o download da planilha final (CSV com nomes, chegada e totais, sem contatos). Não lê QR code nem registra entradas, também no servidor. A função Segurança mantém o controle de entrada.
- O link individual do convidado abre em uma janela sobre a página, com o nome e o contato daquela pessoa. A aba Convidados usa uma única coluna em todas as suas áreas.

## 40. Aba Planilha é a planilha de presença, 29/11/2026

- Pedido do dono: em Convidados, a aba Planilha mostra e baixa a presença (confirmados, chegadas por QR code ou registro da portaria e entradas de última hora) para a contagem no fim da festa. A importação por arquivo passou para a área Lista.
- Convite de equipe para e-mail que já tem conta pede a senha dessa conta; as telas oferecem recuperação de senha.

## 41. Crédito oculto e preparação da conta real, 29/11/2026

- O dono decidiu manter o crédito "henriquesouzas.com" oculto nas páginas em que foi retirado em 07/11/2026. Esta decisão substitui, nessas páginas, a obrigação de rodapé das seções 2, 7.9 e 7.19. As páginas que já o mostram continuam assim.
- A pedido do dono, os acessos e casamentos de teste foram excluídos do D1 de produção, após cópia de segurança. Permanecem o casamento `melody-pedro-casamento` com a conta da noiva e a conta de superadmin.

## 42. Prévia ao compartilhar o convite, 29/11/2026

- Pedido do dono: o link de cada casal mostra nomes, data, horário e foto de capa publicados na prévia do WhatsApp. Vale para o subdomínio, para `/casamento/<endereço>` e para os links individuais, que passam a levar `?casamento=<endereço>` antes do código. Links antigos continuam funcionando com a prévia genérica.
- O subdomínio depende do Worker, publicado manualmente com autorização.

## 43. Excluir foto em uso, 29/11/2026

- Pedido do dono: excluir uma foto em uso a retira, depois da confirmação, do rascunho e do convite publicado, sem publicar as demais mudanças do rascunho. A confirmação informa onde a foto aparece.

## 44. Alinhamento do texto na capa, 29/11/2026

- A posição horizontal do texto da capa segue o alinhamento escolhido pelo casal. Nenhum tema desloca o texto para o lado quando o alinhamento é Centro ou Esquerda.
- Pedido do dono: alinhamento e posição do texto valem em todos os temas e composições, no site, no convite individual e na prévia. Regras em `src/cover-controls.css`. No celular, Acima coloca o texto antes da foto; Meio, logo abaixo sobre o degradê; Abaixo, totalmente depois da foto.

## 45. Barra única no painel, 29/11/2026

- Pedido do dono: o painel do casal tem uma só barra, com a logo pequena à esquerda, as áreas no meio e uma engrenagem à direita com Ajuda, Tour do painel, Editar site, Ver convite publicado e Sair. No celular, logo e engrenagem ficam acima das áreas.

## 46. Telas em telefone, tablet e computador, 29/11/2026

- Pedido do dono: o site se ajusta a Android, iPhone, tablet e computador. Regras em `src/responsive.css`: campos com 16 px em telas de toque para o iPhone não ampliar a página, textos pequenos legíveis, botões com altura de toque, barra do painel antes do nome do casal e resumo de convidados em duas colunas em telas muito estreitas.

## 47. Barra fixa no painel, 29/11/2026

- Pedido do dono: a barra do painel fica parada no alto, no mesmo lugar em todas as áreas, e cada área abre do topo. Em telas de até 700 px de largura e menos de 500 px de altura, a barra rola com a página para não cobrir o conteúdo. Entre os nomes do casal e a data, no Início, há um espaço maior.

## 48. Nova página inicial em avaliação, 29/11/2026

- Pedido do dono: página inicial mais visual, sem aparência genérica, com casar.com e o painel do casal como referências, imagens reais do convite de Melody e Pedro e do painel, e contato de Henrique Souza no rodapé.
- As imagens em `public/images/vitrine/` foram capturadas em ambiente local com o conteúdo publicado do casal, chave Pix, convidados e valores fictícios. Temas de exemplo usam nomes e foto ilustrativa.
- Enviada somente à branch de prévia. Publicar depois da aprovação do dono, que deve confirmar a autorização do casal para uso do nome e das fotos.
- Pedido do dono: a vitrine não mostra data, horário nem local reais do casamento; usa valores de exemplo.

## 49. Capa igual em todos os aparelhos, barra do convite e cadastro, 29/11/2026

- Pedido do dono: a capa "Sobre a foto" segue no celular o mesmo alinhamento e a mesma posição escolhidos, com o texto sobre a foto. Esta decisão substitui, nessa composição, a regra das seções 33 e 44 de texto fora da foto no celular. As composições lado a lado e editorial continuam empilhadas.
- A barra do convite, a partir de 901 px, mostra o nome do casal no alto e os itens em uma linha cada, sem quebrar o texto.
- As seções do convite mantêm largura de leitura em telas largas.
- O cadastro usa foto real com crédito, em duas colunas no computador.

## 50. Vitrine com casal de exemplo e entrada do painel, 29/11/2026

- Pedido do dono: a página inicial não usa fotos nem nomes de casais reais. As imagens da vitrine usam o casal de exemplo Lívia e Caio, fotos ilustrativas do acervo com crédito e os textos do convite. Esta decisão substitui o uso de imagens de Melody e Pedro da seção 48.
- A entrada do painel segue o mesmo layout do cadastro e não mostra aviso de sessão expirada a quem apenas abriu a página.
