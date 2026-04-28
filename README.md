# MedStack

Plateforme web collaborative inspirée de Stack Overflow, dédiée au domaine médical et de la santé.

## Stack technique

- **Frontend** : React 18 + TypeScript + Vite + Tailwind CSS + React Query
- **Backend** : Django 5 + Django REST Framework + JWT Auth
- **Base de données** : SQLite (développement)
- **IA** : API OpenAI / Cloud AI pour modération (configurable)

## Fonctionnalités

- [x] Inscription / Authentification JWT (Patient, Étudiant, Médecin)
- [x] Profils utilisateurs avec vérification INPE
- [x] Questions & Réponses avec Markdown
- [x] Système de votes (+1 / -1) et réputation
- [x] Réponses acceptées et résolution de questions
- [x] Tags médicaux et recherche
- [x] Modération et signalements
- [x] Interface d'administration Django
- [ ] Notifications en temps réel (base prête)
- [ ] Intégration IA modération (base prête)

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
