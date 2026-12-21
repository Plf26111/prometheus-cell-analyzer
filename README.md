# PROMETHEUS Cell Analyzer

Analisador experimental de células com ESP32 e interface web local. A primeira versão funciona **somente em simulação**; não conecte uma bateria ou carga física.

## Uso no Mac ou PC
Requer Node.js 20.19+ e npm.
```sh
git clone https://github.com/Plf26111/prometheus-cell-analyzer.git
cd prometheus-cell-analyzer/web
npm install
npm run dev
```
Abra o endereço exibido pelo Vite. `npm test` executa testes do simulador; `npm run build` verifica tipos e gera arquivos estáticos.

## Firmware experimental
Instale PlatformIO e execute `cd firmware && pio run`. Configure credenciais locais somente no dispositivo (não comite senhas). Leia os documentos antes de avançar.

- [Arquitetura](docs/ARCHITECTURE.md)
- [Protocolo](docs/PROTOCOL.md)
- [Projeto eletrônico preliminar e orçamento](docs/HARDWARE.md)
- [Critérios de segurança](docs/SAFETY.md)
- [Instruções para Codex](AGENTS.md)

P0 documentado; P1 protótipo em simulação; P2 estudo preliminar, não liberado para montagem.
