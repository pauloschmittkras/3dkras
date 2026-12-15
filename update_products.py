import json
import re
import pandas as pd

SHEETS_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS86DigxOpfYf-Bets0K82F4mc9Z_FyvTR05Wu9F6P959q37-q788JZiV6IWofvJTZ1DGeGY6Om3aHZ/pub?gid=0&single=true&output=csv"

HIDDEN_STATUSES = {"rascunho", "oculto", "inativo", "teste", "false", "0", "nao", "não"}
TRUTHY_VALUES = {"sim", "true", "1", "yes", "destaque"}


def clean_text(value, default=""):
    """Converte células do DataFrame para string limpa, tratando NaN."""
    if value is None or pd.isna(value):
        return default
    text = str(value).strip()
    return "" if text.lower() == "nan" else text


def is_test_or_hidden(row, name):
    """Ignora linhas vazias, rascunhos explícitos ou entradas de teste."""
    if not name:
        return True

    status = clean_text(row.get("Status")).lower()
    if status in HIDDEN_STATUSES:
        return True

    normalized = name.lower()
    if re.fullmatch(r"x+", normalized):
        return True
    if normalized.startswith(("protuto teste", "produto teste", "teste ")):
        return True

    return False


def extract_material(row, detail, description):
    """Usa coluna Material se existir ou infere a partir de Detalhe/Descricao."""
    explicit = clean_text(row.get("Material"))
    if explicit:
        return explicit

    combined = f"{detail} {description}".upper()
    for mat in ("TPU", "PETG", "PLA", "ABS", "ASA"):
        if re.search(rf"\b{mat}\b", combined):
            return mat
    return "FDM"


def extract_category(row, name, description):
    """Usa coluna Categoria se existir ou infere categoria principal."""
    explicit = clean_text(row.get("Categoria"))
    if explicit:
        return explicit

    combined = f"{name} {description}".lower()
    if "articulad" in combined or "flex" in combined:
        return "Articulados"
    if any(word in combined for word in ("suporte", "bancada", "organizador", "funcional")):
        return "Funcionais"
    if any(word in combined for word in ("protótipo", "prototipo", "estudo", "teste")):
        return "Protótipos"
    return "Colecionáveis"


def main():
    df = pd.read_csv(SHEETS_URL, encoding="utf-8")

    products = []
    for _, row in df.iterrows():
        name = clean_text(row.get("Nome"))
        if is_test_or_hidden(row, name):
            continue

        description = clean_text(row.get("Descricao"))
        detail = clean_text(row.get("Detalhe"))
        raw_images = clean_text(row.get("Imagens"))
        images = [img.strip() for img in raw_images.split(";") if img.strip()] if raw_images else []

        featured = clean_text(row.get("Destaque")).lower() in TRUTHY_VALUES

        products.append({
            "name": name,
            "description": description,
            "detail": detail,
            "material": extract_material(row, detail, description),
            "category": extract_category(row, name, description),
            "featured": featured,
            "images": images,
        })

    with open("products.json", "w", encoding="utf-8") as f:
        json.dump(products, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
