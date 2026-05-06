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

## Démarrage rapide

### Backend

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\pip install -r requirements.txt
.\venv\Scripts\python manage.py migrate
.\venv\Scripts\python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Le frontend est accessible sur `http://localhost:5173` et le backend sur `http://127.0.0.1:8000`.

## Compte démo

- **Admin** : `admin` / `admin12345`
- **Médecin** : `drsmith` / `test12345`

## Auteurs

Projet HEEC - MedStack
