# 🌲 TimberTrack - Mass Timber Project Management

O **TimberTrack** é um web app de gerenciamento de projetos e logística de alto padrão projetado especificamente para estruturas de madeira engenheirada (**Mass Timber**), como painéis de CLT (Cross Laminated Timber) e vigas/pilares de Glulam (Glued Laminated Timber).

Este sistema fornece um controle visual e técnico do pipeline de projeto (LOD) e de montagem no canteiro, permitindo que engenheiros, arquitetos e gerentes de projeto acompanhem em tempo real o andamento físico e de fabricação de cada peça estrutural.

---

## 🚀 Como Executar o Projeto

Graças à sua **Arquitetura de Resiliência com Modo Dual**, o TimberTrack funciona de duas formas complementares:

### Método 1: Execução Imediata (Modo Demo Offline)
Este método é ideal para entregas imediatas, apresentações rápidas e testes em ambientes sem infraestrutura de servidores.
1. Navegue até a pasta do projeto.
2. Dê um duplo clique ou abra o arquivo **`index.html`** em qualquer navegador moderno.
3. O aplicativo detectará que o servidor está offline, acenderá o indicador âmbar **"Banco Ativo: LocalStorage (Offline)"** no topo e carregará automaticamente o banco de dados fictício com **35 peças estruturais detalhadas** persistidas no navegador (`localStorage`).
4. **Todos os recursos** (Quadro Kanban com arrastar e soltar, gráficos do Dashboard com atualização em tempo real, filtros/busca/ordenação na tabela e modal de cadastro/edição com cálculo inteligente de peso) funcionarão de forma 100% interativa.

### Método 2: Execução com Servidor (Modo SQLite Online)
Este método conecta o aplicativo a um banco de dados relacional robusto rodando em um servidor Flask.
1. Certifique-se de ter o Python instalado em seu sistema.
2. Abra um terminal na pasta do projeto e instale a dependência do Flask:
   ```bash
   pip install flask
   ```
3. Inicie o servidor Flask executando o script principal:
   ```bash
   python app.py
   ```
4. O servidor inicializará e criará automaticamente o banco de dados `timbertrack.db`, populando-o com as **35 peças mockadas de alta fidelidade**.
5. Abra o navegador e aceda a: `http://127.0.0.1:5000/`
6. O aplicativo se conectará e mostrará o indicador verde **"Banco Ativo: SQLite (Flask)"**, sincronizando todas as alterações no banco de dados SQLite físico no servidor.

---

## 📊 Regras de LOD (Level of Detail) do Kanban

O Quadro Kanban do TimberTrack é estruturado sobre cinco colunas representativas do ciclo de vida de projeto, fabricação e montagem de elementos estruturais de madeira:

### 1. LOD 300 (Design Geométrico)
* **Definição**: O elemento é modelado graficamente com tamanho, forma, localização e orientação geométrica corretas. É a fase de design esquemático, onde a volumetria está definida no modelo BIM global.
* **Status Logístico Padrão**: `Planejado (LOD 300)`
* **Visualização no App**: Cartões listados na coluna com indicador de destaque azul claro.

### 2. LOD 350 (Coordenação & Conexões)
* **Definição**: O elemento é coordenado com outros sistemas e inclui a modelagem das conexões críticas de interface (ex: apoios metálicos, furações de passagem e engastes). Garante que a peça se conecte com segurança a pilares, vigas e fundações.
* **Status Logístico Padrão**: `Planejado (LOD 350)`
* **Visualização no App**: Destaque roxo escuro.

### 3. LOD 400 (Detalhamento de Fabricação)
* **Definição**: O elemento contém detalhes e furações finais específicos para fabricação de precisão (*shop drawings*), incluindo tolerâncias, parafusos e rebaixos. A peça está pronta para ter seu arquivo gerado e exportado diretamente para os braços de corte das máquinas CNC industriais.
* **Status Logístico Padrão**: `Planejado (LOD 400)`
* **Visualização no App**: Destaque coral/laranja.

### 4. Fábrica (Produção Industrial)
* **Definição**: O elemento entrou em fase de produção ativa. Para CLT, engloba o ciclo de prensa tridimensional e secagem; para vigas Glulam, o encolamento e prensagem de lamelas, seguido pelo corte robotizado na máquina CNC e acabamento de superfícies.
* **Status Logístico Padrão**: `Em Produção (Prensa CNC)` ou `Pronto para Embarque`
* **Visualização no App**: Destaque amarelo-ouro.

### 5. Obra (Canteiro & Montagem)
* **Definição**: O elemento concluiu o ciclo industrial, foi transportado na sequência correta de montagem estrutural, chegou ao canteiro e foi içado pela grua, concluindo sua instalação e fixação final no edifício.
* **Status Logístico Padrão**: `No Canteiro (Aguardando Içamento)` ou `Instalado`
* **Visualização no App**: Destaque verde esmeralda.

---

## 🎨 Funcionalidades da Interface Premium

* **Dashboard de Controle**:
  * **Métricas em Larga Escala**: Exibição da contagem de elementos, tonelagem estrutural acumulada do edifício e taxa percentual de montagem concluída.
  * **Gráficos Dinâmicos**: Gráfico de colunas indicando a quantidade de peças em cada LOD e gráfico doughnut detalhando o peso total ocupado por cada tipo de peça (CLT, Vigas Glulam, Pilares Glulam).
* **Kanban Drag & Drop**:
  * API nativa de arrastar cartões com acendimento orbital das colunas receptores ao pairar o cartão sobre elas.
  * Sincronização em tempo real das etapas no banco de dados ativo.
* **Tabela Geral Catalográfica**:
  * Busca em tempo real e filtros múltiplos por tipo e status.
  * Ordenação dinâmica ascendente/descendente clicando no cabeçalho das colunas.
* **Modal Reativo Inteligente**:
  * **Alternação de Dimensões**: CLT exibe campos de largura em metros (m) e espessura em milímetros (mm). Glulam exibe largura e altura em milímetros (mm).
  * **Cálculo Automático de Peso**: CLT calcula com densidade de `500 kg/m³` e Glulam calcula com `550 kg/m³` a partir das dimensões. Possui opção de sobrescrita manual.
