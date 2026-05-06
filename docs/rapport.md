# Rapport de Projet MedStack

## 1. Introduction

### Contexte
MedStack est une plateforme web collaborative inspirée du modèle de Stack Overflow, appliquée spécifiquement au domaine médical et de la santé. Elle met en relation professionnels de santé, étudiants en médecine et patients afin de favoriser le partage de connaissances cliniques, le débat scientifique et l'entraide médicale.

### Objectifs
- Créer un espace structuré de questions-réponses spécialisé en médecine.
- Garantir la fiabilité des informations grâce à un système de validation communautaire et de modération par des professionnels vérifiés.
- Faciliter la veille médicale et la formation continue des praticiens.

## 2. Conception

### 2.1 Analyse des besoins
Les besoins fonctionnels identifiés sont :
1. Gestion des utilisateurs avec rôles différenciés (Patient, Étudiant, Médecin, Modérateur).
2. Système de Questions & Réponses enrichi (Markdown, images, tags CIM-10).
3. Gamification via un système de réputation et de badges.
4. Moteur de recherche full-text et fil d'actualité personnalisé.
5. Modération communautaire et sécurité médicale (clause de non-responsabilité).
6. Notifications et interactions (votes, commentaires, abonnements).

### 2.2 Architecture technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18+ (TypeScript), Tailwind CSS, React Query |
| Backend | Python 3.11+ / Django 5.x, Django REST Framework |
| Base de données | SQLite (développement) / PostgreSQL (production) |
| Auth | JWT (djangorestframework-simplejwt) + OAuth (django-allauth) |
| IA Modération | Service Python extensible (OpenAI / heuristique) |

### 2.3 Diagrammes UML
Les diagrammes sont disponibles dans `docs/uml/` :
- **Diagramme de cas d'utilisation** (`usecase.puml`)
- **Diagramme de classes** (`classes.puml`)
- **Diagramme de séquence** (`sequence.puml`)

## 3. Implémentation

### 3.1 Backend Django
Le backend est structuré en applications modulaires :
- `users` : modèle utilisateur personnalisé avec rôles, spécialités, badges, vérification INPE, abonnements (suivre utilisateurs/tags).
- `questions` : CRUD questions avec filtres, recherche full-text, gestion des réponses acceptées, clôture de questions, fil d'actualité personnalisé.
- `answers` : réponses Markdown avec références bibliographiques et mentions (@username).
- `votes` : votes +1/-1 sur questions et réponses, mise à jour dynamique de la réputation.
- `tags` : tags médicaux catégorisés (CIM-10, spécialités, types) avec privilèges basés sur la réputation.
- `comments` : commentaires threadés sur questions et réponses.
- `notifications` : système de notifications internes avec signaux Django (nouvelle réponse, vote, commentaire, mention).
- `moderation` : signalements, analyse IA du contenu, tableau de bord admin personnalisé.

### 3.2 Frontend React
Le frontend utilise une architecture moderne :
- **Routing** : React Router pour la navigation.
- **State Management** : React Query pour la gestion des données serveur.
- **UI** : Tailwind CSS pour un design responsive et médical.
- **Pages principales** :
  - Accueil avec présentation
  - Fil d'actualité personnalisé
  - Liste des questions avec filtres et recherche
  - Détail d'une question avec votes, réponses, commentaires, clôture et suivi de tags
  - Formulaire de création de question avec suggestions similaires et modération IA
  - Profil utilisateur avec statistiques, questions, réponses, badges et bouton suivre
  - Modification de profil
  - Authentification (login / register / OAuth Google)

### 3.3 Sécurité et modération
- Authentification JWT sécurisée avec refresh token.
- OAuth via django-allauth (Google).
- Middleware CORS configuré pour le développement.
- Permissions basées sur la réputation (édition de tags >= 50 pts, vote de clôture >= 200 pts).
- Service `ai_moderation.py` analysant les textes via l'API Gemini ou OpenAI, avec une heuristique de mots-clés à risque en secours.
- Clause de non-responsabilité visible sur chaque page.

## 4. Fonctionnalités clés livrées

| Fonctionnalité | Statut |
|----------------|--------|
| Auth JWT + rôles | ✅ |
| OAuth Google | ✅ |
| CRUD Questions / Réponses | ✅ |
| Markdown + images | ✅ |
| Votes & Réputation | ✅ |
| Badges automatiques | ✅ |
| Tags & Recherche full-text | ✅ |
| Commentaires threadés | ✅ |
| Notifications (signaux + mentions) | ✅ |
| Abonnements utilisateurs/tags | ✅ |
| Fil d'actualité personnalisé | ✅ |
| Signalements | ✅ |
| Modération IA (Gemini/OpenAI API) | ✅ |
| Clôture de questions | ✅ |
| Privilèges par réputation | ✅ |
| Profil utilisateur + édition | ✅ |
| Admin Django personnalisé | ✅ |

## 5. Conclusion

MedStack constitue une plateforme Q&A médicale fonctionnelle et sécurisée, conforme au cahier des charges. L'architecture modulaire permet une extensibilité future (passage à PostgreSQL, WebSocket pour notifications temps réel, intégration complète OpenAI).

Les principales difficultés rencontrées ont été la gestion des relations complexes entre entités (votes, réputation, abonnements) et la mise en place d'une modération efficace. Ces défis ont été résolus par une conception claire des modèles, l'utilisation de signaux Django et de services dédiés.

## 6. Lancement du projet

```bash
# Backend
cd backend
.\venv\Scripts\pip install -r requirements.txt
.\venv\Scripts\python manage.py migrate
.\venv\Scripts\python manage.py runserver

# Frontend
cd frontend
npm install
npm run dev
```

**Comptes démo :**
- Admin : `admin` / `admin12345`
- Médecin : `drsmith` / `test12345`
