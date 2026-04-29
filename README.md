# Rastreador Termux - Sistema de Rastreamento de Dispositivos Android em Tempo Real

Um sistema completo de rastreamento de dispositivos Android em tempo real, com painel web técnico inspirado em plantas matemáticas, script Termux autossuficiente e histórico de localizações.

## 🎯 Funcionalidades

- **Rastreamento em Tempo Real**: Localização GPS precisa com atualização contínua
- **Painel Web Interativo**: Mapa com marcadores, histórico de localizações e alertas
- **Script Termux Autossuficiente**: Captura GPS e envia dados periodicamente
- **Histórico Completo**: Todas as coordenadas armazenadas com timestamp
- **Autenticação Segura**: OAuth Manus + tokens únicos por dispositivo
- **Exportação de Trajetos**: CSV, JSON e GeoJSON para análise posterior
- **Design Técnico**: Inspirado em plantas matemáticas com grid fino e elementos geométricos

## 🚀 Início Rápido

### 1. Configuração do Painel Web

O painel web já está pronto para uso. Acesse a URL do projeto para começar.

### 2. Registrar um Novo Dispositivo

1. Faça login no painel web
2. Clique em "Novo Dispositivo"
3. Digite um nome para o dispositivo (ex: "Meu iPhone")
4. Copie o **Device Token** gerado

### 3. Configurar o Script Termux

#### Pré-requisitos

- Termux instalado no Android
- Conexão com a internet
- Python 3 instalado

#### Instalação

1. Abra o Termux
2. Clone ou baixe este repositório
3. Execute o script de setup:

```bash
bash scripts/setup-termux.sh <device_token> <server_url> [intervalo_segundos]
```

**Exemplo:**

```bash
bash scripts/setup-termux.sh abc123def456xyz https://seu-rastreador.manus.space 30
```

#### Iniciar o Rastreamento

Após a instalação, inicie o rastreador:

```bash
bash ~/.termux-tracker/start-tracker.sh <device_token> <server_url> [intervalo]
```

#### Parar o Rastreamento

```bash
bash ~/.termux-tracker/stop-tracker.sh
```

#### Visualizar Logs

```bash
tail -f ~/.termux-tracker.log
```

### 4. Visualizar Localizações

1. Volte ao painel web
2. Clique no dispositivo na lista
3. Veja o mapa com a localização atual
4. Acesse a aba "Histórico" para ver todas as localizações
5. Acesse a aba "Alertas" para ver eventos

## 📊 Exportação de Dados

### Via Painel Web

1. Abra um dispositivo
2. Vá para a aba "Histórico"
3. Clique em "Exportar" e escolha o formato:
   - **CSV**: Para planilhas (Excel, Google Sheets)
   - **JSON**: Para análise programática
   - **GeoJSON**: Para visualização em mapas

### Formatos Suportados

**CSV**
```
latitude,longitude,accuracy,altitude,speed,bearing,timestamp
-23.550520,"-46.633309",15.5,800.0,0.0,0.0,"2026-04-29T21:30:00Z"
```

**JSON**
```json
{
  "deviceId": 1,
  "exportedAt": "2026-04-29T21:30:00Z",
  "locationCount": 100,
  "locations": [
    {
      "latitude": -23.550520,
      "longitude": -46.633309,
      "accuracy": 15.5,
      "altitude": 800.0,
      "speed": 0.0,
      "bearing": 0.0,
      "timestamp": "2026-04-29T21:30:00Z"
    }
  ]
}
```

