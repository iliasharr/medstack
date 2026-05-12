# MedStack

Plateforme web collaborative inspirée de Stack Overflow, dédiée au domaine médical et de la santé.

## Stack technique

- **Frontend** : React 18 + TypeScript + Vite + Tailwind CSS + React Query
- **Backend** : Django 5 + Django REST Framework + JWT Auth + OAuth (django-allauth)
- **Base de données** : SQLite (développement) / PostgreSQL (production)
- **IA** : API OpenAI / Cloud AI pour modération (configurable)

## Fonctionnalités

- [x] Inscription / Authentification JWT + OAuth Google (Patient, Étudiant, Médecin, Modérateur)
- [x] Profils utilisateurs avec vérification INPE, spécialités et badges
- [x] Questions & Réponses avec Markdown et images anonymisées
- [x] Système de votes (+1 / -1) et réputation dynamique
- [x] Réponses acceptées et résolution de questions
- [x] Tags médicaux (CIM-10, spécialités) et recherche full-text
- [x] Commentaires threadés avec mentions (@username)
- [x] Notifications automatiques (réponses, votes, commentaires, mentions)
- [x] Abonnements à des utilisateurs et des tags
- [x] Fil d'actualité personnalisé
- [x] Modération communautaire et signalements
- [x] Clôture de questions (modérateurs / médecins)
- [x] Modération IA par API Gemini/OpenAI (et mots-clés en secours)
- [x] Interface d'administration Django personnalisée
- [x] Privilèges débloqués selon la réputation

## Installation & Démarrage

### 1. Cloner le projet

```bash
git clone https://github.com/iliasharr/medstack.git
cd medstack
```

### 2. Backend (Django)

```bash
cd backend

# Créer et activer l'environnement virtuel
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt

# ⚠️ IMPORTANT : lancer le script de configuration (migrations + données de démo)
python setup_project.py

# Démarrer le serveur
python manage.py runserver
```

### 3. Frontend (React)

```bash
# Dans un nouveau terminal, depuis la racine du projet
cd frontend
npm install
npm run dev
```

- **Frontend** → `http://localhost:5173`
- **Backend API** → `http://127.0.0.1:8000/api`
- **Admin Django** → `http://127.0.0.1:8000/admin/`

### 4. Comptes de démo (créés automatiquement par setup_project.py)

| Rôle | Identifiant | Mot de passe |
|------|-------------|--------------|
| Admin | `admin` | `admin12345` |
| Médecin vérifié | `drsmith` | `test12345` |
| Étudiant | `etudiant1` | `test12345` |
| Patient | `patient1` | `test12345` |
| Modérateur | `moderateur1` | `test12345` |

## Auteurs

Projet HEEC - MedStack
