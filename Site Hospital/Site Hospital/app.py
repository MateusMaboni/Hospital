from flask import Flask, render_template, request, jsonify, session
import mysql.connector
import random

app = Flask(__name__)
app.secret_key = "troque-essa-chave"

# =========================
# CONEXÃO BANCO (CORRIGIDA)
# =========================
def conectar():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="@Xi95ghg8",  # 🔥 SUA SENHA REAL AQUI
        database="hospital_novo"
    )

# =========================
# HOME
# =========================
@app.route("/")
def inicio():
    return render_template("inicio.html")

# =========================
# CADASTRO
# =========================
@app.route("/cadastro")
def cadastro():
    return render_template("cadastro.html")


@app.route("/cadastrar", methods=["POST"])
def cadastrar():

    try:
        nome = request.form.get("nome")
        cpf = request.form.get("cpf")

        if not nome or not cpf:
            return jsonify({"erro": "dados inválidos"}), 400

        codigo = str(random.randint(100000, 999999))

        db = conectar()
        cursor = db.cursor()

        cursor.execute("""
            INSERT INTO paciente (codigo_atendimento, nome, cpf, data_entrada)
            VALUES (%s, %s, %s, NOW())
        """, (codigo, nome, cpf))

        db.commit()
        cursor.close()
        db.close()

        return jsonify({"codigo": codigo})

    except Exception as e:
        print("ERRO /cadastrar:", e)
        return jsonify({"erro": "erro no servidor"}), 500


# =========================
# PG1 (CONSULTA CÓDIGO)
# =========================
@app.route("/pg1")
def pg1():
    return render_template("Pg1.html")


# =========================
# ACOMPANHAMENTO
# =========================
@app.route("/acompanhamento")
def acompanhamento():

    codigo = request.args.get("codigo")

    db = conectar()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT * FROM paciente
        WHERE codigo_atendimento=%s
    """, (codigo,))

    paciente = cursor.fetchone()

    if not paciente:
        return "Paciente não encontrado"

    cursor.execute("""
    SELECT
        a.status_etapa,
        e.nome_etapa,
        a.descricao,
        a.horario,
        m.nome AS medico_nome
    FROM andamento a
    JOIN etapa e ON e.id_etapa = a.id_etapa
    LEFT JOIN medico m ON m.id_medico = a.id_medico
    WHERE a.id_paciente=%s
    ORDER BY a.id_andamento DESC
""", (paciente["id_paciente"],))

    etapas = cursor.fetchall()

    cursor.close()
    db.close()

    return render_template("Pg2.html", paciente=paciente, etapas=etapas)


# =========================
# LOGIN MÉDICO (CORRIGIDO)
# =========================
@app.route("/login-medico", methods=["GET", "POST"])
def login_medico():

    if request.method == "GET":
        return render_template("login_medico.html")

    crm = request.form.get("crm")
    senha = request.form.get("senha")

    db = conectar()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT * FROM medico
        WHERE crm=%s AND senha_hash=%s
    """, (crm, senha))

    medico = cursor.fetchone()

    cursor.close()
    db.close()

    if not medico:
        return jsonify({"ok": False}), 401

    session["medico"] = medico["id_medico"]

    return jsonify({"ok": True})


# =========================
# PAINEL MÉDICO
# =========================
@app.route("/painel-medico")
def painel_medico():

    if "medico" not in session:
        return render_template("login_medico.html")

    return render_template("painel_medico.html")


# =========================
# CRIAR ETAPA
# =========================
@app.route("/criar-etapa", methods=["POST"])
def criar_etapa():

    nome_etapa = request.form.get("nome_etapa", "").strip()

    if not nome_etapa:
        return jsonify({"ok": False, "erro": "nome obrigatório"}), 400

    db = conectar()
    cursor = db.cursor()

    cursor.execute("""
        INSERT INTO etapa (nome_etapa)
        VALUES (%s)
    """, (nome_etapa,))

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"ok": True})


# =========================
# LISTAR ETAPAS
# =========================
@app.route("/listar-etapas")
def listar_etapas():

    db = conectar()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT id_etapa, nome_etapa
        FROM etapa
        ORDER BY nome_etapa
    """)

    etapas = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(etapas)


# =========================
# ATUALIZAR PACIENTE
# =========================
@app.route("/atualizar-paciente", methods=["POST"])
def atualizar_paciente():

    ...
    return jsonify({"ok": True})


# =========================
# BUSCAR ANDAMENTOS
# =========================
@app.route("/buscar-andamentos")
def buscar_andamentos():

    codigo = request.args.get("codigo")

    db = conectar()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT
            a.id_andamento,
            e.nome_etapa,
            a.descricao,
            a.status_etapa
        FROM andamento a
        JOIN etapa e ON e.id_etapa = a.id_etapa
        JOIN paciente p ON p.id_paciente = a.id_paciente
        WHERE p.codigo_atendimento=%s
        ORDER BY a.id_andamento DESC
    """, (codigo,))

    dados = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(dados)


# =========================
# BUSCAR ANDAMENTO
# =========================
@app.route("/buscar-andamento")
def buscar_andamento():

    id_andamento = request.args.get("id")

    db = conectar()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT *
        FROM andamento
        WHERE id_andamento=%s
    """, (id_andamento,))

    dado = cursor.fetchone()

    cursor.close()
    db.close()

    return jsonify(dado)


# =========================
# EDITAR ANDAMENTO
# =========================
@app.route("/editar-andamento", methods=["POST"])
def editar_andamento():

    id_andamento = request.form.get("id_andamento")
    descricao = request.form.get("descricao")
    status = request.form.get("status")

    db = conectar()
    cursor = db.cursor()

    cursor.execute("""
        UPDATE andamento
        SET
            descricao=%s,
            status_etapa=%s
        WHERE id_andamento=%s
    """, (
        descricao,
        status,
        id_andamento
    ))

    db.commit()

    cursor.close()
    db.close()

    return jsonify({"ok": True})



# =========================
# RUN
# =========================
if __name__ == "__main__":
    app.run(debug=True)