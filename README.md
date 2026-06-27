# AngularCoin 🪙

**App de Conversão de Moedas em Tempo Real** desenvolvido com o framework **Angular** e consumo de APIs REST externas.

O objetivo do projeto é fornecer uma ferramenta de conversão de moedas rápida, intuitiva, elegante e resiliente, que funcione perfeitamente mesmo em cenários de perda de conexão (offline).

---

## 📸 Demonstração das Telas

### 1. Conversor & Gráfico Histórico
Interface principal de conversão com cotação dinâmica e o gráfico SVG de variação cambial nos últimos 30 dias.
![Conversor e Histórico Gráfico](public/screenshots/converter_page.png)

### 2. Histórico de Conversões Dedicado
Tela dedicada para visualizar, excluir ou restaurar consultas de conversão anteriores.
![Histórico de Conversões](public/screenshots/history_page.png)

### 3. Painel de Configurações & Logs de Variação
Configuração de frequência de sincronização automática de cache e controle de alertas com registros de variações significativas.
![Painel de Configurações](public/screenshots/settings_page.png)

---

## ✨ Funcionalidades Principais

1. **Integração com APIs REST Públicas de Câmbio**:
   - Consumo em tempo real da [ExchangeRate-API](https://www.exchangerate-api.com/) (através de endpoint público livre de chaves de acesso) para taxas de conversão de mais de 160 moedas globais.
   - Consumo do histórico de variação cambial dos últimos 30 dias por meio da [Frankfurter API](https://api.frankfurter.app/).

2. **Pesquisa Inteligente de Moedas**:
   - Seletores de moedas customizados que permitem buscar moedas por nome ou sigla (ex: BRL, Real, USD, Dollar, EUR, Euro) exibindo as bandeiras correspondentes.

3. **Inversão de Moeda**:
   - Botão rápido para inverter a moeda de origem e a moeda de destino (ex: USD/BRL para BRL/USD) recalculando instantaneamente os valores.

4. **Histórico de Conversões Recentes**:
   - Persistência das últimas 50 conversões em armazenamento local (`LocalStorage`), permitindo restaurar valores e moedas ao conversor ou excluir registros individuais e totais.

5. **Resiliência Offline (Funcionamento Offline)**:
   - Cache automático inteligente das taxas de câmbio no `LocalStorage`.
   - Detecção automatizada do estado de conectividade. Ao ficar offline, a aplicação utiliza as últimas taxas salvas localmente para realizar a conversão e exibe um aviso indicando a hora da última atualização de rede.

6. **Gráfico Histórico em SVG**:
   - Renderização nativa em SVG para desenhar a curva de variação do câmbio selecionado nos últimos 30 dias.
   - Possui grade de referência, gradiente de fundo, animação e tooltip interativo.
   - Contém fallback para simular variações por algoritmo Random Walk caso a moeda pesquisada não seja suportada pelo provedor Frankfurter.

7. **Opções de Configuração**:
   - Escolha da frequência de atualização das taxas (Manual, 1 hora, 12 horas, 24 horas).
   - Ativação ou desativação de notificações e alertas em tela quando oscilações superiores a 2% forem detectadas nas taxas de câmbio salvas.

---

## 🛠️ Requisitos Técnicos

- **Framework**: Angular v21+
- **Linguagem**: TypeScript
- **Estilização**: Vanilla CSS customizado (design system com variáveis CSS, layouts flex/grid, glassmorphism e animações)
- **APIs consumidas**: 
  - [ExchangeRate-API](https://www.exchangerate-api.com) (Taxas de câmbio atuais)
  - [Frankfurter API](https://api.frankfurter.app) (Dados históricos)
- **Armazenamento**: `LocalStorage` para cache de cotações, configurações e histórico.

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
Certifique-se de ter o **Node.js** e o **npm** instalados em sua máquina.

### Passos para Instalação

1. Clone o repositório ou navegue até a pasta do projeto:
   ```bash
   cd AngularCoin
   ```

2. Instale as dependências necessárias:
   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento local:
   ```bash
   npm run start
   ```
   ou utilizando o Angular CLI:
   ```bash
   ng serve
   ```

4. Abra o navegador e acesse a aplicação em:
   [http://localhost:4200/](http://localhost:4200/)

---

## 📂 Estrutura de Diretórios Desenvolvida

- `src/app/services/currency.service.ts`: Gerencia o consumo das APIs REST, cache, offline state, histórico e alertas.
- `src/app/components/converter/`: Componente da tela do conversor, seletor de moedas e controle de entradas de valores.
- `src/app/components/chart/`: Renderiza o gráfico histórico customizado em SVG com interatividade.
- `src/app/components/history/`: Tela que exibe o histórico persistido localmente.
- `src/app/components/settings/`: Painel de configurações do app e logs de notificações.
- `src/app/styles.css`: Centraliza as variáveis globais de design e o tema da aplicação.
- `src/index.html`: Configurado com fontes externas (Google Fonts Inter e Outfit) e tags meta.
- `LICENSE`: Licença MIT oficial do projeto.
