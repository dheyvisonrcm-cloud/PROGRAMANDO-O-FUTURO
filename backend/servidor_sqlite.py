"""Servidor de teste local da API, com um banco SQLite temporário (sem Neon).

Uso, na pasta backend e com o venv ativo:
    python servidor_sqlite.py

Em outro terminal:
    python testar_api.py http://localhost:8000

Como funciona, sem alterar o database.py:
1. define DB_PORT e uma SECRET_KEY de desenvolvimento, se faltarem;
2. troca database.engine e database.SessionLocal por um SQLite temporário;
3. só então importa o main, que cria as tabelas nesse SQLite;
4. grava os dados de teste (cópia de popular_mvp_postgres.sql e brindes.sql);
5. sobe o uvicorn em localhost:8000.

O arquivo do banco fica numa pasta temporária do sistema e é apagado ao sair
(Ctrl+C); sobras de execuções encerradas à força são apagadas na próxima vez
que o servidor sobe. Cada execução começa com o banco limpo.
"""
import atexit
import glob
import os
import shutil
import sys
import tempfile
import warnings
from decimal import Decimal

# 1. Variáveis mínimas para importar database.py e seguranca.py sem .env do Neon
os.environ.setdefault("DB_PORT", "5432")
os.environ.setdefault("SECRET_KEY", "chave-de-desenvolvimento-local-nao-use-em-producao")

from sqlalchemy import create_engine, event  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

import database  # noqa: E402

# 2. SQLite temporário no lugar do Postgres
# Apaga bancos de execuções anteriores que foram encerradas à força (sem passar pelo atexit)
for sobra in glob.glob(os.path.join(tempfile.gettempdir(), "recgo_teste_*")):
    shutil.rmtree(sobra, ignore_errors=True)

PASTA_TEMP = tempfile.mkdtemp(prefix="recgo_teste_")
CAMINHO_BANCO = os.path.join(PASTA_TEMP, "recgo_teste.sqlite3")

engine = create_engine(
    f"sqlite:///{CAMINHO_BANCO}",
    connect_args={"check_same_thread": False},
)


@event.listens_for(engine, "connect")
def _ligar_chaves_estrangeiras(conexao, _registro):
    # O SQLite só respeita as FOREIGN KEY (e o ON DELETE CASCADE) com este PRAGMA
    cursor = conexao.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


database.engine = engine
database.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# O SQLite não tem tipo decimal nativo; o aviso do SQLAlchemy sobre isso não afeta o teste
warnings.filterwarnings("ignore", message=".*does \\*not\\* support Decimal objects natively.*")


def _apagar_banco():
    engine.dispose()
    shutil.rmtree(PASTA_TEMP, ignore_errors=True)


atexit.register(_apagar_banco)

# 3. Só agora o main: o create_all e o get_db usam o SQLite
import main  # noqa: E402
import models  # noqa: E402