**GeoJSON**
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-46.633309, -23.550520]
      },
      "properties": {
        "accuracy": 15.5,
        "altitude": 800.0,
        "timestamp": "2026-04-29T21:30:00Z"
      }
    }
  ]
}
```

## 🔒 Segurança

- **Autenticação OAuth**: Apenas o dono pode acessar seus dispositivos
- **Device Token**: Token único de 64 caracteres por dispositivo
- **HTTPS**: Todas as comunicações são criptografadas
- **Validação**: Cada localização é validada antes de ser armazenada

## 📱 API Endpoints

### Criar Dispositivo

```bash
POST /api/trpc/device.create
{
  "deviceName": "Meu Dispositivo"
}
```

### Listar Dispositivos

```bash
GET /api/trpc/device.list
```

### Enviar Localização (Termux)

```bash
POST /api/trpc/location.report
{
  "deviceToken": "abc123...",
  "latitude": "-23.550520",
  "longitude": "-46.633309",
  "accuracy": "15.5",
  "altitude": "800.0",
  "speed": "0.0",
  "bearing": "0.0"
}
```

### Obter Histórico

```bash
GET /api/trpc/location.history?deviceId=1&limit=100&offset=0
```

### Obter Última Localização

```bash
GET /api/trpc/location.latest?deviceId=1
```

### Obter Alertas

```bash
GET /api/trpc/location.alerts?deviceId=1&limit=50
```

### Exportar Trajeto

```bash
GET /api/trpc/location.export?deviceId=1&format=csv&limit=10000
```

## 🗄️ Banco de Dados

### Tabelas

**devices**
- `id`: ID único
- `userId`: ID do proprietário
- `deviceToken`: Token único para autenticação
- `deviceName`: Nome do dispositivo
- `isActive`: Status ativo/inativo
- `lastLocationUpdate`: Última atualização de localização
- `createdAt`, `updatedAt`: Timestamps

**locations**
- `id`: ID único
- `deviceId`: ID do dispositivo
- `latitude`: Latitude (decimal)
- `longitude`: Longitude (decimal)
- `accuracy`: Precisão em metros
- `altitude`: Altitude em metros
- `speed`: Velocidade em m/s
- `bearing`: Direção em graus
- `timestamp`: Hora da localização
- `createdAt`: Hora do registro

**location_alerts**
- `id`: ID único
- `deviceId`: ID do dispositivo
- `alertType`: Tipo de alerta (device_online, device_offline, unusual_movement, manual_alert)
- `message`: Mensagem do alerta
- `previousLatitude`, `previousLongitude`: Localização anterior
- `currentLatitude`, `currentLongitude`: Localização atual
- `distanceKm`: Distância entre localizações
- `isNotified`: Se o alerta foi notificado
- `createdAt`: Hora do alerta

## 🎨 Design Visual

O painel web segue uma estética técnica inspirada em plantas matemáticas:

- **Fundo**: Branco com grid fino em ciano pastel
- **Tipografia**: Títulos em sans-serif preta pesada, labels em monoespaçado
- **Cores**: Ciano pastel (#00FFFF com 5% opacidade) e rosa suave
- **Elementos**: Wireframes geométricos delicados
- **Atmosfera**: Precisa, orientada a dados, adequada para temas algorítmicos

## 🛠️ Desenvolvimento

### Estrutura do Projeto

```
rastreador-termux-web/
├── client/              # Frontend React
│   ├── src/
│   │   ├── pages/      # Páginas (Home, Dashboard, Tracker)
│   │   ├── components/ # Componentes reutilizáveis
│   │   └── App.tsx     # Roteamento
│   └── index.html
├── server/             # Backend Express + tRPC
│   ├── routers.ts      # Procedimentos tRPC
│   ├── db.ts           # Queries do banco de dados
│   └── export.ts       # Funções de exportação
├── scripts/            # Scripts Termux
│   ├── termux-tracker.py
│   └── setup-termux.sh
├── drizzle/            # Migrações de banco de dados
└── README.md
```

### Executar Localmente

```bash
# Instalar dependências
pnpm install

# Executar em desenvolvimento
pnpm dev

# Executar testes
pnpm test

# Build para produção
pnpm build
```

## 📝 Testes

```bash
# Executar todos os testes
pnpm test

# Executar com watch
pnpm test -- --watch

# Executar teste específico
pnpm test device.create
```

## 🐛 Troubleshooting

### Script Termux não envia localização

1. Verifique se o Device Token está correto
2. Verifique a URL do servidor
3. Verifique os logs: `tail -f ~/.termux-tracker.log`
4. Teste a conexão: `curl https://seu-servidor.com`

### Localização não aparece no mapa

1. Verifique se o dispositivo tem GPS ativado
2. Aguarde alguns minutos para a primeira localização
3. Verifique se o script Termux está rodando
4. Verifique os logs do servidor

### Erro de autenticação

1. Verifique se está logado no painel web
2. Verifique se o Device Token é válido
3. Tente criar um novo dispositivo

## 📄 Licença

MIT

## 👨‍💻 Autor

Desenvolvido com ❤️ usando Manus AI

## 📞 Suporte

Para reportar bugs ou sugerir melhorias, abra uma issue no GitHub.

---

**Nota**: Este é um sistema de rastreamento pessoal. Use responsavelmente e respeite a privacidade das pessoas.
