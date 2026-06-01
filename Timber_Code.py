mock_mass_timber_elements = [
    {
        "id_peca": "CLT-FL-001",
        "tipo": "Painel CLT",
        "descricao": "Laje de Piso 5-Ply",
        "comprimento_m": 12.00,
        "largura_m": 2.44, # 8 ft (otimizado para transporte)
        "espessura_mm": 175,
        "peso_kg": 2562.0, # (12 * 2.44) * 87.5 kg/m²
        "status_logistica": "Pronto para Embarque",
        "sequencia_montagem": 1
    },
    {
        "id_peca": "CLT-RF-045",
        "tipo": "Painel CLT",
        "descricao": "Painel de Cobertura 3-Ply",
        "comprimento_m": 18.28, # Comprimento máximo da prensa (60 ft)
        "largura_m": 3.65, # Largura máxima (12 ft)
        "espessura_mm": 105,
        "peso_kg": 3503.0, # (18.28 * 3.65) * 52.5 kg/m²
        "status_logistica": "Em Produção (Prensa CNC)",
        "sequencia_montagem": 6
    },
    {
        "id_peca": "GL-BM-102",
        "tipo": "Viga Glulam",
        "descricao": "Viga Principal",
        "comprimento_m": 15.00, # Perto do limite do flatbed (53 ft)
        "largura_mm": 216, # 8.5"
        "altura_mm": 694, # (20 lamelas * 35) - 6
        "peso_kg": 1237.0, # (0.216 * 0.694 * 15.00) * 550 kg/m³
        "status_logistica": "Em Trânsito",
        "sequencia_montagem": 2
    },
    {
        "id_peca": "GL-BM-103",
        "tipo": "Viga Glulam",
        "descricao": "Viga Secundária",
        "comprimento_m": 8.00,
        "largura_mm": 171, # 6.75"
        "altura_mm": 344, # (10 lamelas * 35) - 6
        "peso_kg": 259.0, # (0.171 * 0.344 * 8.00) * 550 kg/m³
        "status_logistica": "No Canteiro (Aguardando Içamento)",
        "sequencia_montagem": 3
    },
    {
        "id_peca": "GL-COL-010",
        "tipo": "Pilar Glulam",
        "descricao": "Pilar Térreo",
        "comprimento_m": 4.00,
        "largura_mm": 311, # 12.25"
        "altura_mm": 309, # (9 lamelas * 35) - 6
        "peso_kg": 211.0, # (0.311 * 0.309 * 4.00) * 550 kg/m³
        "status_logistica": "Instalado",
        "sequencia_montagem": 0 
    },
    {
        "id_peca": "CLT-WL-022",
        "tipo": "Painel CLT",
        "descricao": "Parede de Cisalhamento (Shear Wall) 5-Ply",
        "comprimento_m": 9.00,
        "largura_m": 3.00,
        "espessura_mm": 175,
        "peso_kg": 2362.5, # (9 * 3) * 87.5 kg/m²
        "status_logistica": "Pronto para Embarque",
        "sequencia_montagem": 4
    }
]