from database import SessionLocal, engine, Base
from models.partner import Partner
from models.user import User
from models.ai_log import AILog
from models.collaboration import CollaborationRequest
from models.notification import Notification
from models.review import Review
from models.message import Message
from auth_utils import get_password_hash

# Create tables explicitly
Base.metadata.create_all(bind=engine)

import random
import os
import secrets

def seed():
    db = SessionLocal()
    demo_password = os.getenv("DEMO_PASSWORD") or secrets.token_urlsafe(24)
    
    # Seeding without checks for force update
    print("Clearing old data and generating 200 companies...")
    db.query(Partner).delete()
    db.query(User).delete()
    db.query(CollaborationRequest).delete()
    db.query(Message).delete()

    cities = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Agadir", "Fès", "Meknès", "Oujda", "Kénitra", "Tétouan", "Salé", "Nador", "El Jadida", "Mohammédia", "Settat"]
    sectors = [
        "Développement Logiciel", "BTP & Génie Civil", "Logistique & Transport", "Expertise Comptable", "Marketing Digital", 
        "Énergies Renouvelables", "Import-Export", "Industrie Textile", "Agroalimentaire", 
        "Hôtellerie & Tourisme", "Conseil Juridique", "Cyber-sécurité", "Événementiel", "Commerce de gros"
    ]
    suffixes = ["SARL", "SA", "SARL AU", "SNC"]
    prefix = ["Société", "Groupe", "Atlas", "Maghreb", "Maroc", "Global", "Next", "Zenith", "Horizon", "Elite", "Pro", "Smart", "Omni", "Multi", "Inter"]
    mid = ["Distribution", "Services", "Trade", "Invest", "Industrie", "Construction", "Technologies", "Consulting", "Solutions", "Commerce", "Logistics", "Marketing", "Textile"]
    
    partners = []
    for i in range(1, 201):
        name_parts = [random.choice(prefix), random.choice(mid)]
        if random.random() > 0.5: name_parts.append(random.choice(["Nord", "Sud", "Souss", "Anfa", "Gharb", "Atlas", "Med"]))
        
        name = " ".join(name_parts) + f" {i} " + random.choice(suffixes)
        city = random.choice(cities)
        sector = random.choice(sectors)
        
        partners.append(Partner(
            denomination=name,
            activite=sector,
            ice=f"{100000000000000 + i}",
            if_number=f"{2000000 + i}",
            rc=f"{30000 + i}",
            ville=city,
            mail=f"contact{i}@example.com",
            tel=f"052{random.randint(2000000, 9999999)}",
            site_web=f"https://company{i}.example.com",
            adresse=f"Rue {i}, Quartier Industriel, {city}",
            statut=random.choice(suffixes),
            capital=f"{random.randint(10, 500) * 10000} DH"
        ))

    db.add_all(partners)
    db.commit()
    
    # Créer des partenaires spécifiques pour les tests de collaboration
    # qui correspondent aux company_name des utilisateurs
    test_partner_ahmed = Partner(
        denomination="Smart Marketing 1 SARL",
        activite="Marketing Digital",
        ice="100000000000001",
        if_number="2000001",
        rc="30001",
        ville="Casablanca",
        mail="contact@example.com",
        tel="0522123456",
        adresse="Boulevard Mohammed V, Casablanca",
        statut="SARL",
        capital="1000000 DH"
    )
    test_partner_sara = Partner(
        denomination="Global Textile Nord 7 SARL AU",
        activite="Industrie Textile",
        ice="100000000000002",
        if_number="2000002",
        rc="30002",
        ville="Tanger",
        mail="contact@example.com",
        tel="0522987654",
        adresse="Zone Industrielle Nord, Tanger",
        statut="SARL AU",
        capital="5000000 DH"
    )
    db.add_all([test_partner_ahmed, test_partner_sara])
    db.commit()
    
    print("✅ Partenaires de test créés")

    # Example Users avec entreprises pour test collaboration
    users = [
        User(full_name="Admin NetConnect", email="admin@example.com", hashed_password=get_password_hash(demo_password), role="Administrateur"),
        User(full_name="Ahmed Membre", email="ahmed@example.com", hashed_password=get_password_hash(demo_password), role="Membre", company_name="Smart Marketing 1 SARL"),
        User(full_name="Sara Entreprise B", email="sara@example.com", hashed_password=get_password_hash(demo_password), role="Membre", company_name="Global Textile Nord 7 SARL AU"),
        User(full_name="Karim Entreprise C", email="karim@example.com", hashed_password=get_password_hash(demo_password), role="Membre", company_name="Multi Services Souss 10 SARL AU")
    ]
    db.add_all(users)
    db.commit()
    
    # Nettoyer les anciennes collaborations
    db.query(CollaborationRequest).delete()
    db.commit()
    
    # Créer des collaborations acceptées pour les tests
    # Trouver les IDs des utilisateurs créés
    ahmed = db.query(User).filter(User.email == "ahmed@example.com").first()
    sara = db.query(User).filter(User.email == "sara@example.com").first()
    
    if ahmed and sara:
        # Trouver les partenaires spécifiques créés pour le test
        partner_sara = db.query(Partner).filter(Partner.denomination == "Global Textile Nord 7 SARL AU").first()
        partner_ahmed = db.query(Partner).filter(Partner.denomination == "Smart Marketing 1 SARL").first()
        
        print(f"DEBUG: Ahmed ID={ahmed.id}, Partner Ahmed ID={partner_ahmed.id if partner_ahmed else None}")
        print(f"DEBUG: Sara ID={sara.id}, Partner Sara ID={partner_sara.id if partner_sara else None}")
        
        if partner_sara and partner_ahmed:
            # Collaboration 1: Ahmed -> Sara (active)
            collab1 = CollaborationRequest(
                sender_id=ahmed.id,
                partner_id=partner_sara.id,
                message="Bonjour, je souhaite collaborer avec vous!",
                status="active"
            )
            # Collaboration 2: Sara -> Ahmed (active) 
            collab2 = CollaborationRequest(
                sender_id=sara.id,
                partner_id=partner_ahmed.id,
                message="Merci, accepté!",
                status="active"
            )
            db.add_all([collab1, collab2])
            db.commit()
            print(f"✅ 2 collaborations de test créées entre Ahmed et Sara")
            
            # Créer des messages de test entre Ahmed et Sara
            message1 = Message(
                sender_id=ahmed.id,
                receiver_id=sara.id,
                content="Bonjour Sara, je suis très intéressé par notre collaboration. Quand pouvons-nous discuter ?"
            )
            message2 = Message(
                sender_id=sara.id,
                receiver_id=ahmed.id,
                content="Bonjour Ahmed ! Je suis disponible demain à 14h. Ça vous convient ?"
            )
            message3 = Message(
                sender_id=ahmed.id,
                receiver_id=sara.id,
                content="Parfait ! À demain 14h alors. J'envoie une invitation par email."
            )
            db.add_all([message1, message2, message3])
            db.commit()
            print(f"✅ 3 messages de test créés entre Ahmed et Sara")
        else:
            print(f"❌ Partenaires non trouvés - Sara: {partner_sara}, Ahmed: {partner_ahmed}")
    
    print(f"Seeding completed successfully! {len(partners)} partners added.")
    print("Local demo accounts: admin@example.com, ahmed@example.com, sara@example.com, karim@example.com")
    print(f"Temporary local demo password: {demo_password}")
    db.close()

if __name__ == "__main__":
    seed()
