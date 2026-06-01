import os
import sqlite3
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder='.', static_url_path='')

DATABASE = 'timbertrack.db'

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def map_logistica_to_kanban(status_logistica):
    if status_logistica == "Instalado":
        return "Obra"
    elif status_logistica == "No Canteiro (Aguardando Içamento)":
        return "Obra"
    elif status_logistica == "Em Trânsito":
        return "Obra"
    elif status_logistica in ["Pronto para Embarque", "Em Produção (Prensa CNC)"]:
        return "Fábrica"
    else:
        return "LOD 300"

def calculate_weight(tipo, comprimento, largura_m=None, largura_mm=None, espessura_mm=None, altura_mm=None):
    try:
        comprimento = float(comprimento) if comprimento else 0.0
        if "CLT" in tipo:
            largura = float(largura_m) if largura_m else 0.0
            espessura = float(espessura_mm) if espessura_mm else 0.0
            # Volume = comprimento * largura * (espessura / 1000)
            # CLT standard density is approx 500 kg/m3
            volume = comprimento * largura * (espessura / 1000.0)
            return round(volume * 500.0, 1)
        else:
            # Glulam: width and height are in mm
            largura = float(largura_mm) if largura_mm else 0.0
            altura = float(altura_mm) if altura_mm else 0.0
            # Volume = comprimento * (largura / 1000) * (altura / 1000)
            # Glulam standard density is approx 550 kg/m3
            volume = comprimento * (largura / 1000.0) * (altura / 1000.0)
            return round(volume * 550.0, 1)
    except Exception:
        return 0.0

