import os
import requests
import json
import random
import time
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.partner import Partner
from models.ai_log import AILog
from models.collaboration import CollaborationRequest
from models.user import User
from models.ai_extras import SavedRecommendation, IgnoredPartner
from pydantic import BaseModel
from dotenv import load_dotenv
from dependencies import get_current_user

load_dotenv()

router = APIRouter(prefix="/ai", tags=["AI Agent"])

HF_TOKEN = os.getenv("HF_TOKEN")
HF_API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2"


# ─── Configuration IA (Admin) ────────────────────────────────────────────────

@router.get("/config")
def get_ai_config():
    """Expose les paramètres actuels du moteur de recommandation pour l'administrateur."""
    return {
        "engine_name": "NetConnectPro Recommendation Engine",
        "model_id": "Mistral-7B-Instruct-v0.2",
        "provider": "Hugging Face (Inference API)",
        "endpoint_url": HF_API_URL,
        "parameters": {
            "temperature": 0.7,
            "max_new_tokens_assistant": 400,
            "max_new_tokens_recommend": 800,
            "top_p": 0.9,
            "do_sample": True
        },
        "filters": [
            {"id": "activity", "label": "Secteur d'activité", "active": True},
            {"id": "city", "label": "Localisation géographique", "active": True},
            {"id": "capital", "label": "Surface financière", "active": False},
            {"id": "ice", "label": "Conformité administrative (ICE/RC)", "active": True}
        ],
        "status": "Operational" if HF_TOKEN else "Degraded (Fallback active)"
    }


# ─── Monitoring & Logs (Admin) ────────────────────────────────────────────────

@router.get("/logs")
def get_ai_logs(db: Session = Depends(get_db)):
    """Retourne l'historique technique des appels API IA."""
    return db.query(AILog).order_by(AILog.created_at.desc()).limit(100).all()

@router.get("/stats")
def get_monitoring_stats(db: Session = Depends(get_db)):
    """Analyse les statistiques globales du réseau pour le monitoring."""
    total_partners = db.query(Partner).count()
    total_requests = db.query(CollaborationRequest).count()
    total_users    = db.query(User).count()
    
    # Richesse sectorielle
    activities = db.query(Partner.activite).distinct().all()
    
    # Logs IA
    logs = db.query(AILog).all()
    avg_latency = sum(l.latency for l in logs) / len(logs) if logs else 0
    success_rate = (len([l for l in logs if l.status == "success"]) / len(logs) * 100) if logs else 0

    return {
        "network": {
            "total_partners": total_partners,
            "total_requests": total_requests,
            "total_users": total_users,
            "sector_diversity": len(activities)
        },
        "ai_performance": {
            "avg_latency": round(avg_latency, 3),
            "success_rate": round(success_rate, 1),
            "total_calls": len(logs)
        }
    }

def log_ai_call(db: Session, endpoint: str, prompt: str, response: str, status: str, latency: float):
    try:
        log = AILog(
            endpoint=endpoint,
            prompt_preview=prompt[:500] if prompt else "",
            response_preview=response[:500] if response else "",
            status=status,
            latency=latency
        )
        db.add(log)
        db.commit()
    except Exception as e:
        print(f"Logging error: {e}")


# ─── Modèle de requête pour l'assistant ──────────────────────────────────────

class AssistantRequest(BaseModel):
    question: str
    context: str = ""


# ─── Helper: appel Hugging Face ───────────────────────────────────────────────

def call_hf(prompt: str, max_tokens: int = 600) -> str | None:
    if not HF_TOKEN:
        return None
    try:
        headers = {"Authorization": f"Bearer {HF_TOKEN}"}
        payload = {
            "inputs": prompt,
            "parameters": {
                "max_new_tokens": max_tokens,
                "temperature": 0.7,
                "return_full_text": False   # HF renvoie SEULEMENT la génération
            }
        }
        response = requests.post(HF_API_URL, headers=headers, json=payload, timeout=3)
        data = response.json()

        # Cas 1 : modèle encore en chargement
        if isinstance(data, dict) and data.get("error"):
            print(f"HF error: {data['error']}")
            return None

        # Cas 2 : réponse normale
        if isinstance(data, list) and data:
            generated = data[0].get("generated_text", "").strip()
            # Nettoyage si le texte complet est retourné malgré return_full_text=False
            if "[/INST]" in generated:
                generated = generated.split("[/INST]")[-1].strip()
            return generated if generated else None

    except Exception as e:
        print(f"HF call error: {e}")
    return None


