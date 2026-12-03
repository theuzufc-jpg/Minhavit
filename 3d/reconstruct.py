#!/usr/bin/env python3
"""Ensaio local, offline: 24 JPG -> OpenMVS -> GLB. Não é o worker de produção.

Instale OpenMVS nativo e passe o caminho do MvgMvsPipeline.py do mesmo checkout.
Este programa não faz recorte de fundo, calibração de escala nem promessa de tempo.
"""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def run(argv, cwd, timeout):
    subprocess.run(argv, cwd=cwd, check=True, timeout=timeout)


def main():
    parser = argparse.ArgumentParser(description="Teste offline de reconstrução OpenMVS")
    parser.add_argument("images", type=Path, help="Pasta com exatamente 24 fotos JPG de um único produto")
    parser.add_argument("output", type=Path, help="GLB de saída")
    parser.add_argument("--pipeline", type=Path, required=True, help="MvgMvsPipeline.py do OpenMVS")
    parser.add_argument("--transform", default="TransformScene", help="Binário TransformScene do OpenMVS")
    parser.add_argument("--timeout", type=int, default=7200, help="Limite por etapa em segundos")
    args = parser.parse_args()
    images = args.images.resolve()
    pipeline = args.pipeline.resolve()
    out = args.output.resolve()
    if not images.is_dir() or not pipeline.is_file():
        parser.error("A pasta de imagens ou o script OpenMVS não existe.")
    files = sorted(images.glob("*.jpg"))
    if len(files) != 24 or any(p.stat().st_size > 5_000_000 or p.stat().st_size < 1024 or p.open("rb").read(2) != b"\xff\xd8" for p in files):
        parser.error("Use exatamente 24 JPG válidos, de 1 KB a 5 MB cada.")
    if args.timeout < 60 or args.timeout > 86400:
        parser.error("O tempo limite deve ficar entre 60 segundos e um dia.")
    transform = shutil.which(args.transform)
    if not transform:
        parser.error("Instale o binário TransformScene e coloque-o no PATH.")
    if out.exists():
        parser.error("O arquivo de saída já existe. Escolha outro para não sobrescrever.")
    work = out.parent / (out.stem + "-work")
    if work.exists():
        parser.error("Pasta temporária já existe. Escolha outro nome de saída.")
    work.mkdir(parents=True)
    try:
        run([sys.executable, str(pipeline), str(images), str(work)], out.parent, args.timeout)
        candidates = list(work.rglob("scene_dense_mesh_refined_texture.mvs"))
        if len(candidates) != 1:
            raise RuntimeError("Reconstrução sem uma malha texturizada válida. Verifique os registros do OpenMVS.")
        run([transform, str(candidates[0]), "--convert", "1", "--export-type", "glb", "--output-file", str(out)], candidates[0].parent, args.timeout)
        if not out.is_file() or out.stat().st_size < 20 or out.open("rb").read(4) != b"glTF":
            raise RuntimeError("O resultado GLB está ausente ou inválido.")
        print(f"GLB gerado: {out} ({out.stat().st_size / 1_000_000:.1f} MB). Revise antes de publicar.")
    except Exception:
        out.unlink(missing_ok=True)
        raise
    finally:
        # Mantém as fotos de origem para comparação e diagnóstico; limpe-as após aceitar o modelo.
        # A área intermediária é descartada mesmo se uma etapa falhar.
        shutil.rmtree(work)


if __name__ == "__main__":
    main()
