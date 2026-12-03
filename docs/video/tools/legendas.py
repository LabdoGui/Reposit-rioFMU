"""Legendas do vídeo narrado, para quem é surdo ou tem deficiência auditiva (e para salas barulhentas).

Usa o texto de narracao-elevenlabs.txt e os tempos de tools/narrar.py (CORTES), então a legenda
aparece junto com a voz. Gera:

    docs/video/legendas.srt                              legenda separada (VLC, PowerPoint, YouTube…)
    docs/video/legendas.vtt                              a mesma, no formato da web (<track>)
    docs/video/sangueconecta-apresentacao-legendado.mp4  vídeo narrado com a legenda embutida

    python3 docs/video/tools/legendas.py

Precisa de ffmpeg com libass e de fonttools (para usar a fonte Inter do app na legenda).
"""
import ast
import re
import subprocess
import tempfile
from pathlib import Path

VIDEO_DIR = Path(__file__).resolve().parents[1]
ROOT = VIDEO_DIR.parents[1]
ROTEIRO = VIDEO_DIR / "narracao-elevenlabs.txt"
NARRAR = VIDEO_DIR / "tools" / "narrar.py"
NARRADO = VIDEO_DIR / "sangueconecta-apresentacao-narrado.mp4"
SAIDA = VIDEO_DIR / "sangueconecta-apresentacao-legendado.mp4"
INTER = ROOT / "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"

MAX_LINHA = 42          # caracteres por linha (padrão de legendagem)
MAX_BLOCO = 2 * MAX_LINHA

# A voz sintética lê melhor números por extenso; na legenda, a forma escrita.
ESCRITA = {
    "dois mil e vinte e três": "2023",
    "um vírgula seis por cento": "1,6%",
    "ODS três": "ODS\u00a03",  # espaço que não quebra: "ODS" e "3" ficam na mesma linha
}


def falas():
    linhas = [l for l in ROTEIRO.read_text(encoding="utf-8").splitlines() if re.match(r"^\d\d:\d\d\.\d \| ", l)]
    textos = []
    for linha in linhas:
        texto = linha.split(" | ", 1)[1].strip()
        for falado, escrito in ESCRITA.items():
            texto = texto.replace(falado, escrito)
        textos.append(texto)
    return textos


def cortes():
    """Lê a tabela CORTES de narrar.py sem executar o script."""
    for node in ast.parse(NARRAR.read_text(encoding="utf-8")).body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], "id", "") == "CORTES":
            return ast.literal_eval(node.value)
    raise SystemExit("CORTES não encontrado em narrar.py")


def equilibrar(trecho):
    """Corta um trecho longo em partes de tamanho parecido, sem quebrar palavras."""
    n = -(-len(trecho) // MAX_BLOCO)
    if n <= 1:
        return [trecho]
    palavras, partes, atual = trecho.split(" "), [], ""
    alvo = len(trecho) / n
    for palavra in palavras:
        teste = f"{atual} {palavra}".strip()
        if atual and len(partes) < n - 1 and (len(teste) > MAX_BLOCO or len(teste) > alvo * 1.08):
            partes.append(atual)
            atual = palavra
        else:
            atual = teste
    partes.append(atual)
    return partes


def blocos(texto):
    """Divide a fala em blocos de até 2 linhas: primeiro nas frases, depois em partes iguais."""
    frases = [f.strip() for f in re.split(r"(?<=[.:!?])\s+", texto) if f.strip()]
    juntas, atual = [], ""
    for frase in frases:
        teste = f"{atual} {frase}".strip()
        if atual and len(teste) > MAX_BLOCO:
            juntas.append(atual)
            atual = frase
        else:
            atual = teste
    juntas.append(atual)
    return [parte for trecho in juntas for parte in equilibrar(trecho)]


def duas_linhas(bloco):
    if len(bloco) <= MAX_LINHA:
        return bloco
    palavras = bloco.split(" ")
    melhor = None
    for i in range(1, len(palavras)):
        a, b = " ".join(palavras[:i]), " ".join(palavras[i:])
        # linhas de até 42 caracteres e, entre essas, as de tamanho mais parecido
        nota = (max(len(a), len(b)) > MAX_LINHA, abs(len(a) - len(b)))
        if melhor is None or nota < melhor[0]:
            melhor = (nota, f"{a}\n{b}")
    return melhor[1] if melhor else bloco


def deixas():
    """(início, fim, texto) de cada legenda, com o tempo dividido pelo tamanho de cada bloco."""
    tabela, textos = cortes(), falas()
    assert len(tabela) == len(textos), "roteiro e CORTES com quantidades diferentes de falas"
    saida = []
    for (a, b, inicio), texto in zip(tabela, textos):
        partes = blocos(texto)
        dur = b - a
        total = sum(len(p) for p in partes)
        t = inicio
        for p in partes:
            fim = t + dur * len(p) / total
            saida.append((t, fim + 0.25, duas_linhas(p)))
            t = fim
    # nenhuma legenda invade a seguinte
    for i in range(len(saida) - 1):
        ini, fim, txt = saida[i]
        saida[i] = (ini, min(fim, saida[i + 1][0] - 0.05), txt)
    return saida


def tempo(seg, sep):
    ms = round(seg * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}"


def main():
    itens = deixas()
    srt = "\n".join(f"{i}\n{tempo(a, ',')} --> {tempo(b, ',')}\n{t}\n" for i, (a, b, t) in enumerate(itens, 1))
    (VIDEO_DIR / "legendas.srt").write_text(srt, encoding="utf-8")
    vtt = "WEBVTT\n\n" + "\n".join(f"{tempo(a, '.')} --> {tempo(b, '.')}\n{t}\n" for a, b, t in itens)
    (VIDEO_DIR / "legendas.vtt").write_text(vtt, encoding="utf-8")
    print(f"{len(itens)} legendas")

    from fontTools.ttLib import TTFont

    with tempfile.TemporaryDirectory() as tmp:
        fonte = TTFont(INTER)
        fonte.flavor = None
        fonte.save(Path(tmp) / "Inter.ttf")
        estilo = (
            # caixa escura (80% opaca) com respiro em volta do texto branco
            "FontName=Inter,FontSize=15,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H33141618,"
            "BorderStyle=3,Outline=1.6,Shadow=0,MarginV=20,Alignment=2"
        )
        filtro = f"subtitles={VIDEO_DIR / 'legendas.srt'}:fontsdir={tmp}:force_style='{estilo}'"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(NARRADO), "-vf", filtro, "-c:v", "libx264", "-preset", "slow",
             "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(SAIDA)],
            check=True,
        )
    print(SAIDA)


if __name__ == "__main__":
    main()
