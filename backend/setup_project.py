"""
Script de configuration initiale de MedStack.
Lance-le UNE SEULE FOIS après avoir cloné le projet :

    cd backend
    python setup_project.py
"""

import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "medstack.settings")
django.setup()

from django.contrib.auth import get_user_model
from users.models import Specialty
from tags.models import Tag

User = get_user_model()


def create_specialties():
    specs = [
        "Cardiologie", "Pédiatrie", "Neurologie", "Oncologie",
        "Dermatologie", "Gynécologie", "Orthopédie", "Psychiatrie",
        "Radiologie", "Urgences", "Médecine générale", "Chirurgie",
    ]
    for name in specs:
        Specialty.objects.get_or_create(name=name)
    print(f"  ✓ {len(specs)} spécialités créées")


def create_tags():
    tags = [
        # CIM-10
        ("Diabète type 2 (E11)", "Diabète non insulino-dépendant", "cim10"),
        ("Hypertension (I10)", "Hypertension artérielle essentielle", "cim10"),
        ("Infarctus du myocarde (I21)", "Infarctus aigu du myocarde", "cim10"),
        ("Pneumonie (J18)", "Pneumonie sans précision", "cim10"),
        ("Appendicite (K35)", "Appendicite aiguë", "cim10"),
        ("Fracture fémur (S72)", "Fracture du col du fémur", "cim10"),
        ("AVC (I63)", "Accident vasculaire cérébral ischémique", "cim10"),
        ("Asthme (J45)", "Asthme bronchique", "cim10"),
        # Specialties
        ("Cardiologie", "Maladies du cœur et des vaisseaux", "specialty"),
        ("Pédiatrie", "Médecine de l'enfant", "specialty"),
        ("Neurologie", "Maladies du système nerveux", "specialty"),
        ("Urgences", "Médecine d'urgence", "specialty"),
        ("Dermatologie", "Maladies de la peau", "specialty"),
        # Types
        ("Cas clinique", "Présentation d'un cas clinique réel", "type"),
        ("Théorique", "Question théorique ou académique", "type"),
        ("Traitement", "Protocole ou choix thérapeutique", "type"),
        ("Diagnostic", "Démarche diagnostique", "type"),
        ("Pharmacologie", "Médicaments et interactions", "type"),
        # General
        ("ECG", "Interprétation d'électrocardiogramme", "general"),
        ("Imagerie médicale", "Radiologie, IRM, scanner", "general"),
        ("Biologie", "Résultats biologiques et interprétation", "general"),
        ("Pédiatrie néonatale", "Nouveau-nés et prématurés", "general"),
    ]
    for name, desc, category in tags:
        Tag.objects.get_or_create(name=name, defaults={"description": desc, "category": category})
    print(f"  ✓ {len(tags)} tags médicaux créés")


def create_users():
    users_data = [
        {
            "username": "admin",
            "email": "admin@medstack.com",
            "password": "admin12345",
            "is_superuser": True,
            "is_staff": True,
            "role": "moderator",
            "first_name": "Admin",
            "last_name": "MedStack",
        },
        {
            "username": "drsmith",
            "email": "drsmith@medstack.com",
            "password": "test12345",
            "role": "doctor",
            "is_verified": True,
            "inpe_number": "123456789",
            "first_name": "Dr. Jean",
            "last_name": "Smith",
            "bio": "Cardiologue avec 15 ans d'expérience.",
        },
        {
            "username": "etudiant1",
            "email": "etudiant1@medstack.com",
            "password": "test12345",
            "role": "student",
            "first_name": "Marie",
            "last_name": "Dupont",
            "bio": "Étudiante en 4ème année de médecine.",
        },
        {
            "username": "patient1",
            "email": "patient1@medstack.com",
            "password": "test12345",
            "role": "patient",
            "first_name": "Ahmed",
            "last_name": "Benali",
        },
        {
            "username": "moderateur1",
            "email": "moderateur1@medstack.com",
            "password": "test12345",
            "role": "moderator",
            "first_name": "Sophie",
            "last_name": "Martin",
            "bio": "Médecin modératrice de la plateforme.",
        },
    ]

    for data in users_data:
        username = data.pop("username")
        password = data.pop("password")
        is_superuser = data.pop("is_superuser", False)
        is_staff = data.pop("is_staff", False)

        if not User.objects.filter(username=username).exists():
            user = User.objects.create_user(
                username=username,
                password=password,
                is_superuser=is_superuser,
                is_staff=is_staff,
                **data,
            )
            print(f"  ✓ Utilisateur créé : {username}")
        else:
            print(f"  · Utilisateur existant : {username}")


def run():
    print("\n🏥 Configuration initiale de MedStack\n")

    print("1. Migrations...")
    os.system("python manage.py migrate --run-syncdb 2>&1")

    print("\n2. Spécialités médicales...")
    create_specialties()

    print("\n3. Tags médicaux (CIM-10 + spécialités)...")
    create_tags()

    print("\n4. Comptes utilisateurs de démo...")
    create_users()

    print("\n✅ Configuration terminée !")
    print("\nComptes disponibles :")
    print("  Admin     : admin / admin12345  (accès /admin/)")
    print("  Médecin   : drsmith / test12345  (profil vérifié)")
    print("  Étudiant  : etudiant1 / test12345")
    print("  Patient   : patient1 / test12345")
    print("  Modérateur: moderateur1 / test12345")
    print("\nLancer le serveur : python manage.py runserver")


if __name__ == "__main__":
    run()
