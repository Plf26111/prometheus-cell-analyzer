# P2 • PROMETHEUS Lite

**Recomendação preliminar:** priorizar o Uno existente e avaliar o INA219 como candidato de menor custo. A compra ainda depende do orçamento completo e da revisão técnica. Permanecem todos os [requisitos e ensaios da P2](P2.md).

## Arquitetura e inventário

Assumimos [Uno R3 clássico com ATmega328P](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf). Confirmar a revisão da placa antes de qualquer uso. O alvo uno não cobre o R4. Com 2 KiB de SRAM, o firmware transmite trechos constantes da flash e deixa HTTP, gráficos e armazenamento no computador. O consumo estático do protótipo não prevê o uso de pilha e bibliotecas futuras. A dependência do computador e cabo USB é o custo funcional da variante Lite. A alternativa esp32dev permanece separada para expansão, com rede desativada.

Disponíveis sem nova compra: Uno, multímetro e ferro de solda. Confirmar cabo USB de dados, computador e especificações, estado e incerteza do multímetro. O ferro é ferramenta de montagem. Não substitui a bancada supervisionada, fonte limitada, carga de teste e referências térmicas e elétricas ainda pendentes.

## Comparação metrológica

| Parâmetro | [INA219](https://www.ti.com/lit/ds/symlink/ina219.pdf) | [INA226](https://www.ti.com/lit/ds/symlink/ina226.pdf) |
|---|---:|---:|
| Conversor | 12 bits | 16 bits |
| Passo do registro de barramento | 4 mV | 1,25 mV |
| Passo do registro de shunt | 10 µV | 2,5 µV |
| Offset máximo do shunt nas condições de referência | 50 µV (B) ou 100 µV (A), PGA /1 | 10 µV |
| Contribuição do offset para sinal hipotético de 10 mV | 0,5% (B) ou 1% (A) | 0,1% |
| Preço de referência por módulo | [R$ 21,90](https://www.mercadolivre.com.br/modulo-sensor-corrente-i2c-ina219/p/MLB2039724772) | [R$ 76 no Pix](P2.md) |

A comparação usa os limites das fichas sob as respectivas condições de referência. O anúncio do INA219 não garante grau B. Com o mesmo shunt, o passo nominal de tensão diferencial do INA226 é quatro vezes menor. A resolução útil depende também do ganho, tempo de conversão, ruído e médias. O INA226 é preferível para sinais pequenos se os erros do INA219 excederem a meta ainda pendente. A coluna de offset não representa o erro total.

Para ambos, documentar o shunt real, tolerância, deriva térmica, saturação e resolução escolhida em A por contagem. Os registradores de calibração usam constantes distintas das respectivas fichas. Não copiar configurações entre os modelos. Comparar zero e múltiplos pontos com referências conhecidas, registrar resíduos em mA e mV e repetir em temperatura estabilizada. Incluir resistência dos contatos, incerteza da referência e erro do relógio na integração. Manter resistência interna indisponível até avaliação própria. Verificar níveis lógicos e pull-ups de cada módulo antes de considerar migração entre placas.

## Lista preliminar e teto de R$ 100

Cenários em reais com um monitor por vez. Os demais intervalos vêm do [estudo inicial](HARDWARE.md), com duas posições térmicas estimadas separadamente. São hipóteses de custo. Anúncios não confirmam estoque, frete ou qualidade.

| Obrigatórios | Custo incremental (R$) |
|---|---:|
| Uno, multímetro e ferro existentes | 0 |
| Monitor e shunt a verificar | 21,90 ou 76 |
| Suporte e contatos | 4–8 |
| Carga controlada e dissipação | 10–20 |
| Duas posições térmicas de telemetria | 4–10 |
| Proteções independentes, placa e fiação, provisão antiga sem cotação individual | 15–30 |
| **Subtotal com INA219** | **54,90–89,90** |
| **Subtotal com INA226** | **109–144** |

**Pendências obrigatórias sem preço fechado:** caixa, alimentação auxiliar, cabeamento USB se ausente, conectores, bancada e eventual complemento da provisão para proteção. Incluir frete. Confirmar cada função com orçamento discriminado para evitar omissão ou dupla contagem. Com INA219 restam R$ 10,10 a R$ 45,10 para as pendências. Com o preço de referência do INA226 o mínimo já excede o teto em R$ 9. Se a soma final superar R$ 100, suspender aquisição e manter apenas a simulação.

**Proteções obrigatórias:** manter corte físico independente por subtensão, sobrecorrente, curto, polaridade reversa e sobretemperatura da célula e da carga. Manter fusível CC, parada física, retenção de falha, supervisão de travamento e isolamento mesmo com elemento de potência em condução. Perda de alimentação, desconexão USB ou reset devem deixar a carga desligada. Exigir nova autorização local explícita. Nenhuma proteção pode depender do Uno, computador, navegador, serial, firmware ou Wi-Fi. Preservar a análise térmica, limites e revisão por técnico qualificado da P2.

**Opcionais fora do subtotal:** ESP32, display, buzzer informativo, armazenamento removível e estimativa de resistência interna. Ventilação necessária ao dimensionamento térmico passa a ser obrigatória. Nenhum circuito foi liberado para montagem.
