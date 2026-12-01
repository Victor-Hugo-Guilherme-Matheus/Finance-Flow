# Changelog

Todas as mudanças relevantes do FinanceFlow ficam registradas aqui.
O projeto segue o [versionamento semântico](https://semver.org/lang/pt-BR/): `MAIOR.MENOR.CORREÇÃO`.

A versão exibida no app (Perfil, rodapé) vem do campo `version` do `package.json`.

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