def init_db():
    db_exists = os.path.exists(DATABASE)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS elements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            id_peca TEXT UNIQUE NOT NULL,
            tipo TEXT NOT NULL,
            descricao TEXT,
            comprimento_m REAL,
            largura_m REAL,
            largura_mm REAL,
            espessura_mm REAL,
            altura_mm REAL,
            peso_kg REAL,
            status_logistica TEXT,
            sequencia_montagem INTEGER,
            status_kanban TEXT NOT NULL
        )
    ''')
    conn.commit()

    # Seed database if it's empty
    cursor.execute('SELECT COUNT(*) FROM elements')
    if cursor.fetchone()[0] == 0:
        try:
            rich_mock_elements = [
                {
                    "id_peca": "CLT-FL-001",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Piso 5-Ply",
                    "comprimento_m": 12.00,
                    "largura_m": 2.44,
                    "espessura_mm": 175,
                    "peso_kg": 2562.0,
                    "status_logistica": "Pronto para Embarque",
                    "sequencia_montagem": 1,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "CLT-RF-045",
                    "tipo": "Painel CLT",
                    "descricao": "Painel de Cobertura 3-Ply",
                    "comprimento_m": 18.28,
                    "largura_m": 3.65,
                    "espessura_mm": 105,
                    "peso_kg": 3503.0,
                    "status_logistica": "Em Produção (Prensa CNC)",
                    "sequencia_montagem": 6,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "GL-BM-102",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga Principal",
                    "comprimento_m": 15.00,
                    "largura_mm": 216,
                    "altura_mm": 694,
                    "peso_kg": 1237.0,
                    "status_logistica": "Em Trânsito",
                    "sequencia_montagem": 2,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "GL-BM-103",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga Secundária",
                    "comprimento_m": 8.00,
                    "largura_mm": 171,
                    "altura_mm": 344,
                    "peso_kg": 259.0,
                    "status_logistica": "No Canteiro (Aguardando Içamento)",
                    "sequencia_montagem": 3,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "GL-COL-010",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar Térreo",
                    "comprimento_m": 4.00,
                    "largura_mm": 311,
                    "altura_mm": 309,
                    "peso_kg": 211.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 0,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "CLT-WL-022",
                    "tipo": "Painel CLT",
                    "descricao": "Parede de Cisalhamento 5-Ply",
                    "comprimento_m": 9.00,
                    "largura_m": 3.00,
                    "espessura_mm": 175,
                    "peso_kg": 2362.5,
                    "status_logistica": "Pronto para Embarque",
                    "sequencia_montagem": 4,
                    "status_kanban": "LOD 300"
                },
                {
                    "id_peca": "CLT-FL-002",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Piso 5-Ply",
                    "comprimento_m": 10.50,
                    "largura_m": 2.44,
                    "espessura_mm": 175,
                    "peso_kg": 2242.0,
                    "status_logistica": "Pronto para Embarque",
                    "sequencia_montagem": 5,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "CLT-FL-003",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Piso 7-Ply",
                    "comprimento_m": 14.00,
                    "largura_m": 2.44,
                    "espessura_mm": 240,
                    "peso_kg": 4100.0,
                    "status_logistica": "Planejado (LOD 400)",
                    "sequencia_montagem": 12,
                    "status_kanban": "LOD 400"
                },
                {
                    "id_peca": "CLT-FL-004",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Piso 5-Ply",
                    "comprimento_m": 12.00,
                    "largura_m": 2.44,
                    "espessura_mm": 175,
                    "peso_kg": 2562.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 8,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "CLT-FL-005",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Piso 5-Ply",
                    "comprimento_m": 8.00,
                    "largura_m": 2.44,
                    "espessura_mm": 175,
                    "peso_kg": 1708.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 7,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "CLT-RF-046",
                    "tipo": "Painel CLT",
                    "descricao": "Painel de Cobertura 3-Ply",
                    "comprimento_m": 15.00,
                    "largura_m": 2.44,
                    "espessura_mm": 105,
                    "peso_kg": 1922.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 15,
                    "status_kanban": "LOD 350"
                },
                {
                    "id_peca": "CLT-RF-047",
                    "tipo": "Painel CLT",
                    "descricao": "Painel de Cobertura 3-Ply",
                    "comprimento_m": 12.00,
                    "largura_m": 2.44,
                    "espessura_mm": 105,
                    "peso_kg": 1537.0,
                    "status_logistica": "Planejado (LOD 300)",
                    "sequencia_montagem": 18,
                    "status_kanban": "LOD 300"
                },
                {
                    "id_peca": "CLT-WL-023",
                    "tipo": "Painel CLT",
                    "descricao": "Parede Divisória 3-Ply",
                    "comprimento_m": 3.20,
                    "largura_m": 3.00,
                    "espessura_mm": 100,
                    "peso_kg": 480.0,
                    "status_logistica": "No Canteiro (Aguardando Içamento)",
                    "sequencia_montagem": 10,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "CLT-WL-024",
                    "tipo": "Painel CLT",
                    "descricao": "Parede Divisória 3-Ply",
                    "comprimento_m": 4.50,
                    "largura_m": 3.00,
                    "espessura_mm": 100,
                    "peso_kg": 675.0,
                    "status_logistica": "No Canteiro (Aguardando Içamento)",
                    "sequencia_montagem": 11,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "CLT-WL-025",
                    "tipo": "Painel CLT",
                    "descricao": "Parede Externa 5-Ply",
                    "comprimento_m": 6.00,
                    "largura_m": 3.00,
                    "espessura_mm": 150,
                    "peso_kg": 1350.0,
                    "status_logistica": "Planejado (LOD 400)",
                    "sequencia_montagem": 14,
                    "status_kanban": "LOD 400"
                },
                {
                    "id_peca": "GL-BM-104",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga Principal Norte",
                    "comprimento_m": 12.00,
                    "largura_mm": 216,
                    "altura_mm": 694,
                    "peso_kg": 990.0,
                    "status_logistica": "Pronto para Embarque",
                    "sequencia_montagem": 9,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "GL-BM-105",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga Principal Sul",
                    "comprimento_m": 12.00,
                    "largura_mm": 216,
                    "altura_mm": 694,
                    "peso_kg": 990.0,
                    "status_logistica": "Pronto para Embarque",
                    "sequencia_montagem": 13,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "GL-BM-106",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga Cantilever",
                    "comprimento_m": 6.00,
                    "largura_mm": 171,
                    "altura_mm": 520,
                    "peso_kg": 294.0,
                    "status_logistica": "Planejado (LOD 400)",
                    "sequencia_montagem": 16,
                    "status_kanban": "LOD 400"
                },
                {
                    "id_peca": "GL-BM-107",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga de Travamento",
                    "comprimento_m": 5.50,
                    "largura_mm": 137,
                    "altura_mm": 300,
                    "peso_kg": 124.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 17,
                    "status_kanban": "LOD 350"
                },
                {
                    "id_peca": "GL-BM-108",
                    "tipo": "Viga Glulam",
                    "descricao": "Viga de Borda",
                    "comprimento_m": 10.00,
                    "largura_mm": 171,
                    "altura_mm": 450,
                    "peso_kg": 423.0,
                    "status_logistica": "Planejado (LOD 300)",
                    "sequencia_montagem": 19,
                    "status_kanban": "LOD 300"
                },
                {
                    "id_peca": "GL-BM-109",
                    "tipo": "Viga Glulam",
                    "descricao": "Terça de Cobertura A",
                    "comprimento_m": 7.50,
                    "largura_mm": 114,
                    "altura_mm": 250,
                    "peso_kg": 118.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 20,
                    "status_kanban": "LOD 350"
                },
                {
                    "id_peca": "GL-BM-110",
                    "tipo": "Viga Glulam",
                    "descricao": "Terça de Cobertura B",
                    "comprimento_m": 7.50,
                    "largura_mm": 114,
                    "altura_mm": 250,
                    "peso_kg": 118.0,
                    "status_logistica": "Planejado (LOD 300)",
                    "sequencia_montagem": 21,
                    "status_kanban": "LOD 300"
                },
                {
                    "id_peca": "GL-COL-011",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar Térreo Interno",
                    "comprimento_m": 4.00,
                    "largura_mm": 311,
                    "altura_mm": 309,
                    "peso_kg": 211.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 22,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "GL-COL-012",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar Térreo Fachada",
                    "comprimento_m": 4.00,
                    "largura_mm": 311,
                    "altura_mm": 309,
                    "peso_kg": 211.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 23,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "GL-COL-013",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar 1º Pavimento",
                    "comprimento_m": 3.60,
                    "largura_mm": 267,
                    "altura_mm": 265,
                    "peso_kg": 140.0,
                    "status_logistica": "Em Produção (Prensa CNC)",
                    "sequencia_montagem": 24,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "GL-COL-014",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar 1º Pavimento",
                    "comprimento_m": 3.60,
                    "largura_mm": 267,
                    "altura_mm": 265,
                    "peso_kg": 140.0,
                    "status_logistica": "Em Produção (Prensa CNC)",
                    "sequencia_montagem": 25,
                    "status_kanban": "Fábrica"
                },
                {
                    "id_peca": "GL-COL-015",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar 1º Pavimento Fachada",
                    "comprimento_m": 3.60,
                    "largura_mm": 267,
                    "altura_mm": 265,
                    "peso_kg": 140.0,
                    "status_logistica": "Planejado (LOD 400)",
                    "sequencia_montagem": 26,
                    "status_kanban": "LOD 400"
                },
                {
                    "id_peca": "GL-COL-016",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar 2º Pavimento",
                    "comprimento_m": 3.60,
                    "largura_mm": 222,
                    "altura_mm": 220,
                    "peso_kg": 97.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 27,
                    "status_kanban": "LOD 350"
                },
                {
                    "id_peca": "GL-COL-017",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar 2º Pavimento Interno",
                    "comprimento_m": 3.60,
                    "largura_mm": 222,
                    "altura_mm": 220,
                    "peso_kg": 97.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 28,
                    "status_kanban": "LOD 350"
                },
                {
                    "id_peca": "GL-COL-018",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar Atrium Alto",
                    "comprimento_m": 8.50,
                    "largura_mm": 355,
                    "altura_mm": 350,
                    "peso_kg": 581.0,
                    "status_logistica": "Planejado (LOD 400)",
                    "sequencia_montagem": 29,
                    "status_kanban": "LOD 400"
                },
                {
                    "id_peca": "GL-COL-019",
                    "tipo": "Pilar Glulam",
                    "descricao": "Pilar Contravento",
                    "comprimento_m": 4.50,
                    "largura_mm": 267,
                    "altura_mm": 265,
                    "peso_kg": 175.0,
                    "status_logistica": "Planejado (LOD 300)",
                    "sequencia_montagem": 30,
                    "status_kanban": "LOD 300"
                },
                {
                    "id_peca": "CLT-FL-006",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Sacada 5-Ply",
                    "comprimento_m": 4.00,
                    "largura_m": 1.80,
                    "espessura_mm": 140,
                    "peso_kg": 504.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 31,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "CLT-FL-007",
                    "tipo": "Painel CLT",
                    "descricao": "Laje de Sacada 5-Ply",
                    "comprimento_m": 4.00,
                    "largura_m": 1.80,
                    "espessura_mm": 140,
                    "peso_kg": 504.0,
                    "status_logistica": "Instalado",
                    "sequencia_montagem": 32,
                    "status_kanban": "Obra"
                },
                {
                    "id_peca": "GL-BM-111",
                    "tipo": "Viga Glulam",
                    "descricao": "Contraventamento em X",
                    "comprimento_m": 6.50,
                    "largura_mm": 171,
                    "altura_mm": 171,
                    "peso_kg": 105.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 33,
                    "status_kanban": "LOD 350"
                },
                {
                    "id_peca": "GL-BM-112",
                    "tipo": "Viga Glulam",
                    "descricao": "Contraventamento em X",
                    "comprimento_m": 6.50,
                    "largura_mm": 171,
                    "altura_mm": 171,
                    "peso_kg": 105.0,
                    "status_logistica": "Planejado (LOD 350)",
                    "sequencia_montagem": 34,
                    "status_kanban": "LOD 350"
                }
            ]

            for el in rich_mock_elements:
                cursor.execute('''
                    INSERT INTO elements (
                        id_peca, tipo, descricao, comprimento_m, largura_m, largura_mm, espessura_mm, altura_mm, peso_kg, status_logistica, sequencia_montagem, status_kanban
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    el.get('id_peca'),
                    el.get('tipo'),
                    el.get('descricao'),
                    el.get('comprimento_m'),
                    el.get('largura_m'),
                    el.get('largura_mm'),
                    el.get('espessura_mm'),
                    el.get('altura_mm'),
                    el.get('peso_kg'),
                    el.get('status_logistica'),
                    el.get('sequencia_montagem'),
                    el.get('status_kanban')
                ))
            conn.commit()
            print("Banco de dados SQLite populado com rica variedade de dados mockados (35 peças) com sucesso!")
        except Exception as e:
            print(f"Erro ao popular banco de dados: {e}")
    conn.close()

