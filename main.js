/* ==========================================================================
   TIMBERTRACK - LOGICA CLIENT-SIDE E DADOS DINÂMICOS
   Suporta modo online (Flask/SQLite) com fallback automático para local (LocalStorage)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Configurações e Estado Global
    const API_URL = 'http://localhost:5000/api';
    let allElements = [];
    let activeTab = 'dashboard-tab';
    let currentSortColumn = 'sequencia_montagem';
    let currentSortDirection = 'asc';
    let isOfflineMode = false; // Flag para fallback local
    
    // Instâncias Globais de Gráficos (para evitar bugs de re-render)
    let stagesChartInstance = null;
    let typesChartInstance = null;

    // Dados Mockados Originais (de Timber_Code.py)
    const defaultMockElements = [
        {
            id: 1,
            id_peca: "CLT-FL-001",
            tipo: "Painel CLT",
            descricao: "Laje de Piso 5-Ply",
            comprimento_m: 12.00,
            largura_m: 2.44,
            espessura_mm: 175,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 2562.0,
            status_logistica: "Pronto para Embarque",
            sequencia_montagem: 1,
            status_kanban: "Fábrica"
        },
        {
            id: 2,
            id_peca: "CLT-RF-045",
            tipo: "Painel CLT",
            descricao: "Painel de Cobertura 3-Ply",
            comprimento_m: 18.28,
            largura_m: 3.65,
            espessura_mm: 105,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 3503.0,
            status_logistica: "Em Produção (Prensa CNC)",
            sequencia_montagem: 6,
            status_kanban: "Fábrica"
        },
        {
            id: 3,
            id_peca: "GL-BM-102",
            tipo: "Viga Glulam",
            descricao: "Viga Principal",
            comprimento_m: 15.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 216,
            altura_mm: 694,
            peso_kg: 1237.0,
            status_logistica: "Em Trânsito",
            sequencia_montagem: 2,
            status_kanban: "Obra"
        },
        {
            id: 4,
            id_peca: "GL-BM-103",
            tipo: "Viga Glulam",
            descricao: "Viga Secundária",
            comprimento_m: 8.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 171,
            altura_mm: 344,
            peso_kg: 259.0,
            status_logistica: "No Canteiro (Aguardando Içamento)",
            sequencia_montagem: 3,
            status_kanban: "Obra"
        },
        {
            id: 5,
            id_peca: "GL-COL-010",
            tipo: "Pilar Glulam",
            descricao: "Pilar Térreo",
            comprimento_m: 4.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 311,
            altura_mm: 309,
            peso_kg: 211.0,
            status_logistica: "Instalado",
            sequencia_montagem: 0,
            status_kanban: "Obra"
        },
        {
            id: 6,
            id_peca: "CLT-WL-022",
            tipo: "Painel CLT",
            descricao: "Parede de Cisalhamento 5-Ply",
            comprimento_m: 9.00,
            largura_m: 3.00,
            espessura_mm: 175,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 2362.5,
            status_logistica: "Pronto para Embarque",
            sequencia_montagem: 4,
            status_kanban: "LOD 300"
        },
        {
            id: 7,
            id_peca: "CLT-FL-002",
            tipo: "Painel CLT",
            descricao: "Laje de Piso 5-Ply",
            comprimento_m: 10.50,
            largura_m: 2.44,
            espessura_mm: 175,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 2242.0,
            status_logistica: "Pronto para Embarque",
            sequencia_montagem: 5,
            status_kanban: "Fábrica"
        },
        {
            id: 8,
            id_peca: "CLT-FL-003",
            tipo: "Painel CLT",
            descricao: "Laje de Piso 7-Ply",
            comprimento_m: 14.00,
            largura_m: 2.44,
            espessura_mm: 240,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 4100.0,
            status_logistica: "Planejado (LOD 400)",
            sequencia_montagem: 12,
            status_kanban: "LOD 400"
        },
        {
            id: 9,
            id_peca: "CLT-FL-004",
            tipo: "Painel CLT",
            descricao: "Laje de Piso 5-Ply",
            comprimento_m: 12.00,
            largura_m: 2.44,
            espessura_mm: 175,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 2562.0,
            status_logistica: "Instalado",
            sequencia_montagem: 8,
            status_kanban: "Obra"
        },
        {
            id: 10,
            id_peca: "CLT-FL-005",
            tipo: "Painel CLT",
            descricao: "Laje de Piso 5-Ply",
            comprimento_m: 8.00,
            largura_m: 2.44,
            espessura_mm: 175,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 1708.0,
            status_logistica: "Instalado",
            sequencia_montagem: 7,
            status_kanban: "Obra"
        },
        {
            id: 11,
            id_peca: "CLT-RF-046",
            tipo: "Painel CLT",
            descricao: "Painel de Cobertura 3-Ply",
            comprimento_m: 15.00,
            largura_m: 2.44,
            espessura_mm: 105,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 1922.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 15,
            status_kanban: "LOD 350"
        },
        {
            id: 12,
            id_peca: "CLT-RF-047",
            tipo: "Painel CLT",
            descricao: "Painel de Cobertura 3-Ply",
            comprimento_m: 12.00,
            largura_m: 2.44,
            espessura_mm: 105,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 1537.0,
            status_logistica: "Planejado (LOD 300)",
            sequencia_montagem: 18,
            status_kanban: "LOD 300"
        },
        {
            id: 13,
            id_peca: "CLT-WL-023",
            tipo: "Painel CLT",
            descricao: "Parede Divisória 3-Ply",
            comprimento_m: 3.20,
            largura_m: 3.00,
            espessura_mm: 100,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 480.0,
            status_logistica: "No Canteiro (Aguardando Içamento)",
            sequencia_montagem: 10,
            status_kanban: "Obra"
        },
        {
            id: 14,
            id_peca: "CLT-WL-024",
            tipo: "Painel CLT",
            descricao: "Parede Divisória 3-Ply",
            comprimento_m: 4.50,
            largura_m: 3.00,
            espessura_mm: 100,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 675.0,
            status_logistica: "No Canteiro (Aguardando Içamento)",
            sequencia_montagem: 11,
            status_kanban: "Obra"
        },
        {
            id: 15,
            id_peca: "CLT-WL-025",
            tipo: "Painel CLT",
            descricao: "Parede Externa 5-Ply",
            comprimento_m: 6.00,
            largura_m: 3.00,
            espessura_mm: 150,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 1350.0,
            status_logistica: "Planejado (LOD 400)",
            sequencia_montagem: 14,
            status_kanban: "LOD 400"
        },
        {
            id: 16,
            id_peca: "GL-BM-104",
            tipo: "Viga Glulam",
            descricao: "Viga Principal Norte",
            comprimento_m: 12.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 216,
            altura_mm: 694,
            peso_kg: 990.0,
            status_logistica: "Pronto para Embarque",
            sequencia_montagem: 9,
            status_kanban: "Fábrica"
        },
        {
            id: 17,
            id_peca: "GL-BM-105",
            tipo: "Viga Glulam",
            descricao: "Viga Principal Sul",
            comprimento_m: 12.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 216,
            altura_mm: 694,
            peso_kg: 990.0,
            status_logistica: "Pronto para Embarque",
            sequencia_montagem: 13,
            status_kanban: "Fábrica"
        },
        {
            id: 18,
            id_peca: "GL-BM-106",
            tipo: "Viga Glulam",
            descricao: "Viga Cantilever",
            comprimento_m: 6.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 171,
            altura_mm: 520,
            peso_kg: 294.0,
            status_logistica: "Planejado (LOD 400)",
            sequencia_montagem: 16,
            status_kanban: "LOD 400"
        },
        {
            id: 19,
            id_peca: "GL-BM-107",
            tipo: "Viga Glulam",
            descricao: "Viga de Travamento",
            comprimento_m: 5.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 137,
            altura_mm: 300,
            peso_kg: 124.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 17,
            status_kanban: "LOD 350"
        },
        {
            id: 20,
            id_peca: "GL-BM-108",
            tipo: "Viga Glulam",
            descricao: "Viga de Borda",
            comprimento_m: 10.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 171,
            altura_mm: 450,
            peso_kg: 423.0,
            status_logistica: "Planejado (LOD 300)",
            sequencia_montagem: 19,
            status_kanban: "LOD 300"
        },
        {
            id: 21,
            id_peca: "GL-BM-109",
            tipo: "Viga Glulam",
            descricao: "Terça de Cobertura A",
            comprimento_m: 7.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 114,
            altura_mm: 250,
            peso_kg: 118.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 20,
            status_kanban: "LOD 350"
        },
        {
            id: 22,
            id_peca: "GL-BM-110",
            tipo: "Viga Glulam",
            descricao: "Terça de Cobertura B",
            comprimento_m: 7.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 114,
            altura_mm: 250,
            peso_kg: 118.0,
            status_logistica: "Planejado (LOD 300)",
            sequencia_montagem: 21,
            status_kanban: "LOD 300"
        },
        {
            id: 23,
            id_peca: "GL-COL-011",
            tipo: "Pilar Glulam",
            descricao: "Pilar Térreo Interno",
            comprimento_m: 4.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 311,
            altura_mm: 309,
            peso_kg: 211.0,
            status_logistica: "Instalado",
            sequencia_montagem: 22,
            status_kanban: "Obra"
        },
        {
            id: 24,
            id_peca: "GL-COL-012",
            tipo: "Pilar Glulam",
            descricao: "Pilar Térreo Fachada",
            comprimento_m: 4.00,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 311,
            altura_mm: 309,
            peso_kg: 211.0,
            status_logistica: "Instalado",
            sequencia_montagem: 23,
            status_kanban: "Obra"
        },
        {
            id: 25,
            id_peca: "GL-COL-013",
            tipo: "Pilar Glulam",
            descricao: "Pilar 1º Pavimento",
            comprimento_m: 3.60,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 267,
            altura_mm: 265,
            peso_kg: 140.0,
            status_logistica: "Em Produção (Prensa CNC)",
            sequencia_montagem: 24,
            status_kanban: "Fábrica"
        },
        {
            id: 26,
            id_peca: "GL-COL-014",
            tipo: "Pilar Glulam",
            descricao: "Pilar 1º Pavimento",
            comprimento_m: 3.60,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 267,
            altura_mm: 265,
            peso_kg: 140.0,
            status_logistica: "Em Produção (Prensa CNC)",
            sequencia_montagem: 25,
            status_kanban: "Fábrica"
        },
        {
            id: 27,
            id_peca: "GL-COL-015",
            tipo: "Pilar Glulam",
            descricao: "Pilar 1º Pavimento Fachada",
            comprimento_m: 3.60,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 267,
            altura_mm: 265,
            peso_kg: 140.0,
            status_logistica: "Planejado (LOD 400)",
            sequencia_montagem: 26,
            status_kanban: "LOD 400"
        },
        {
            id: 28,
            id_peca: "GL-COL-016",
            tipo: "Pilar Glulam",
            descricao: "Pilar 2º Pavimento",
            comprimento_m: 3.60,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 222,
            altura_mm: 220,
            peso_kg: 97.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 27,
            status_kanban: "LOD 350"
        },
        {
            id: 29,
            id_peca: "GL-COL-017",
            tipo: "Pilar Glulam",
            descricao: "Pilar 2º Pavimento Interno",
            comprimento_m: 3.60,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 222,
            altura_mm: 220,
            peso_kg: 97.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 28,
            status_kanban: "LOD 350"
        },
        {
            id: 30,
            id_peca: "GL-COL-018",
            tipo: "Pilar Glulam",
            descricao: "Pilar Atrium Alto",
            comprimento_m: 8.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 355,
            altura_mm: 350,
            peso_kg: 581.0,
            status_logistica: "Planejado (LOD 400)",
            sequencia_montagem: 29,
            status_kanban: "LOD 400"
        },
        {
            id: 31,
            id_peca: "GL-COL-019",
            tipo: "Pilar Glulam",
            descricao: "Pilar Contravento",
            comprimento_m: 4.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 267,
            altura_mm: 265,
            peso_kg: 175.0,
            status_logistica: "Planejado (LOD 300)",
            sequencia_montagem: 30,
            status_kanban: "LOD 300"
        },
        {
            id: 32,
            id_peca: "CLT-FL-006",
            tipo: "Painel CLT",
            descricao: "Laje de Sacada 5-Ply",
            comprimento_m: 4.00,
            largura_m: 1.80,
            espessura_mm: 140,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 504.0,
            status_logistica: "Instalado",
            sequencia_montagem: 31,
            status_kanban: "Obra"
        },
        {
            id: 33,
            id_peca: "CLT-FL-007",
            tipo: "Painel CLT",
            descricao: "Laje de Sacada 5-Ply",
            comprimento_m: 4.00,
            largura_m: 1.80,
            espessura_mm: 140,
            largura_mm: null,
            altura_mm: null,
            peso_kg: 504.0,
            status_logistica: "Instalado",
            sequencia_montagem: 32,
            status_kanban: "Obra"
        },
        {
            id: 34,
            id_peca: "GL-BM-111",
            tipo: "Viga Glulam",
            descricao: "Contraventamento em X",
            comprimento_m: 6.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 171,
            altura_mm: 171,
            peso_kg: 105.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 33,
            status_kanban: "LOD 350"
        },
        {
            id: 35,
            id_peca: "GL-BM-112",
            tipo: "Viga Glulam",
            descricao: "Contraventamento em X",
            comprimento_m: 6.50,
            largura_m: null,
            espessura_mm: null,
            largura_mm: 171,
            altura_mm: 171,
            peso_kg: 105.0,
            status_logistica: "Planejado (LOD 350)",
            sequencia_montagem: 34,
            status_kanban: "LOD 350"
        }
    ];

    // Elementos DOM
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Modais e Formulários
    const elementModal = document.getElementById('element-modal');
    const elementForm = document.getElementById('element-form');
    const modalTitle = document.getElementById('modal-title');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnAddElements = document.querySelectorAll('.btn-add-element');
    
    // Campos do Formulário
    const fieldId = document.getElementById('field-id');
    const fieldIdPeca = document.getElementById('field-id-peca');
    const fieldTipo = document.getElementById('field-tipo');
    const fieldDescricao = document.getElementById('field-descricao');
    const fieldComprimento = document.getElementById('field-comprimento');
    const fieldLarguraM = document.getElementById('field-largura-m');
    const fieldEspessuraMm = document.getElementById('field-espessura-mm');
    const fieldLarguraMm = document.getElementById('field-largura-mm');
    const fieldAlturaMm = document.getElementById('field-altura-mm');
    const fieldPesoKg = document.getElementById('field-peso-kg');
    const fieldOverrideWeight = document.getElementById('field-override-weight');
    const fieldStatusKanban = document.getElementById('field-status-kanban');
    const fieldSequencia = document.getElementById('field-sequencia');
    const fieldStatusLogistica = document.getElementById('field-status-logistica');
    
    // Tabelas e Pesquisas
    const searchInput = document.getElementById('search-input');
    const filterType = document.getElementById('filter-type');
    const filterStatus = document.getElementById('filter-status');
    const tableBody = document.getElementById('table-body');
    const tableEmptyState = document.getElementById('table-empty-state');
    const tableHeaders = document.querySelectorAll('.premium-table th.sortable');
    
    // KPIs no Dashboard
    const valTotalElements = document.getElementById('val-total-elements');
    const valTotalWeight = document.getElementById('val-total-weight');
    const valCompletedElements = document.getElementById('val-completed-elements');
    const valCompletionRate = document.getElementById('val-completion-rate');
    const valCompletionProgress = document.getElementById('val-completion-progress');

    /* ==========================================================================
       1. CONTROLE DE ABAS (SPA ROUTING)
       ========================================================================== */
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            if (targetTab === activeTab) return;

            // Alternar classe ativa nos botões da navbar
            navTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Alternar conteúdo visível
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === targetTab) {
                    content.classList.add('active');
                }
            });

            activeTab = targetTab;
            
            // Recarregar dados específicos
            if (activeTab === 'dashboard-tab') {
                loadDashboardData();
            } else if (activeTab === 'kanban-tab') {
                loadKanbanBoard();
            } else if (activeTab === 'table-tab') {
                loadTableData();
            }
        });
    });

    /* ==========================================================================
       2. REQUISIÇÕES DA API & MOTOR DE LOCAL STORAGE
       ========================================================================== */
    
    // Função utilitária para buscar todos os elementos
    async function apiGetElements() {
        try {
            const response = await fetch(`${API_URL}/elements`);
            if (!response.ok) throw new Error('Falha ao obter elementos do servidor.');
            allElements = await response.json();
            
            // Sucesso - Conectado ao Flask
            if (isOfflineMode) {
                isOfflineMode = false;
                showToast('Servidor Flask detectado! Conectado ao banco SQLite.', 'success');
            }
            updateStatusIndicator(true);
            return allElements;
        } catch (error) {
            // Fallback - Ativar Modo Offline (LocalStorage)
            if (!isOfflineMode) {
                isOfflineMode = true;
                showToast('Servidor Flask offline. Utilizando LocalStorage (Modo Demo).', 'info');
            }
            updateStatusIndicator(false);
            
            // Carregar do LocalStorage
            let stored = localStorage.getItem('timbertrack_elements');
            if (!stored) {
                localStorage.setItem('timbertrack_elements', JSON.stringify(defaultMockElements));
                allElements = JSON.parse(JSON.stringify(defaultMockElements));
            } else {
                allElements = JSON.parse(stored);
            }
            return allElements;
        }
    }

    // Atualiza o indicador visual da conexão com o banco
    function updateStatusIndicator(isOnline) {
        const dot = document.querySelector('.status-indicator-dot');
        const text = document.querySelector('.status-indicator-text');
        
        if (isOnline) {
            dot.className = 'status-indicator-dot online';
            text.textContent = 'Banco Ativo: SQLite (Flask)';
        } else {
            dot.className = 'status-indicator-dot offline';
            text.textContent = 'Banco Ativo: LocalStorage (Offline)';
        }
    }

    // Inicialização da Aplicação
    async function init() {
        await apiGetElements();
        loadDashboardData(); // Começa na Dashboard
    }
    
    init();

    /* ==========================================================================
       3. TELA 1: LÓGICA DO DASHBOARD (MÉTRICAS & GRÁFICOS)
       ========================================================================== */
    async function loadDashboardData() {
        await apiGetElements();

        let stats = {
            total_elements: 0,
            total_weight_ton: 0.0,
            stage_counts: { 'LOD 300': 0, 'LOD 350': 0, 'LOD 400': 0, 'Fábrica': 0, 'Obra': 0 },
            type_stats: [],
            completion_rate: 0.0
        };

        if (isOfflineMode) {
            // Calcular estatísticas no cliente (Offline)
            stats.total_elements = allElements.length;
            
            const totalWeightKg = allElements.reduce((acc, el) => acc + (el.peso_kg || 0), 0);
            stats.total_weight_ton = parseFloat((totalWeightKg / 1000.0).toFixed(2));
            
            allElements.forEach(el => {
                const stage = el.status_kanban;
                if (stats.stage_counts[stage] !== undefined) {
                    stats.stage_counts[stage]++;
                }
            });

            // Agrupar peso por tipo de elemento
            const typeGroups = {};
            allElements.forEach(el => {
                if (!typeGroups[el.tipo]) {
                    typeGroups[el.tipo] = { count: 0, weight_kg: 0.0 };
                }
                typeGroups[el.tipo].count++;
                typeGroups[el.tipo].weight_kg += (el.peso_kg || 0.0);
            });

            stats.type_stats = Object.keys(typeGroups).map(tipo => ({
                tipo: tipo,
                count: typeGroups[tipo].count,
                weight_ton: parseFloat((typeGroups[tipo].weight_kg / 1000.0).toFixed(2))
            }));

            const completedCount = stats.stage_counts['Obra'] || 0;
            stats.completion_rate = stats.total_elements > 0 ? parseFloat((completedCount / stats.total_elements * 100.0).toFixed(1)) : 0.0;
        } else {
            // Carregar estatísticas do servidor Flask (Online)
            try {
                const response = await fetch(`${API_URL}/dashboard/stats`);
                if (!response.ok) throw new Error();
                stats = await response.json();
            } catch (error) {
                console.error('Erro ao buscar estatísticas do backend:', error);
                // Força fallback temporário se quebrar a rota específica
                isOfflineMode = true;
                return loadDashboardData();
            }
        }

        // Atualizar valores de KPI com animação progressiva
        animateValue(valTotalElements, parseInt(valTotalElements.textContent) || 0, stats.total_elements, 800);
        animateValueFloat(valTotalWeight, parseFloat(valTotalWeight.textContent) || 0.0, stats.total_weight_ton, 800);
        animateValue(valCompletedElements, parseInt(valCompletedElements.textContent) || 0, stats.stage_counts['Obra'] || 0, 800);
        animateValueFloat(valCompletionRate, parseFloat(valCompletionRate.textContent) || 0.0, stats.completion_rate, 800);
        
        valCompletionProgress.style.width = `${stats.completion_rate}%`;

        // Desenhar gráficos
        renderStagesChart(stats.stage_counts);
        renderTypesChart(stats.type_stats);
    }

    // Efeitos visuais de contagem progressiva
    function animateValue(obj, start, end, duration) {
        if (start === end) { obj.textContent = end; return; }
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.textContent = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.textContent = end;
            }
        };
        window.requestAnimationFrame(step);
    }

    function animateValueFloat(obj, start, end, duration) {
        if (start === end) { obj.textContent = end.toFixed(1); return; }
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.textContent = (progress * (end - start) + start).toFixed(1);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.textContent = end.toFixed(1);
            }
        };
        window.requestAnimationFrame(step);
    }

    // Gráfico 1: Barras - Estágios do Fluxo
    function renderStagesChart(stageCounts) {
        const canvas = document.getElementById('chart-stages');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        if (stagesChartInstance) {
            stagesChartInstance.destroy();
        }

        // Criar gradiente de cor para as barras
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, '#e07a5f');
        gradient.addColorStop(1, '#d4a373');

        const labels = Object.keys(stageCounts);
        const data = Object.values(stageCounts);

        stagesChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Quantidade de Peças',
                    data: data,
                    backgroundColor: gradient,
                    borderColor: 'rgba(212, 163, 115, 0.4)',
                    borderWidth: 1,
                    borderRadius: 6,
                    barPercentage: 0.55
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0c1b17',
                        titleFont: { family: 'Space Grotesk', size: 13 },
                        bodyFont: { family: 'Outfit', size: 12 },
                        borderColor: 'rgba(212, 163, 115, 0.2)',
                        borderWidth: 1
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#8ea8a2', font: { family: 'Outfit', size: 12 } }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.04)' },
                        ticks: { 
                            color: '#8ea8a2', 
                            font: { family: 'Outfit', size: 12 },
                            precision: 0 
                        }
                    }
                }
            }
        });
    }

    // Gráfico 2: Doughnut - Peso por Tipo de Elemento
    function renderTypesChart(typeStats) {
        const canvas = document.getElementById('chart-types');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        if (typesChartInstance) {
            typesChartInstance.destroy();
        }

        const labels = typeStats.map(s => s.tipo);
        const data = typeStats.map(s => s.weight_ton);

        typesChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#d4a373', // CLT: Warm Wood
                        '#e07a5f', // Glulam Beams: Amber
                        '#10b981', // Glulam Columns: Emerald
                        '#4ea8de', // Outros: Teal-Blue
                    ],
                    borderColor: '#0b1311',
                    borderWidth: 2,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#f3f7f6',
                            font: { family: 'Outfit', size: 12 },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return ` Massa: ${context.raw.toFixed(2)} t`;
                            }
                        },
                        backgroundColor: '#0c1b17',
                        titleFont: { family: 'Space Grotesk', size: 13 },
                        bodyFont: { family: 'Outfit', size: 12 },
                        borderColor: 'rgba(212, 163, 115, 0.2)',
                        borderWidth: 1
                    }
                }
            }
        });
    }

    /* ==========================================================================
       4. TELA 2: QUADRO KANBAN (DRAG & DROP E DADOS DINÂMICOS)
       ========================================================================== */
    async function loadKanbanBoard() {
        await apiGetElements();
        
        // Colunas e badges
        const columns = ['LOD 300', 'LOD 350', 'LOD 400', 'Fábrica', 'Obra'];
        const containerIds = {
            'LOD 300': 'cards-lod300',
            'LOD 350': 'cards-lod350',
            'LOD 400': 'cards-lod400',
            'Fábrica': 'cards-fabrica',
            'Obra': 'cards-obra'
        };
        const badgeIds = {
            'LOD 300': 'badge-lod300',
            'LOD 350': 'badge-lod350',
            'LOD 400': 'badge-lod400',
            'Fábrica': 'badge-fabrica',
            'Obra': 'badge-obra'
        };

        // Limpar todos os containers
        columns.forEach(col => {
            const container = document.getElementById(containerIds[col]);
            if (container) container.innerHTML = '';
            
            const badge = document.getElementById(badgeIds[col]);
            if (badge) badge.textContent = '0';
        });

        // Contadores
        const counts = { 'LOD 300': 0, 'LOD 350': 0, 'LOD 400': 0, 'Fábrica': 0, 'Obra': 0 };

        // Preencher cartões nas colunas
        allElements.forEach(el => {
            const status = el.status_kanban;
            if (!containerIds[status]) return;

            counts[status]++;
            const colContainer = document.getElementById(containerIds[status]);

            // Determinar estilo da tag de tipo de elemento
            let tagClass = 'tag-clt';
            if (el.tipo.includes('Viga')) tagClass = 'tag-viga';
            else if (el.tipo.includes('Pilar')) tagClass = 'tag-pilar';

            // String das dimensões
            let dimText = '';
            if (el.tipo === 'Painel CLT') {
                dimText = `${el.comprimento_m}m × ${el.largura_m}m × ${el.espessura_mm}mm`;
            } else {
                dimText = `${el.comprimento_m}m × ${el.largura_mm}mm × ${el.altura_mm}mm`;
            }

            // Criar cartão de Kanban
            const card = document.createElement('div');
            card.className = 'kanban-card';
            card.draggable = true;
            card.dataset.id = el.id;
            
            card.innerHTML = `
                <div class="card-header-row">
                    <span class="card-id">${el.id_peca}</span>
                    <div class="card-actions">
                        <button class="btn-card-action edit" data-id="${el.id}" title="Editar Elemento">
                            <i class="fa-solid fa-pencil"></i>
                        </button>
                        <button class="btn-card-action delete" data-id="${el.id}" title="Excluir Elemento">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
                <div>
                    <span class="tag ${tagClass}">${el.tipo}</span>
                </div>
                <p class="card-desc" title="${el.descricao || ''}">${el.descricao || 'Sem descrição'}</p>
                
                <div class="card-metrics">
                    <div class="metric-item" title="Dimensões">
                        <i class="fa-solid fa-ruler-combined"></i>
                        <span>${dimText}</span>
                    </div>
                    <div class="metric-item" title="Peso">
                        <i class="fa-solid fa-weight-hanging"></i>
                        <span>${el.peso_kg.toFixed(0)} kg</span>
                    </div>
                </div>

                <div class="card-footer">
                    <span class="assembly-seq" title="Sequência de Montagem">
                        <i class="fa-solid fa-sort-numeric-down"></i> Seq: ${el.sequencia_montagem}
                    </span>
                    <span class="log-status" title="Status Logístico: ${el.status_logistica || ''}">
                        ${el.status_logistica || 'Nenhum'}
                    </span>
                </div>
            `;

            // Adicionar Event Listeners para Drag and Drop
            card.addEventListener('dragstart', (e) => {
                card.classList.add('dragging');
                e.dataTransfer.setData('text/plain', el.id);
                e.dataTransfer.effectAllowed = 'move';
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
            });

            // Botões de ação rápida no card
            card.querySelector('.btn-card-action.edit').addEventListener('click', (e) => {
                e.stopPropagation();
                openEditModal(el);
            });

            card.querySelector('.btn-card-action.delete').addEventListener('click', (e) => {
                e.stopPropagation();
                confirmDelete(el.id, el.id_peca);
            });

            if (colContainer) colContainer.appendChild(card);
        });

        // Atualizar badges
        columns.forEach(col => {
            const badge = document.getElementById(badgeIds[col]);
            if (badge) badge.textContent = counts[col];
        });

        // Configurar as Zonas de Drop
        setupDragAndDropZones();
    }

    // Configuração dos Eventos HTML5 Drag & Drop
    function setupDragAndDropZones() {
        const columns = document.querySelectorAll('.kanban-column');
        
        columns.forEach(col => {
            col.addEventListener('dragover', (e) => {
                e.preventDefault(); // Necessário para permitir o drop
                col.classList.add('drag-over');
            });

            col.addEventListener('dragleave', () => {
                col.classList.remove('drag-over');
            });

            col.addEventListener('drop', async (e) => {
                e.preventDefault();
                col.classList.remove('drag-over');
                
                const id = e.dataTransfer.getData('text/plain');
                const newStatus = col.getAttribute('data-status');
                
                if (id) {
                    await updateElementKanbanStatus(parseInt(id), newStatus);
                }
            });
        });
    }

    // Envia requisição para atualizar o status do Kanban do elemento
    async function updateElementKanbanStatus(id, newStatus) {
        if (isOfflineMode) {
            // Alterar localmente
            const el = allElements.find(e => e.id === id);
            if (el) {
                el.status_kanban = newStatus;
                
                // Mapear status logístico
                if (newStatus === 'Obra') {
                    el.status_logistica = 'No Canteiro (Aguardando Içamento)';
                } else if (newStatus === 'Fábrica') {
                    el.status_logistica = 'Em Produção (Prensa CNC)';
                } else {
                    el.status_logistica = `Planejado (${newStatus})`;
                }

                localStorage.setItem('timbertrack_elements', JSON.stringify(allElements));
                showToast(`Peça ${el.id_peca} movida para ${newStatus}!`, 'success');
                loadKanbanBoard();
            }
        } else {
            // Enviar requisição ao backend
            try {
                const response = await fetch(`${API_URL}/elements/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status_kanban: newStatus })
                });

                if (!response.ok) throw new Error();
                const updated = await response.json();
                
                showToast(`Peça ${updated.id_peca} movida para ${newStatus}!`, 'success');
                loadKanbanBoard();
            } catch (error) {
                console.error('Erro ao mover peça no backend:', error);
                showToast('Erro ao atualizar posição do elemento.', 'error');
            }
        }
    }

    /* ==========================================================================
       5. TELA 3: TABELA DE ELEMENTOS (FILTRO, BUSCA, ORDENAÇÃO E CRUD)
       ========================================================================= */
    async function loadTableData() {
        await apiGetElements();
        renderTable();
    }

    // Renderiza e atualiza os registros da Tabela
    function renderTable() {
        // Obter valores de filtros
        const query = searchInput.value.toLowerCase().trim();
        const typeVal = filterType.value;
        const statusVal = filterStatus.value;

        // Filtrar elementos
        let filtered = allElements.filter(el => {
            const matchesSearch = el.id_peca.toLowerCase().includes(query) || 
                                  (el.descricao && el.descricao.toLowerCase().includes(query)) ||
                                  (el.status_logistica && el.status_logistica.toLowerCase().includes(query));
            
            const matchesType = typeVal === 'ALL' || el.tipo === typeVal;
            const matchesStatus = statusVal === 'ALL' || el.status_kanban === statusVal;

            return matchesSearch && matchesType && matchesStatus;
        });

        // Ordenar elementos
        filtered.sort((a, b) => {
            let valA = a[currentSortColumn];
            let valB = b[currentSortColumn];

            // Tratar strings nulas
            if (valA === null || valA === undefined) valA = '';
            if (valB === null || valB === undefined) valB = '';

            // Se for numérico
            if (typeof valA === 'number' && typeof valB === 'number') {
                return currentSortDirection === 'asc' ? valA - valB : valB - valA;
            }

            // Se for string
            valA = valA.toString().toLowerCase();
            valB = valB.toString().toLowerCase();
            if (valA < valB) return currentSortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return currentSortDirection === 'asc' ? 1 : -1;
            return 0;
        });

        // Limpar Tabela
        tableBody.innerHTML = '';

        if (filtered.length === 0) {
            tableEmptyState.style.display = 'block';
            return;
        }
        tableEmptyState.style.display = 'none';

        // Preencher Linhas da Tabela
        filtered.forEach(el => {
            const tr = document.createElement('tr');
            tr.dataset.id = el.id;

            // Formatação de dimensões
            let dims = '';
            if (el.tipo === 'Painel CLT') {
                dims = `${el.comprimento_m.toFixed(2)}m × ${el.largura_m ? el.largura_m.toFixed(2) : '0.00'}m × ${el.espessura_mm ? el.espessura_mm.toFixed(0) : '0'}mm`;
            } else {
                dims = `${el.comprimento_m.toFixed(2)}m × ${el.largura_mm ? el.largura_mm.toFixed(0) : '0'}mm × ${el.altura_mm ? el.altura_mm.toFixed(0) : '0'}mm`;
            }

            // Classe da pílula de Kanban
            let pillClass = 'lod300';
            if (el.status_kanban === 'LOD 350') pillClass = 'lod350';
            else if (el.status_kanban === 'LOD 400') pillClass = 'lod400';
            else if (el.status_kanban === 'Fábrica') pillClass = 'fabrica';
            else if (el.status_kanban === 'Obra') pillClass = 'obra';

            // Tipo badge styling
            let typeTag = 'tag-clt';
            if (el.tipo.includes('Viga')) typeTag = 'tag-viga';
            else if (el.tipo.includes('Pilar')) typeTag = 'tag-pilar';

            tr.innerHTML = `
                <td class="td-id">${el.id_peca}</td>
                <td><span class="tag ${typeTag}">${el.tipo}</span></td>
                <td>${el.descricao || '<span class="text-muted">Sem descrição</span>'}</td>
                <td>${el.comprimento_m.toFixed(2)} m</td>
                <td class="td-dimensions">${dims}</td>
                <td class="td-weight">${el.peso_kg ? el.peso_kg.toFixed(1) : '0.0'} kg</td>
                <td><span class="kanban-pill ${pillClass}">${el.status_kanban}</span></td>
                <td><span class="log-status">${el.status_logistica || 'Padrão'}</span></td>
                <td><span class="assembly-seq"><i class="fa-solid fa-arrow-up-1-9"></i> ${el.sequencia_montagem}</span></td>
                <td class="table-actions-cell">
                    <button class="btn btn-secondary btn-icon edit-btn" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                    <button class="btn btn-danger btn-icon delete-btn" title="Excluir"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            `;

            // Ações de linha
            tr.querySelector('.edit-btn').addEventListener('click', () => openEditModal(el));
            tr.querySelector('.delete-btn').addEventListener('click', () => confirmDelete(el.id, el.id_peca));

            tableBody.appendChild(tr);
        });
    }

    // Configuração de Ordenação nas Colunas da Tabela
    tableHeaders.forEach(th => {
        th.addEventListener('click', () => {
            const column = th.getAttribute('data-sort');
            
            // Alternar direção
            if (column === currentSortColumn) {
                currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                currentSortColumn = column;
                currentSortDirection = 'asc';
            }

            // Atualizar ícones de ordenação na tabela
            tableHeaders.forEach(header => {
                const icon = header.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-sort';
            });

            const activeIcon = th.querySelector('i');
            if (activeIcon) {
                activeIcon.className = currentSortDirection === 'asc' ? 'fa-solid fa-sort-up' : 'fa-solid fa-sort-down';
            }

            renderTable();
        });
    });

    // Event Listeners de Filtros
    searchInput.addEventListener('input', renderTable);
    filterType.addEventListener('change', renderTable);
    filterStatus.addEventListener('change', renderTable);

    /* ==========================================================================
       6. MODAL DE CADASTRO / EDIÇÃO E LÓGICA DE DADOS DINÂMICOS
       ========================================================================== */
    
    // Abrir modal em modo de Criação
    function openCreateModal() {
        elementForm.reset();
        fieldId.value = '';
        modalTitle.innerHTML = '<i class="fa-solid fa-folder-plus"></i> Novo Elemento Estrutural';
        
        // Resetar Campos Condicionais
        toggleDynamicFields();
        fieldOverrideWeight.checked = false;
        fieldPesoKg.readOnly = true;

        elementModal.classList.add('open');
    }

    // Abrir modal em modo de Edição
    function openEditModal(el) {
        fieldId.value = el.id;
        fieldIdPeca.value = el.id_peca;
        fieldTipo.value = el.tipo;
        fieldDescricao.value = el.descricao || '';
        fieldComprimento.value = el.comprimento_m || '';
        
        if (el.tipo === 'Painel CLT') {
            fieldLarguraM.value = el.largura_m || '';
            fieldEspessuraMm.value = el.espessura_mm || '';
            fieldLarguraMm.value = '';
            fieldAlturaMm.value = '';
        } else {
            fieldLarguraM.value = '';
            fieldEspessuraMm.value = '';
            fieldLarguraMm.value = el.largura_mm || '';
            fieldAlturaMm.value = el.altura_mm || '';
        }

        fieldPesoKg.value = el.peso_kg || '';
        fieldOverrideWeight.checked = false; // Sempre falso por padrão
        fieldPesoKg.readOnly = true;
        fieldStatusKanban.value = el.status_kanban;
        fieldSequencia.value = el.sequencia_montagem;
        fieldStatusLogistica.value = el.status_logistica || '';

        modalTitle.innerHTML = `<i class="fa-solid fa-edit"></i> Editar Elemento: ${el.id_peca}`;
        
        toggleDynamicFields();
        elementModal.classList.add('open');
    }

    // Fechar modal
    function closeModal() {
        elementModal.classList.remove('open');
    }

    // Alterna a visibilidade dos campos de dimensões baseado no Tipo (CLT vs Glulam)
    function toggleDynamicFields() {
        const tipo = fieldTipo.value;
        const cltFields = document.querySelectorAll('.clt-field');
        const glulamFields = document.querySelectorAll('.glulam-field');

        if (tipo === 'Painel CLT') {
            cltFields.forEach(el => el.style.display = 'flex');
            glulamFields.forEach(el => el.style.display = 'none');
            
            // Tornar os campos requeridos dependendo da visualização
            document.getElementById('field-largura-m').required = true;
            document.getElementById('field-espessura-mm').required = true;
            document.getElementById('field-largura-mm').required = false;
            document.getElementById('field-altura-mm').required = false;
        } else {
            cltFields.forEach(el => el.style.display = 'none');
            glulamFields.forEach(el => el.style.display = 'flex');

            document.getElementById('field-largura-m').required = false;
            document.getElementById('field-espessura-mm').required = false;
            document.getElementById('field-largura-mm').required = true;
            document.getElementById('field-altura-mm').required = true;
        }
        
        // Recalcular peso
        autoCalculateWeight();
    }

    // Cálculo reativo inteligente do peso estimado no cliente
    function autoCalculateWeight() {
        if (fieldOverrideWeight.checked) return; // Se sobrescrito manualmente, não faz nada

        const tipo = fieldTipo.value;
        const comprimento = parseFloat(fieldComprimento.value) || 0.0;
        
        let volume = 0.0;
        let peso = 0.0;

        if (tipo === 'Painel CLT') {
            const larguraM = parseFloat(fieldLarguraM.value) || 0.0;
            const espessuraMm = parseFloat(fieldEspessuraMm.value) || 0.0;
            
            // CLT: comprimento * largura * (espessura / 1000)
            volume = comprimento * larguraM * (espessuraMm / 1000.0);
            peso = volume * 500.0; // Densidade média do CLT
        } else {
            const larguraMm = parseFloat(fieldLarguraMm.value) || 0.0;
            const alturaMm = parseFloat(fieldAlturaMm.value) || 0.0;
            
            // Glulam: comprimento * (largura / 1000) * (altura / 1000)
            volume = comprimento * (larguraMm / 1000.0) * (alturaMm / 1000.0);
            peso = volume * 550.0; // Densidade média do Glulam
        }

        fieldPesoKg.value = peso > 0 ? peso.toFixed(1) : '';
    }

    // Event Listeners dos formulários
    btnAddElements.forEach(btn => btn.addEventListener('click', openCreateModal));
    btnCloseModal.addEventListener('click', closeModal);
    btnCancelModal.addEventListener('click', closeModal);
    
    fieldTipo.addEventListener('change', toggleDynamicFields);
    
    // Inputs de entrada escutam mudanças para atualizar o peso reativamente
    const weightInputs = [fieldComprimento, fieldLarguraM, fieldEspessuraMm, fieldLarguraMm, fieldAlturaMm];
    weightInputs.forEach(input => input.addEventListener('input', autoCalculateWeight));

    // Checkbox de sobrescrita de peso
    fieldOverrideWeight.addEventListener('change', () => {
        const override = fieldOverrideWeight.checked;
        fieldPesoKg.readOnly = !override;
        if (!override) {
            autoCalculateWeight();
        }
    });

    // Submissão do Formulário (Salvar Elemento)
    elementForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = fieldId.value;
        const payload = {
            id_peca: fieldIdPeca.value.toUpperCase().trim(),
            tipo: fieldTipo.value,
            descricao: fieldDescricao.value.trim(),
            comprimento_m: parseFloat(fieldComprimento.value) || 0.0,
            status_kanban: fieldStatusKanban.value,
            sequencia_montagem: parseInt(fieldSequencia.value) || 0,
            status_logistica: fieldStatusLogistica.value.trim() || null
        };

        // Condicionais de dimensões
        if (payload.tipo === 'Painel CLT') {
            payload.largura_m = parseFloat(fieldLarguraM.value) || 0.0;
            payload.espessura_mm = parseFloat(fieldEspessuraMm.value) || 0.0;
            payload.largura_mm = null;
            payload.altura_mm = null;
        } else {
            payload.largura_m = null;
            payload.espessura_mm = null;
            payload.largura_mm = parseFloat(fieldLarguraMm.value) || 0.0;
            payload.altura_mm = parseFloat(fieldAlturaMm.value) || 0.0;
        }

        // Peso
        payload.peso_kg = parseFloat(fieldPesoKg.value) || 0.0;

        // Se o status logístico estiver em branco, define automaticamente
        if (!payload.status_logistica) {
            if (payload.status_kanban === 'Obra') {
                payload.status_logistica = 'No Canteiro (Aguardando Içamento)';
            } else if (payload.status_kanban === 'Fábrica') {
                payload.status_logistica = 'Em Produção (Prensa CNC)';
            } else {
                payload.status_logistica = `Planejado (${payload.status_kanban})`;
            }
        }

        if (isOfflineMode) {
            // Operação local no LocalStorage
            if (id) {
                // Modo Edição
                const numericId = parseInt(id);
                const idx = allElements.findIndex(el => el.id === numericId);
                if (idx !== -1) {
                    // Validar código de peça exclusivo entre outros registros
                    const duplicate = allElements.find(el => el.id !== numericId && el.id_peca === payload.id_peca);
                    if (duplicate) {
                        showToast(`O código de peça '${payload.id_peca}' já está sendo utilizado!`, 'error');
                        return;
                    }
                    payload.id = numericId;
                    allElements[idx] = payload;
                    showToast(`Peça ${payload.id_peca} atualizada com sucesso! (Local)`, 'success');
                }
            } else {
                // Modo Cadastro
                const duplicate = allElements.find(el => el.id_peca === payload.id_peca);
                if (duplicate) {
                    showToast(`O código de peça '${payload.id_peca}' já existe!`, 'error');
                    return;
                }
                
                payload.id = allElements.length > 0 ? Math.max(...allElements.map(el => el.id)) + 1 : 1;
                allElements.push(payload);
                showToast(`Nova peça ${payload.id_peca} cadastrada! (Local)`, 'success');
            }

            localStorage.setItem('timbertrack_elements', JSON.stringify(allElements));
            closeModal();

            // Atualizar aba ativa
            if (activeTab === 'dashboard-tab') loadDashboardData();
            else if (activeTab === 'kanban-tab') loadKanbanBoard();
            else if (activeTab === 'table-tab') loadTableData();

        } else {
            // Operação Online na API REST Flask
            try {
                let response;
                if (id) {
                    response = await fetch(`${API_URL}/elements/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                } else {
                    response = await fetch(`${API_URL}/elements`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Erro ao salvar peça no servidor.');
                }

                showToast(`Peça ${data.id_peca} salva com sucesso!`, 'success');
                closeModal();
                
                if (activeTab === 'dashboard-tab') loadDashboardData();
                else if (activeTab === 'kanban-tab') loadKanbanBoard();
                else if (activeTab === 'table-tab') loadTableData();
                
            } catch (error) {
                console.error('Erro ao enviar dados ao backend:', error);
                showToast(error.message || 'Erro ao salvar elemento estrutural.', 'error');
            }
        }
    });

    // Exclusão de Peça com diálogo de confirmação
    function confirmDelete(id, idPeca) {
        if (confirm(`Tem certeza de que deseja remover permanentemente a peça '${idPeca}' do projeto?`)) {
            executeDelete(id, idPeca);
        }
    }

    async function executeDelete(id, idPeca) {
        if (isOfflineMode) {
            // Excluir localmente
            allElements = allElements.filter(el => el.id !== id);
            localStorage.setItem('timbertrack_elements', JSON.stringify(allElements));
            showToast(`Peça ${idPeca} removida com sucesso (Local).`, 'success');
            
            if (activeTab === 'dashboard-tab') loadDashboardData();
            else if (activeTab === 'kanban-tab') loadKanbanBoard();
            else if (activeTab === 'table-tab') loadTableData();
        } else {
            // Excluir via API Flask
            try {
                const response = await fetch(`${API_URL}/elements/${id}`, {
                    method: 'DELETE'
                });

                if (!response.ok) throw new Error();
                
                showToast(`Peça ${idPeca} excluída do banco SQLite.`, 'success');
                
                if (activeTab === 'dashboard-tab') loadDashboardData();
                else if (activeTab === 'kanban-tab') loadKanbanBoard();
                else if (activeTab === 'table-tab') loadTableData();
            } catch (error) {
                console.error('Erro ao excluir no backend:', error);
                showToast('Erro ao remover elemento do projeto.', 'error');
            }
        }
    }

    /* ==========================================================================
       7. TOAST POPUPS NOTIFICATIONS UTILITIES
       ========================================================================== */
    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        
        // Determinar ícone
        let iconClass = 'fa-solid fa-circle-info';
        if (type === 'success') iconClass = 'fa-solid fa-circle-check';
        else if (type === 'error') iconClass = 'fa-solid fa-triangle-exclamation';

        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <i class="${iconClass}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Forçar refluxo para acionar transição
        toast.offsetHeight;
        toast.classList.add('show');

        // Remover depois de 4 segundos
        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => {
                toast.remove();
            });
        }, 4000);
    }
});
