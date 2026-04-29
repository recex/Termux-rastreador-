# Rastreador Termux - TODO

## Banco de Dados e API
- [x] Criar tabela `devices` com campos: id, userId, deviceToken, deviceName, createdAt, updatedAt
- [x] Criar tabela `locations` com campos: id, deviceId, latitude, longitude, accuracy, timestamp, createdAt
- [x] Criar tabela `location_alerts` com campos: id, deviceId, alertType, message, createdAt
- [x] Implementar endpoint POST `/api/trpc/location.report` para receber coordenadas do Termux
- [x] Implementar endpoint GET `/api/trpc/device.list` para listar dispositivos do usuário
- [x] Implementar endpoint POST `/api/trpc/device.create` para registrar novo dispositivo
- [x] Implementar endpoint GET `/api/trpc/location.history` para obter histórico de localizações
- [ ] Implementar endpoint POST `/api/trpc/location.export` para exportar trajeto em CSV/JSON

## Autenticação e Segurança
- [x] Gerar token único de dispositivo (deviceToken) na criação
- [x] Validar deviceToken em endpoint de recebimento de localização
- [x] Proteger endpoints com autenticação OAuth (apenas dono)
- [ ] Implementar rate limiting para endpoint de recebimento de GPS

## Painel Web - Estrutura
- [x] Criar página de Dashboard com layout técnico
- [x] Criar página de Dispositivos (listar, criar, editar)
- [x] Criar página de Mapa com visualização de localização em tempo real
- [x] Criar página de Histórico com tabela de localizações
- [ ] Criar página de Exportação de trajetos

## Design Visual - Plantas Matemáticas
- [x] Implementar background com grid fino e fórmulas decorativas
- [ ] Criar componentes com wireframe em ciano pastel e rosa suave (cards, borders)
- [ ] Definir tipografia: títulos sans-serif preta + labels monoespaçados
- [ ] Adicionar diagramas geométricos delicados como elementos visuais (polyline, markers)
- [x] Implementar tema claro com branco como fundo principal

## Mapa Interativo
- [x] Integrar Google Maps com componente Map.tsx
- [x] Exibir marcador da localização atual do dispositivo
- [x] Desenhar trilha/rota com polyline mostrando caminho percorrido
- [x] Implementar atualização em tempo real (WebSocket ou polling)
- [x] Adicionar zoom automático para localização atual
- [x] Mostrar informações de precisão (accuracy) do GPS

## Script Termux
- [x] Criar script Python para captura de GPS via termux-api
- [x] Implementar envio periódico de coordenadas (a cada 30s/1min)
- [x] Adicionar suporte a execução em background com `nohup`
- [x] Implementar retry logic para falhas de conexão
- [x] Criar script de instalação/setup para Termux
- [x] Adicionar logging local para debug

## Notificações
- [x] Implementar notificação ao dono quando dispositivo começa a enviar localização
- [ ] Detectar mudanças bruscas de localização (saltos > X km)
- [ ] Enviar alerta quando mudança brusca é detectada
- [ ] Implementar notificação quando rastreamento é interrompido
- [ ] Usar sistema de notificações built-in do Manus

## Exportação de Trajeto
- [x] Implementar exportação em CSV (lat, lon, timestamp, accuracy)
- [x] Implementar exportação em JSON
- [x] Implementar exportação em GeoJSON
- [ ] Adicionar opção de filtro por data/hora
- [x] Gerar arquivo para download

## Documentação e GitHub
- [x] Criar README.md com instruções de instalação
- [x] Documentar setup do Termux
- [x] Criar guia de configuração do painel
- [x] Adicionar exemplos de uso da API
- [ ] Preparar repositório para publicação no GitHub
- [x] Criar arquivo de configuração de variáveis de ambiente (SETUP.md)

## Testes
- [x] Testar endpoint de recebimento de GPS
- [x] Testar autenticação de dispositivo
- [x] Testar listagem de dispositivos
- [x] Testar histórico de localizações
- [x] Testar exportação de trajeto
- [ ] Testar notificações

## Deploy e Publicação
- [x] Criar checkpoint final
- [ ] Publicar no Manus (aguardando correção de erros TypeScript)
- [ ] Exportar código para GitHub