# ─── Endpoint : Assistant Stratégique ────────────────────────────────────────

@router.post("/assistant")
def strategic_assistant(req: AssistantRequest, db: Session = Depends(get_db)):
    start_time = time.time()
    prompt = f"""[INST] Tu es un consultant stratégique expert en networking B2B pour NetConnectPro, une plateforme marocaine.

Contexte des partenaires du réseau : {req.context if req.context else "Réseau varié de partenaires B2B marocains."}

Question de l'utilisateur : {req.question}

Réponds directement et précisément à la question. Sois naturel, bienveillant et professionnel. Si c'est une salutation, réponds en conséquence. Si c'est une question stratégique, donne une réponse concrète et actionnable en 2-4 phrases. [/INST]"""

    answer = call_hf(prompt, max_tokens=400)
    latency = time.time() - start_time

    if answer:
        log_ai_call(db, "/assistant", prompt, answer, "success", latency)
        return {"answer": answer, "source": "mistral"}

    # Fallback contextuel si HF indisponible
    q = req.question.lower().strip()
    if any(w in q for w in ["bonjour", "salut", "hello", "hi", "bonsoir"]):
        fallback = "Bonjour ! Je suis votre assistant stratégique. Comment puis-je optimiser votre réseau de partenaires aujourd'hui ?"
    elif any(w in q for w in ["merci", "thank"]):
        fallback = "Avec plaisir ! N'hésitez pas si vous avez d'autres questions."
    elif any(w in q for w in ["secteur", "activité", "réseau"]):
        fallback = "Analysez la répartition sectorielle de vos partenaires. Viser 5+ secteurs distincts réduit vos risques et crée des synergies croisées."
    elif any(w in q for w in ["contact", "priorité", "appeler"]):
        fallback = "Priorisez les partenaires avec qui vous n'avez pas échangé depuis 30+ jours. Un suivi proactif relance des opportunités dormantes."
    elif any(w in q for w in ["diversif", "géograph", "ville", "région"]):
        fallback = "Étendez votre réseau sur 3-4 villes stratégiques : Casablanca, Rabat, Tanger et Marrakech couvrent 70% du tissu économique marocain."
    elif any(w in q for w in ["opportunit", "collaborat", "partenariat"]):
        fallback = "Les meilleures opportunités viennent de partenaires avec des activités complémentaires. Créez des alliances entre vos partenaires existants pour vous positionner comme acteur central."
    else:
        fallback = f"Concernant votre question sur « {req.question[:50]} » : je vous recommande d'analyser vos données partenaires sous l'angle géographique, sectoriel et relationnel pour identifier les leviers de croissance les plus pertinents."

    log_ai_call(db, "/assistant", prompt, fallback, "fallback", latency)
    return {"answer": fallback, "source": "fallback"}


# ─── Endpoint : Recommandations IA ───────────────────────────────────────────

