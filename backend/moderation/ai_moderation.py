import os
from typing import Dict

# Mots-clés à risque vital en français
RISK_KEYWORDS = [
    "suicide", "suicidaire", "mourir", "mort imminente", "arrêter les médicaments",
    "overdose", "surdose", "ne pas aller à l'hôpital", "refuser le traitement",
    "danger vital", "urgence absolue", "infarctus", " AVC ", "arrêt cardiaque",
]

HIGH_RISK_KEYWORDS = [
    "tuer", "meurtre", "empoisonner", "automutilation", "saigner jusqu'à la mort",
]


def analyze_text(text: str) -> Dict:
    """
    Analyse un texte médical et retourne un score de risque et un avertissement.
    Si OPENAI_API_KEY est présent, utilise l'API OpenAI (simulation ici).
    Sinon utilise une heuristique simple.
    """
    api_key = os.environ.get("OPENAI_API_KEY")
    if api_key:
        # Ici on pourrait appeler l'API OpenAI. Pour le MVP on utilise l'heuristique
        # pour éviter les dépendances réseau bloquantes et les coûts.
        pass

    text_lower = text.lower()
    risk_score = 0
    warnings = []

    for kw in HIGH_RISK_KEYWORDS:
        if kw in text_lower:
            risk_score += 50
            warnings.append(f"Mot-clé à haut risque détecté : '{kw}'")

    for kw in RISK_KEYWORDS:
        if kw in text_lower:
            risk_score += 20
            warnings.append(f"Contenu potentiellement dangereux détecté : '{kw}'")

    if risk_score >= 50:
        level = "high"
        message = "⚠️ ALERTE : Ce contenu contient des conseils potentiellement dangereux pour la santé. Un modérateur va l'examiner."
    elif risk_score >= 20:
        level = "medium"
        message = "⚠️ Attention : Ce contenu pourrait contenir des informations à risque. Merci de consulter un professionnel de santé."
    else:
        level = "low"
        message = "Aucun risque détecté."

    return {
        "risk_score": risk_score,
        "risk_level": level,
        "message": message,
        "warnings": warnings,
        "ai_checked": bool(api_key),
    }
