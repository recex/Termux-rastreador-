# Guia de Configuração - Rastreador Termux

Este guia fornece instruções passo a passo para configurar o Rastreador Termux em seu ambiente.

## Pré-requisitos

- Node.js 22+ e pnpm 10+
- MySQL/TiDB para banco de dados
- Termux instalado no dispositivo Android (para rastreamento)
- Python 3 no Termux

## 1. Configuração do Banco de Dados

O banco de dados é gerenciado automaticamente pelo Manus. Nenhuma configuração manual é necessária.

### Verificar Conexão

```bash
# O servidor Express se conectará automaticamente ao banco de dados
# Se houver erro de conexão, verifique a variável DATABASE_URL
```

## 2. Variáveis de Ambiente

As seguintes variáveis de ambiente são automaticamente injetadas pelo Manus:

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | String de conexão do banco de dados |
| `JWT_SECRET` | Segredo para assinar cookies de sessão |
| `VITE_APP_ID` | ID da aplicação OAuth Manus |
| `OAUTH_SERVER_URL` | URL do servidor OAuth Manus |
| `VITE_OAUTH_PORTAL_URL` | URL do portal de login OAuth |
| `OWNER_OPEN_ID` | ID único do proprietário |
| `OWNER_NAME` | Nome do proprietário |
| `BUILT_IN_FORGE_API_URL` | URL da API Manus |
| `BUILT_IN_FORGE_API_KEY` | Chave de API para backend |
| `VITE_FRONTEND_FORGE_API_KEY` | Chave de API para frontend |
| `VITE_FRONTEND_FORGE_API_URL` | URL da API para frontend |
| `VITE_APP_TITLE` | Título da aplicação |
| `VITE_APP_LOGO` | URL do logo da aplicação |

## 3. Instalação Local

```bash
# Instalar dependências
pnpm install

# Gerar migrações de banco de dados
pnpm drizzle-kit generate

# Executar em desenvolvimento
pnpm dev

# Executar testes
pnpm test

# Build para produção
pnpm build

# Iniciar em produção
pnpm start
```

## 4. Configuração do Termux

### Instalação do Script

1. No Termux, execute:

```bash
# Baixar o script
curl -O https://seu-repositorio.com/scripts/setup-termux.sh

# Executar setup
bash setup-termux.sh <device_token> <server_url> [intervalo]
```

**Exemplo:**

```bash
bash setup-termux.sh abc123def456xyz https://seu-rastreador.manus.space 30
```

### Permissões Necessárias

O Termux precisa de permissões para acessar o GPS:

```bash
# Permitir acesso ao GPS
termux-setup-storage

# Verificar se a permissão foi concedida
termux-location
```

### Iniciar Rastreamento

```bash
# Iniciar em background
bash ~/.termux-tracker/start-tracker.sh <device_token> <server_url> [intervalo]

# Parar rastreamento
bash ~/.termux-tracker/stop-tracker.sh

# Ver logs
tail -f ~/.termux-tracker.log
```

### Iniciar Automaticamente ao Ligar

Adicione ao `.bashrc` do Termux:

```bash
# ~/.bashrc
bash ~/.termux-tracker/start-tracker.sh <device_token> <server_url> 30
```

## 5. Estrutura do Projeto

```
rastreador-termux-web/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/         # Páginas
│   │   ├── components/    # Componentes
│   │   └── App.tsx        # Roteamento
│   └── index.html
├── server/                # Backend Express + tRPC
│   ├── routers.ts         # Procedimentos tRPC
│   ├── db.ts              # Queries
│   ├── export.ts          # Exportação
│   └── *.test.ts          # Testes
├── scripts/               # Scripts Termux
│   ├── termux-tracker.py
│   └── setup-termux.sh
├── drizzle/               # Schema e migrações
├── README.md              # Documentação
├── SETUP.md               # Este arquivo
└── todo.md                # Tarefas
```

## 6. Troubleshooting

### Erro de Conexão ao Banco de Dados

```bash
# Verificar se a variável DATABASE_URL está correta
echo $DATABASE_URL

# Testar conexão
mysql -u user -p -h host -D database_name
```

### Script Termux não envia localização

1. Verificar Device Token:
   ```bash
   cat ~/.termux-tracker.log
   ```

2. Verificar permissões de GPS:
   ```bash
   termux-location
   ```

3. Verificar conectividade:
   ```bash
   curl https://seu-servidor.com
   ```

### Erro de Autenticação OAuth

1. Verificar se está logado no painel web
2. Limpar cookies do navegador
3. Fazer login novamente

## 7. Desenvolvimento

### Adicionar Nova Funcionalidade

1. Atualizar schema em `drizzle/schema.ts`
2. Gerar migration: `pnpm drizzle-kit generate`
3. Adicionar query helper em `server/db.ts`
4. Adicionar procedimento em `server/routers.ts`
5. Criar UI em `client/src/pages/`
6. Adicionar testes em `server/*.test.ts`

### Executar Testes

```bash
# Todos os testes
pnpm test

# Com watch
pnpm test -- --watch

# Teste específico
pnpm test device.create
```

### Verificar TypeScript

```bash
pnpm check
```

### Formatar Código

```bash
pnpm format
```

## 8. Deployment

### Preparar para Deploy

```bash
# Criar checkpoint
# (via UI do Manus)

# Build
pnpm build

# Testar build localmente
pnpm start
```

### Publicar

1. Clique em "Publish" no painel do Manus
2. Aguarde o deployment
3. Acesse a URL do projeto

## 9. Monitoramento

### Logs do Servidor

```bash
# Ver logs recentes
tail -f .manus-logs/devserver.log

# Ver logs de rede
tail -f .manus-logs/networkRequests.log

# Ver logs do console
tail -f .manus-logs/browserConsole.log
```

### Verificar Status

```bash
# Verificar se o servidor está rodando
curl http://localhost:3000

# Verificar banco de dados
mysql -u user -p -h host -e "SELECT COUNT(*) FROM devices;"
```

## 10. Segurança

### Boas Práticas

- Nunca commit `.env` ou secrets
- Use HTTPS em produção
- Regenere tokens regularmente
- Monitore logs de acesso
- Faça backup do banco de dados

### Rate Limiting

O endpoint de recebimento de GPS (`location.report`) deve ter rate limiting:

```bash
# Máximo de 1 requisição por segundo por dispositivo
# Implementar via middleware Express
```

## Suporte

Para dúvidas ou problemas, consulte:

- [README.md](README.md) - Documentação geral
- [API Endpoints](README.md#-api-endpoints) - Referência de API
- Issues no GitHub

---

**Última atualização**: 2026-04-29