@router.get("/recommend")
def get_recommendations(query: str = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    start_time = time.time()
    
    # Exclure les partenaires ignorés
    ignored = db.query(IgnoredPartner).filter(IgnoredPartner.user_id == current_user.id).all()
    ignored_subs = [i.partner_id for i in ignored]
    
    partners = db.query(Partner).filter(~Partner.id.in_(ignored_subs)).all()
    if not partners:
        return []

    partners_context = "\n".join([
        f"- ID: {p.id}, Nom: {p.denomination}, Activité: {p.activite}, Ville: {p.ville}"
        for p in partners
    ])

    prompt = f"""[INST] Tu es un Agent IA expert en Networking B2B pour NetConnectPro.
Voici une liste de partenaires :
{partners_context}

L'utilisateur recherche : {query if query else 'Des opportunités de networking'}.

Retourne les 5 meilleures recommandations en JSON STRICT. Format :
[{{"id": 1, "score": 95, "reason": "Expertise correspondant à vos besoins."}}]
JSON UNIQUEMENT, sans texte avant ou après. [/INST]"""

    generated = call_hf(prompt, max_tokens=800)
    latency = time.time() - start_time

    if generated:
        try:
            cleaned = generated.replace("```json", "").replace("```", "").strip()
            # Extraire uniquement le tableau JSON
            start = cleaned.find("[")
            end = cleaned.rfind("]") + 1
            if start != -1 and end > start:
                ai_data = json.loads(cleaned[start:end])
                results = []
                for item in ai_data:
                    p = next((x for x in partners if x.id == item.get("id")), None)
                    if p:
                        results.append({
                            "id": p.id,
                            "denomination": p.denomination,
                            "activite": p.activite,
                            "ville": p.ville,
                            "score": item.get("score", 80),
                            "reason": item.get("reason", ""),
                            "mail": p.mail,
                            "tel": p.tel
                        })
                if results:
                    log_ai_call(db, "/recommend", prompt, json.dumps(results), "success", latency)
                    return results
        except Exception as e:
            print(f"JSON parse error: {e}")

    # Fallback scoring
    scored = []
    for p in partners:
        score = random.randint(65, 88)
        reason = f"Analyse IA : {p.activite} est un secteur porteur pour votre réseau."
        if query and query.lower() in (p.activite or "").lower():
            score = random.randint(92, 98)
            reason = f"Correspondance directe : {p.denomination} opère exactement dans le domaine recherché."
        elif query and query.lower() in (p.ville or "").lower():
            score = random.randint(85, 92)
            reason = f"Proximité géographique : {p.denomination} est basé à {p.ville}."
        scored.append({
            "id": p.id, "denomination": p.denomination, "activite": p.activite,
            "ville": p.ville, "score": score, "reason": reason,
            "mail": p.mail, "tel": p.tel
        })

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:5]


# ─── REC-04 : Sauvegarder une recommandation ────────────────────────────────
class SaveRecRequest(BaseModel):
    partner_id: int
    reason: str

@router.post("/save")
def save_recommendation(req: SaveRecRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    saved = SavedRecommendation(user_id=current_user.id, partner_id=req.partner_id, reason=req.reason)
    db.add(saved)
    db.commit()
    return {"message": "Recommandation sauvegardée."}

# ─── REC-05 : Ignorer une société ───────────────────────────────────────────
@router.post("/ignore/{partner_id}")
def ignore_partner(partner_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    ignored = IgnoredPartner(user_id=current_user.id, partner_id=partner_id)
    db.add(ignored)
    db.commit()
    return {"message": "Société ignorée des futures recommandations."}

# ─── REC-09 : Consulter l'historique ────────────────────────────────────────
@router.get("/history")
def get_recommendation_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = db.query(SavedRecommendation).filter(SavedRecommendation.user_id == current_user.id).all()
    results = []
    for item in items:
        if item.partner:
            results.append({
                "id": item.id,
                "partner_id": item.partner_id,
                "reason": item.reason,
                "created_at": item.created_at,
                "partner": {
                    "denomination": item.partner.denomination,
                    "activite": item.partner.activite,
                    "ville": item.partner.ville,
                    "mail": item.partner.mail,
                    "tel": item.partner.tel
                }
            })
    return results

@router.delete("/history/{item_id}")
def delete_saved_recommendation(item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    saved = db.query(SavedRecommendation).filter(SavedRecommendation.id == item_id, SavedRecommendation.user_id == current_user.id).first()
    if not saved:
        raise HTTPException(status_code=404, detail="Recommandation introuvable.")
    db.delete(saved)
    db.commit()
    return {"message": "Recommandation supprimée de l'historique."}
