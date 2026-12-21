# PROMETHEUS Cell Analyzer

Analisador experimental de células com ESP32 e interface web local. A primeira versão funciona **somente em simulação**; não conecte uma bateria ou carga física.

## Uso no Mac ou PC
Requer Node.js 20.19+ e npm.
```sh
git clone https://github.com/Plf26111/prometheus-cell-analyzer.git
cd prometheus-cell-analyzer/web
npm ci
npm run dev
```
Abra o endereço exibido pelo Vite. `npm test` executa testes do simulador; `npm run build` verifica tipos e gera arquivos estáticos.

## Firmware experimental
Instale PlatformIO e execute `cd firmware && pio run`. A P1 mantém a rede do ESP32 desativada mesmo com credenciais locais. Leia os documentos antes de avançar.

- [Arquitetura](docs/ARCHITECTURE.md)
- [Protocolo](docs/PROTOCOL.md)
- [Projeto eletrônico preliminar e orçamento](docs/HARDWARE.md)
- [Critérios de segurança](docs/SAFETY.md)
- [Instruções para Codex](AGENTS.md)

P0 documentado; P1 protótipo em simulação; P2 estudo preliminar, não liberado para montagem.

## Verificação da P1

Em `web`, use `npm ci`, `npm test` e `npm run build`. Com `npm run dev`, escolha Iniciar e observe PRECHECK por um ciclo, seguido de RUNNING. Use Simular falha e confira a interrupção e o registro FAULT no histórico. Reconhecer falha retorna a IDLE. Só um novo comando Iniciar abre outro ensaio. Reset descarta o ensaio ativo. O histórico e o CSV contêm resumos finais do simulador do navegador.

### Resultados de 20/12/2026

- Node 26.15.1, instalação limpa com npm ci. O npm audit apontou um pacote com severidade crítica. Após atualizar Vite de 6.3.5 para 6.4.6 e fixar o lockfile, retornou zero vulnerabilidades conhecidas.
- npm test passou em 7 de 7 testes, incluindo uma verificação estática do bloqueio de rede. TypeScript e Vite geraram web/dist.
- Chrome 159 via Playwright em localhost, build de produção e relógio virtual a 300×. Verificados PRECHECK, RUNNING, bloqueio em FAULT, reconhecimento, reset sem retomada, parada e conclusão. Após recarregar em IDLE, o histórico manteve três registros e o CSV marcou todos com simulated=true. Nenhuma exceção de página.
- PlatformIO 6.2.0 compilou esp32dev com espressif32 6.10.0. Sem gravação, execução em placa ou ensaio elétrico.
- Triagem manual de avisos públicos para Arduino-ESP32 2.0.17, ESP-IDF 4.4.7 e [WebSockets 2.6.1](https://github.com/Links2004/arduinoWebSockets/security/advisories). A versão do core está nas faixas de [serveStatic](https://github.com/espressif/arduino-esp32/security/advisories/GHSA-vqp8-ppw3-8mc7) e [multipart](https://github.com/espressif/arduino-esp32/security/advisories/GHSA-8cmm-3887-r32j). O bloqueio de rede reduz exposição. As dependências do firmware ainda precisam de atualização e nova revisão antes de ativar serviços. A triagem não cobre toda a cadeia de ferramentas.