# 4. Dados de teste
# Cópia de database/popular_mvp_postgres.sql, com os códigos antigos e 10 pontos.
# As coordenadas NÃO vêm do script (lá estão NULL): são aproximadas, só para teste.
MONUMENTOS = [
    # (nome, descrição, código do QR, cidade, latitude, longitude)
    ("Catedral de São Salvador do Mundo (Igreja da Sé)", "Igreja da Sé, no Alto da Sé, em Olinda.", "OLI_CATEDRAL_SE", "Olinda", "-8.013600", "-34.854700"),
    ("Caixa d'Água do Alto da Sé (Mirante da Sé)", "Mirante panorâmico no Alto da Sé, em Olinda.", "OLI_MIRANTE_SE", "Olinda", "-8.014100", "-34.855000"),
    ("Mercado do Alto da Sé", "Mercado do Alto da Sé, em Olinda.", "OLI_MERCADO_SE", "Olinda", "-8.013300", "-34.854200"),
    ("Observatório Astronômico do Alto da Sé", "Observatório astronômico no Alto da Sé, em Olinda.", "OLI_OBSERVATORIO", "Olinda", "-8.013000", "-34.853700"),
    ("Casa de Alceu Valença", "Casa de Alceu Valença, ícone da música pernambucana, em Olinda.", "OLI_CASA_ALCEU", "Olinda", "-8.012000", "-34.852500"),
    ("Praça Rio Branco (Praça do Marco Zero)", "Praça do Marco Zero, no Recife Antigo.", "REC_PRACA_MARCO_ZERO", "Recife", "-8.063060", "-34.871110"),
    ("Rosa dos Ventos (Obra de Cícero Dias)", "Obra a céu aberto de Cícero Dias, no Recife.", "REC_ROSA_DOS_VENTOS", "Recife", "-8.063000", "-34.871200"),
    ("Marco Zero de Pernambuco (Marco Escultórico)", "Marco escultórico do Marco Zero de Pernambuco, no Recife.", "REC_MARCO_ZERO_ESCULTURICO", "Recife", "-8.063120", "-34.871000"),
    ("Paço do Frevo", "Espaço cultural dedicado ao frevo, no Recife.", "REC_PACO_DO_FREVO", "Recife", "-8.061200", "-34.871100"),
    ("Museu Cais do Sertão", "Museu dedicado à cultura sertaneja, no Recife.", "REC_CAIS_SERTAO", "Recife", "-8.059700", "-34.869600"),
    ("Igreja de Nossa Senhora da Misericórdia", "Igreja de Nossa Senhora da Misericórdia, em Olinda.", "OLI_MISERICORDIA", "Olinda", "-8.011900", "-34.853300"),
    ("Casario Colonial da Ladeira da Misericórdia", "Casario colonial da Ladeira da Misericórdia, em Olinda.", "OLI_LADEIRA_MISERICORDIA", "Olinda", "-8.012200", "-34.852700"),
    ("Ponte Maurício de Nassau", "Ponte histórica do Recife.", "REC_PONTE_NASSAU", "Recife", "-8.064200", "-34.874200"),
    ("Caixa Cultural Recife", "Centro cultural no Recife.", "REC_CAIXA_CULTURAL", "Recife", "-8.060900", "-34.870200"),
]

TRILHAS = [
    ("Coração do Alto da Sé (Olinda)",
     "Roteiro pelo ponto mais alto e emblemático de Olinda, unindo arquitetura colonial, mirantes panorâmicos e a casa de um ícone da música pernambucana.",
     "Histórica & Cultural",
     ["OLI_CATEDRAL_SE", "OLI_MIRANTE_SE", "OLI_MERCADO_SE", "OLI_OBSERVATORIO", "OLI_CASA_ALCEU"]),
    ("Marco Zero & Cultura Viva (Recife)",
     "Caminhada pelo berço do Recife Antigo passando pelas obras a céu aberto e pelos principais templos do frevo e da cultura sertaneja.",
     "Arte & Cultura Popular",
     ["REC_PRACA_MARCO_ZERO", "REC_ROSA_DOS_VENTOS", "REC_MARCO_ZERO_ESCULTURICO", "REC_PACO_DO_FREVO", "REC_CAIS_SERTAO"]),
    ("Lendas, Ladeiras & Pontes (Recife & Olinda)",
     "Rota de contraste entre as ladeiras históricas de Olinda e os casarões e pontes centenárias do Recife.",
     "Arquitetura & Lendas",
     ["OLI_MISERICORDIA", "OLI_LADEIRA_MISERICORDIA", "REC_PONTE_NASSAU", "REC_CAIXA_CULTURAL"]),
]

MISSOES = [
    ("Guardião do Alto da Sé",
     "Resgate o QR Code da Catedral da Sé, do Mirante da Sé e do Mercado do Alto da Sé.",
     "todos_monumentos", 200,
     ["OLI_CATEDRAL_SE", "OLI_MIRANTE_SE", "OLI_MERCADO_SE"]),
    ("Embaixador do Marco Zero",
     "Resgate o QR Code da Praça do Marco Zero, da Rosa dos Ventos e do Marco Escultórico.",
     "todos_monumentos", 200,
     ["REC_PRACA_MARCO_ZERO", "REC_ROSA_DOS_VENTOS", "REC_MARCO_ZERO_ESCULTURICO"]),
    ("Explorador das Duas Cidades",
     "Resgate o QR Code de um monumento de Olinda e de um do Recife no mesmo dia.",
     "cidades_mesmo_dia", 200,
     []),
]

