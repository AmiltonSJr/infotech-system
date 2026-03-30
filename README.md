## Novo: Sistema de Login

O sistema agora possui autenticação:

- **Tela de Login**: `login.html`
- **Credenciais padrão**: 
  - Usuário: `admin` | Senha: `admin123`
  - Usuário: `vendedor` | Senha: `venda123`
- **Segurança**: Sessão armazenada em LocalStorage (lembrar-me) ou SessionStorage
- **Proteção**: Todas as páginas internas verificam autenticação automaticamente

### Fluxo de Acesso
1. Usuário acessa `login.html`
2. Após login bem-sucedido, redirecionado para `index.html`
3. Sessão persistente (se "lembrar-me" marcado)
4. Botão "Sair" disponível em todas as páginas internas