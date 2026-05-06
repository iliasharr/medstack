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
    Si GEMINI_API_KEY ou OPENAI_API_KEY est présent, utilise l'API IA correspondante.
    Sinon utilise une heuristique simple.
    """
    gemini_key = os.environ.get("GEMINI_API_KEY")
    openai_key = os.environ.get("OPENAI_API_KEY")

    if gemini_key:
        import requests
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={gemini_key}"
            headers = {"Content-Type": "application/json"}
            data = {
                "contents": [{
                    "parts": [{"text": f"Analyse ce texte médical et donne un score de risque de 0 à 100 pour la modération. Répond juste avec un JSON contenant 'risk_score' (int), 'risk_level' (low, medium, high), et 'message'. Texte: '{text}'"}]
                }]
            }
            response = requests.post(url, headers=headers, json=data, timeout=10)
            if response.status_code == 200:
                result = response.json()
                text_content = result.get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text', '')
                import json
                import re
                match = re.search(r'\{.*\}', text_content, re.DOTALL)
                if match:
                    parsed = json.loads(match.group(0))
                    return {
                        "risk_score": parsed.get("risk_score", 0),
                        "risk_level": parsed.get("risk_level", "low"),
                        "message": parsed.get("message", "Aucun risque détecté."),
                        "warnings": [],
                        "ai_checked": True,
                    }
        except Exception:
            pass
    elif openai_key:
        import requests
        try:
            url = "https://api.openai.com/v1/chat/completions"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {openai_key}"
            }
            data = {
                "model": "gpt-3.5-turbo",
                "messages": [{"role": "user", "content": f"Analyse ce texte médical et donne un score de risque de 0 à 100 pour la modération. Répond juste avec un JSON contenant 'risk_score' (int), 'risk_level' (low, medium, high), et 'message'. Texte: '{text}'"}]
            }
            response = requests.post(url, headers=headers, json=data, timeout=10)
            if response.status_code == 200:
                result = response.json()
                text_content = result['choices'][0]['message']['content']
                import json
                import re
                match = re.search(r'\{.*\}', text_content, re.DOTALL)
                if match:
                    parsed = json.loads(match.group(0))
                    return {
                        "risk_score": parsed.get("risk_score", 0),
                        "risk_level": parsed.get("risk_level", "low"),
                        "message": parsed.get("message", "Aucun risque détecté."),
                        "warnings": [],
                        "ai_checked": True,
                    }
        except Exception:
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