# Cópia de database/brindes.sql (lá o vínculo é pelo id; aqui, pelo código)
BRINDES = {
    "OLI_CATEDRAL_SE": "Selo Catedral da Sé",
    "OLI_MIRANTE_SE": "Selo Mirante da Sé",
    "OLI_MERCADO_SE": "Selo Mercado do Alto da Sé",
    "OLI_OBSERVATORIO": "Selo Observatório Astronômico",
    "OLI_CASA_ALCEU": "Selo Casa de Alceu Valença",
    "REC_PRACA_MARCO_ZERO": "Selo Praça do Marco Zero",
    "REC_ROSA_DOS_VENTOS": "Selo Rosa dos Ventos",
    "REC_MARCO_ZERO_ESCULTURICO": "Selo Marco Zero Escultórico",
    "REC_PACO_DO_FREVO": "Selo Paço do Frevo",
    "REC_CAIS_SERTAO": "Selo Museu Cais do Sertão",
    "OLI_MISERICORDIA": "Selo Igreja da Misericórdia",
    "OLI_LADEIRA_MISERICORDIA": "Selo Ladeira da Misericórdia",
    "REC_PONTE_NASSAU": "Selo Ponte Maurício de Nassau",
    "REC_CAIXA_CULTURAL": "Selo Caixa Cultural Recife",
}

PILULAS_POR_MONUMENTO = 3


def popular(db):
    ids = {}
    for nome, descricao, codigo, cidade, lat, lng in MONUMENTOS:
        m = models.Monumento(
            nome_monumento=nome,
            descricao_monumento=descricao,
            qrcode_hash=codigo,
            pontos=10,
            cidade=cidade,
            latitude=Decimal(lat),
            longitude=Decimal(lng),
        )
        db.add(m)
        db.flush()
        ids[codigo] = m.id_monumento

    for nome, descricao, tema, codigos in TRILHAS:
        t = models.Trilha(nome_trilha=nome, descricao_trilha=descricao, tema=tema)
        db.add(t)
        db.flush()
        for ordem, codigo in enumerate(codigos, start=1):
            db.add(models.TrilhaMonumento(id_trilha=t.id_trilha, id_monumento=ids[codigo], ordem=ordem))

    for titulo, descricao, regra, pontos, codigos in MISSOES:
        mi = models.Missao(titulo=titulo, descricao_missao=descricao, tipo_regra=regra, pontos_recompensa=pontos)
        db.add(mi)
        db.flush()
        for codigo in codigos:
            db.add(models.MissaoMonumento(id_missao=mi.id_missao, id_monumento=ids[codigo]))

    for codigo, nome_brinde in BRINDES.items():
        db.add(models.Brinde(id_monumento=ids[codigo], nome_brinde=nome_brinde, imagem_url=None))

    # Pílulas de teste: texto curto, aprovadas, 3 variantes por monumento
    for nome, _descricao, codigo, *_ in MONUMENTOS:
        for variante in range(1, PILULAS_POR_MONUMENTO + 1):
            db.add(models.NarrativaMonumento(
                id_monumento=ids[codigo],
                variante=variante,
                texto_narrativa=f"Pílula de teste {variante} sobre {nome}.",
                desafio=f"Desafio de teste {variante}: observe um detalhe deste lugar.",
                aprovada=True,
            ))

    db.commit()


def main_servidor():
    db = database.SessionLocal()
    try:
        popular(db)
    finally:
        db.close()

    print(f"Banco SQLite de teste: {CAMINHO_BANCO}")
    print(f"Dados: {len(MONUMENTOS)} monumentos, {len(TRILHAS)} trilhas, {len(MISSOES)} missões, "
          f"{len(BRINDES)} brindes, {PILULAS_POR_MONUMENTO} pílulas por monumento.")
    print("API de teste em http://localhost:8000 (Ctrl+C para parar e apagar o banco).")
    sys.stdout.flush()

    # 5. Servidor
    import uvicorn
    uvicorn.run(main.app, host="127.0.0.1", port=8000)


if __name__ == "__main__":
    main_servidor()