# Servir Frontend
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

# Endpoints da API REST
@app.route('/api/elements', methods=['GET'])
def get_elements():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM elements ORDER BY sequencia_montagem ASC, id_peca ASC')
    elements = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(elements)

@app.route('/api/elements', methods=['POST'])
def add_element():
    data = request.json
    if not data or not data.get('id_peca') or not data.get('tipo'):
        return jsonify({"error": "Código da Peça e Tipo são obrigatórios."}), 400

    conn = get_db()
    cursor = conn.cursor()
    
    # Check uniqueness of id_peca
    cursor.execute('SELECT id FROM elements WHERE id_peca = ?', (data['id_peca'],))
    if cursor.fetchone():
        conn.close()
        return jsonify({"error": f"O código de peça '{data['id_peca']}' já existe."}), 400

    # Calculate weight if not provided or zero
    peso = data.get('peso_kg')
    if not peso or float(peso) == 0.0:
        peso = calculate_weight(
            data.get('tipo'),
            data.get('comprimento_m'),
            largura_m=data.get('largura_m'),
            largura_mm=data.get('largura_mm'),
            espessura_mm=data.get('espessura_mm'),
            altura_mm=data.get('altura_mm')
        )
    else:
        peso = float(peso)

    status_kanban = data.get('status_kanban', 'LOD 300')
    
    # Map status_logistica if not provided
    status_log = data.get('status_logistica')
    if not status_log:
        if status_kanban == 'Obra':
            status_log = 'No Canteiro (Aguardando Içamento)'
        elif status_kanban == 'Fábrica':
            status_log = 'Em Produção (Prensa CNC)'
        else:
            status_log = 'Planejado (LOD 300)'

    try:
        cursor.execute('''
            INSERT INTO elements (
                id_peca, tipo, descricao, comprimento_m, largura_m, largura_mm, espessura_mm, altura_mm, peso_kg, status_logistica, sequencia_montagem, status_kanban
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data['id_peca'],
            data['tipo'],
            data.get('descricao', ''),
            float(data.get('comprimento_m')) if data.get('comprimento_m') else None,
            float(data.get('largura_m')) if data.get('largura_m') else None,
            float(data.get('largura_mm')) if data.get('largura_mm') else None,
            float(data.get('espessura_mm')) if data.get('espessura_mm') else None,
            float(data.get('altura_mm')) if data.get('altura_mm') else None,
            peso,
            status_log,
            int(data.get('sequencia_montagem', 0)),
            status_kanban
        ))
        conn.commit()
        
        # Get the inserted element
        cursor.execute('SELECT * FROM elements WHERE id = ?', (cursor.lastrowid,))
        new_el = dict(cursor.fetchone())
        conn.close()
        return jsonify(new_el), 211
    except Exception as e:
        conn.close()
        return jsonify({"error": f"Erro ao salvar elemento: {str(e)}"}), 500

@app.route('/api/elements/<int:el_id>', methods=['PUT'])
def update_element(el_id):
    data = request.json
    if not data:
        return jsonify({"error": "Dados inválidos."}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM elements WHERE id = ?', (el_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        return jsonify({"error": "Elemento não encontrado."}), 404

    existing = dict(existing)
    
    # Determine weight calculation
    tipo = data.get('tipo', existing['tipo'])
    comprimento = data.get('comprimento_m', existing['comprimento_m'])
    largura_m = data.get('largura_m', existing['largura_m'])
    largura_mm = data.get('largura_mm', existing['largura_mm'])
    espessura_mm = data.get('espessura_mm', existing['espessura_mm'])
    altura_mm = data.get('altura_mm', existing['altura_mm'])
    
    peso = data.get('peso_kg')
    if peso is None or float(peso) == 0.0:
        peso = calculate_weight(tipo, comprimento, largura_m, largura_mm, espessura_mm, altura_mm)
    else:
        peso = float(peso)

    # Automatically set status_logistica if status_kanban changes and logistics is not provided
    status_kanban = data.get('status_kanban', existing['status_kanban'])
    status_log = data.get('status_logistica', existing['status_logistica'])
    if 'status_kanban' in data and 'status_logistica' not in data:
        # If user dragged Kanban, update logistics helper
        if status_kanban == 'Obra':
            status_log = 'No Canteiro (Aguardando Içamento)' if existing['status_logistica'] not in ['Instalado', 'No Canteiro (Aguardando Içamento)'] else existing['status_logistica']
        elif status_kanban == 'Fábrica':
            status_log = 'Em Produção (Prensa CNC)' if existing['status_logistica'] not in ['Pronto para Embarque', 'Em Produção (Prensa CNC)'] else existing['status_logistica']
        elif status_kanban in ['LOD 300', 'LOD 350', 'LOD 400']:
            status_log = f'Planejado ({status_kanban})'

    try:
        cursor.execute('''
            UPDATE elements SET
                id_peca = ?,
                tipo = ?,
                descricao = ?,
                comprimento_m = ?,
                largura_m = ?,
                largura_mm = ?,
                espessura_mm = ?,
                altura_mm = ?,
                peso_kg = ?,
                status_logistica = ?,
                sequencia_montagem = ?,
                status_kanban = ?
            WHERE id = ?
        ''', (
            data.get('id_peca', existing['id_peca']),
            tipo,
            data.get('descricao', existing['descricao']),
            float(comprimento) if comprimento is not None else None,
            float(largura_m) if largura_m is not None else None,
            float(largura_mm) if largura_mm is not None else None,
            float(espessura_mm) if espessura_mm is not None else None,
            float(altura_mm) if altura_mm is not None else None,
            peso,
            status_log,
            int(data.get('sequencia_montagem', existing['sequencia_montagem'] or 0)),
            status_kanban,
            el_id
        ))
        conn.commit()
        
        cursor.execute('SELECT * FROM elements WHERE id = ?', (el_id,))
        updated_el = dict(cursor.fetchone())
        conn.close()
        return jsonify(updated_el)
    except Exception as e:
        conn.close()
        return jsonify({"error": f"Erro ao atualizar elemento: {str(e)}"}), 500

@app.route('/api/elements/<int:el_id>', methods=['DELETE'])
def delete_element(el_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM elements WHERE id = ?', (el_id,))
    if not cursor.fetchone():
        conn.close()
        return jsonify({"error": "Elemento não encontrado."}), 404

    cursor.execute('DELETE FROM elements WHERE id = ?', (el_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Elemento excluído com sucesso."})

@app.route('/api/dashboard/stats', methods=['GET'])
def get_stats():
    conn = get_db()
    cursor = conn.cursor()
    
    # 1. Basic numbers
    cursor.execute('SELECT COUNT(*), SUM(peso_kg) FROM elements')
    count, total_weight = cursor.fetchone()
    total_weight = round((total_weight or 0.0) / 1000.0, 2) # in Metric Tons

    # 2. Counts per Kanban status
    stages = ['LOD 300', 'LOD 350', 'LOD 400', 'Fábrica', 'Obra']
    stage_counts = {stage: 0 for stage in stages}
    cursor.execute('SELECT status_kanban, COUNT(*) FROM elements GROUP BY status_kanban')
    for row in cursor.fetchall():
        if row[0] in stage_counts:
            stage_counts[row[0]] = row[1]

    # 3. Distribution of element types
    cursor.execute('SELECT tipo, COUNT(*), SUM(peso_kg) FROM elements GROUP BY tipo')
    type_stats = []
    for row in cursor.fetchall():
        type_stats.append({
            "tipo": row[0],
            "count": row[1],
            "weight_ton": round((row[2] or 0.0) / 1000.0, 2)
        })

    # 4. Progress metrics
    cursor.execute("SELECT COUNT(*) FROM elements WHERE status_kanban = 'Obra'")
    completed_count = cursor.fetchone()[0]
    completion_rate = round((completed_count / count * 100.0), 1) if count > 0 else 0.0

    conn.close()
    
    return jsonify({
        "total_elements": count,
        "total_weight_ton": total_weight,
        "stage_counts": stage_counts,
        "type_stats": type_stats,
        "completion_rate": completion_rate
    })

if __name__ == '__main__':
    init_db()
    # Runs on default port 5000
    app.run(debug=True, port=5000)
