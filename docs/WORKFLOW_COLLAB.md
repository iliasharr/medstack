# Workflow Collaboration MedStack

## Contexte
Vous travaillez a 2 sur le meme ordinateur et devez montrer sur GitHub que le projet est realise par 2 personnes.

## Principe
- Chacun a son **propre compte GitHub**
- Le proprietaire du repo ajoute l'autre comme **Collaborateur**
- On alterne la configuration Git locale (user.name + user.email) avant chaque commit
- GitHub associe le commit a la bonne personne grace a l'email

---

## Etape 1 : Creer le repo (Proprietaire)

1. Va sur https://github.com/new
2. Nom : medstack
3. Public
4. NE PAS cocher README
5. Create repository

Puis dans le terminal (dossier C:\medstack\medstack) :

git remote add origin https://github.com/TON_USERNAME_GITHUB/medstack.git
git branch -M main
git push -u origin main

---

## Etape 2 : Ajouter le collegue comme collaborateur

Sur GitHub :
1. Ouvre ton repo https://github.com/TON_USERNAME_GITHUB/medstack
2. Onglet Settings
3. Menu gauche -> Collaborators
4. Add people -> entre le username GitHub de ton collegue
5. Ton collegue accepte l'invitation (mail ou sur https://github.com/notifications)

---

## Etape 3 : Pousser en alternant les identites

### 3A. Toi (Proprietaire)

Verifie ton identite actuelle :
git config user.name
git config user.email

Si ce n'est pas bon, configure :
git config user.name "Ton Prenom Nom"
git config user.email "ton-email-github@exemple.com"

Puis commit/push normalement :
git add .
git commit -m "feat: ma partie - auth & questions"
git push origin main

### 3B. Ton collegue (meme PC)

IMPORTANT : Avant de commit, ton collegue doit CHANGER l'identite Git locale :

cd C:\medstack\medstack
git config user.name "Prenom Collegue"
git config user.email "email-du-collegue@github.com"

git config user.name
git config user.email

git checkout -b feature/partie-collegue

git add .
git commit -m "feat: partie collegue - notifications & UI"

Au moment du push, Git demandera les identifiants GitHub du collegue :
git push origin feature/partie-collegue

Si une fenetre de connexion apparait, c'est le collegue qui doit se connecter avec SON compte GitHub.

### 3C. Merger sur main

Sur GitHub.com, le collegue cree une Pull Request de feature/partie-collegue vers main.
Toi (proprietaire) approuves et merges.

Resultat : L'historique main montre des commits des 2 personnes, avec liens vers les 2 profils GitHub.

---

## Script rapide (PowerShell)

Pour ne pas se tromper, utilise ce script a chaque fois avant de commit :

# POUR TOI
git config user.name "Ton Nom"
git config user.email "ton@email.com"

# POUR TON COLLEGUE
git config user.name "Nom Collegue"
git config user.email "collegue@email.com"

---

## Regles d'or

1. Toujours verifier avant de commit : git config user.name / git config user.email
2. Jamais de mot de passe partage : chacun utilise SON compte GitHub
3. Une branche = une personne (ou une feature) pour eviter les conflits
4. GitHub associe les commits a l'email : l'email doit correspondre a l'email principal du compte GitHub
