# PROMETHEUS Cell Analyzer

Analisador experimental de células com ESP32 e interface web local. A primeira versão funciona **somente em simulação**; não conecte uma bateria ou carga física.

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

## P2 em revisão

Veja a [lista preliminar, critérios técnicos e orçamento](docs/P2.md). A viabilidade de R$ 100 permanece em aberto. Compra e montagem aguardam revisão técnica.

## PROMETHEUS Lite • Uno e USB

A variante Lite usa o computador para servir a interface e interpretar a serial. A demonstração não requer placa. Na raiz do projeto, com Node, Python 3.9+ e PlatformIO disponíveis, execute em macOS ou Linux:

```sh
(cd web && npm ci && npm test && npm run build)
pio run -d firmware -e uno -e esp32dev
python3 -m venv .venv
.venv/bin/python -m pip install -r bridge/requirements.txt
.venv/bin/python -m unittest discover -s bridge -v
.venv/bin/python bridge/lite.py
```

Abra [Lite local](http://127.0.0.1:8765/?lite) para observar quadros sintéticos em IDLE. A [interface original](http://127.0.0.1:8765/) mantém os ensaios simulados, histórico e CSV separados. Encerre com Ctrl+C. A ponte abre somente o endereço de loopback. Sem argumentos, não acessa USB. Veja o [contrato serial](docs/PROTOCOL.md) e o [estudo Lite com custos e sensores](docs/LITE.md).

### Verificação Lite

- 7 testes Node e 6 Python passaram, incluindo porta virtual POSIX. npm audit retornou zero ocorrências e o build TypeScript/Vite passou.
- Chrome 159 com Playwright exibiu a simulação Lite e retirou as leituras após resposta 503 simulada. O fluxo original passou por falha, reconhecimento, reset, parada, conclusão, histórico e CSV.
- PlatformIO compilou uno (196 B de RAM estática e 2.190 B de flash) e esp32dev. A rede do ESP32 continua bloqueada. Nenhum upload, USB físico, leitura de sensor, calibração ou ensaio elétrico foi realizado.
