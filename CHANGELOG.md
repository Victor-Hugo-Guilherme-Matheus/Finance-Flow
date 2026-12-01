# Changelog

Todas as mudanças relevantes do FinanceFlow ficam registradas aqui.
O projeto segue o [versionamento semântico](https://semver.org/lang/pt-BR/): `MAIOR.MENOR.CORREÇÃO`.

A versão exibida no app (Perfil, rodapé) vem do campo `version` do `package.json`.

## [1.3.1] - 2026-12-01

### Corrigido
- Nome, descrição e observações com tamanho limitado ao que o banco aceita (100, 300 e 1000 caracteres).
  Antes, um texto maior era recusado pelo servidor e, sem internet, o lançamento sumia ao sincronizar.
- Mensagem clara quando um lançamento não é salvo, também no lançamento rápido e na lista de compras.
- Meta criada ou editada com o valor já no alvo passa a ficar em "Concluídas", e não mais em "Ativas" com mais de 100%.
- Resumo das metas e "Progresso médio" do Perfil não passam mais de 100% por meta.
- Cartão de Conquistas não mostra mais um texto fixo sobre a reserva de emergência.
- Datas do histórico não caem mais no dia seguinte para registros feitos à noite.
- Meta com prazo vencido mostra "Prazo encerrado" em vez de "0 dias restantes".
- Busca encontra pelo nome da categoria ("alimentação") e ignora acentos ("farmacia").
- Busca sem resultado mostra "Tente outra palavra ou limpe os filtros".
- Datas, rótulos "(opcional)", mensagens de erro, conversor de moedas e conquistas traduzidos no inglês.
- Sinal de menos tipográfico (−) também no detalhe da transação.

## [1.3.0] - 2026-12-01

### Adicionado
- Lançamento rápido no botão "+": valor e categoria em botões com ícone, e pronto. Nome, data
  (hoje) e forma de pagamento (a última usada) já vêm preenchidos; "Mais detalhes" abre o
  formulário completo com o que foi digitado.
- Atalhos "Usados com frequência": um toque preenche nome, categoria, tipo e valor a partir do histórico.
- Autocompletar pelo histórico no nome da transação, completando categoria e forma de pagamento.
- Lista de compras: valor de cada item (nome opcional) com o total na hora. A lista fica salva no
  aparelho, inclusive sem internet, e vira uma única despesa ao finalizar, com os itens nas observações.
- Aviso "Compra em andamento" para voltar à lista com um toque.

## [1.2.1] - 2026-12-01

### Corrigido
- Botão "EN" do seletor de idioma aparecia cortado no Perfil.

### Alterado
- README com as telas do novo visual, captura no computador e seção de identidade visual.

## [1.2.0] - 2026-12-01

Redesign visual e nova identidade. Nenhuma regra de negócio, dado ou integração mudou.

### Adicionado
- Nova logo: duas letras "f" ligadas por um único traço. Aplicada no ícone do app, no favicon,
  na abertura, no login, na barra lateral e no rodapé do Perfil.
- Layout para computador (a partir de 1024px): barra lateral de navegação e telas em duas colunas.
- Total de receitas e despesas da lista filtrada em Transações.
- Orientação de primeiro uso no Início para contas sem lançamentos.

### Alterado
- Tipografia: Inter para textos e valores, Manrope para títulos e marca (no lugar da Onest).
- Paleta mantida, com contraste corrigido: botões e textos em teal passam de 4,5:1.
  Receita, despesa e alerta ganharam cores próprias, e as categorias, uma escala que não se confunde com elas.
- Fim dos degradês em botões, avatar e barras; superfícies sólidas com borda.
- Início: saldo em destaque sobre o fundo, receitas e despesas do mês logo abaixo e um único
  cartão de gráficos com abas (Resultado, Fluxo e Categorias).
- Botão "+" de nova transação no centro da barra de navegação.
- Metas: ícones em traço no lugar de emojis, uma ação principal e as demais no menu "⋯".
- Conquistas com ícones em traço.
- Perfil organizado em seções (Preferências, Conta, Ferramentas, Notificações e ajuda).
- Formulários abrem como folha no celular e como janela centralizada no computador.
- Abertura mais curta: o símbolo se desenha e o app segue assim que a sessão carrega.
- Botão de login com Apple oculto até o provedor ser configurado.

### Removido
- Curva de saldo fictícia exibida no cartão de saldo quando não havia histórico.
- Componentes de interface sem uso (`components/ui`) e a tela `LoginScreen` antiga.

## [1.1.1] - 2026-12-01

### Corrigido
- Login com Google no celular e no app instalado: agora entra por redirecionamento, em vez de
  pop-up, que fechava sem devolver a conta e deixava a pessoa na tela de login.
- Erros no login com Google passam a aparecer na tela, em vez de a tela simplesmente voltar.

## [1.1.0] - 2026-12-01

### Adicionado
- Login com Google.
- App instalável (PWA): ícone na tela inicial, abertura em tela cheia e funcionamento sem internet.
- Modo offline com cache local do Firestore: lançamentos feitos sem conexão são enviados quando ela volta.
- Aviso de nova versão disponível, com botão para atualizar.
- Campo de valor com "R$" fixo e teclado numérico no celular.

### Alterado
- Porcentagens no formato do idioma escolhido (por exemplo, "12,5%" em português).
- Ícones dos estados vazios (gráficos, transações e metas) mais claros.
- Resumo do perfil com números do mesmo tamanho; valores grandes aparecem abreviados.
- README reorganizado.

### Corrigido
- Login com Google que, em alguns celulares, voltava para a tela de login.
- Foto de perfil que não aparecia no avatar da tela inicial.
- Versão antiga do app que continuava aberta no navegador depois de uma atualização.
- E-mail longo saindo do cartão no perfil.

### Removido
- Selo "Membro Premium" e contador fixo de notificações, que não correspondiam a funções reais.

## [1.0.0]

Primeira versão: dashboard, transações, metas com conquistas, conversor de moedas,
exportação em CSV e PDF, perfil, tema claro e escuro, e idiomas português e inglês.
