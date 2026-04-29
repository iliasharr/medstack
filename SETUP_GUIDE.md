# GUIDE RAPIDE - Pusher a 2 sur GitHub

## INFOS
- Repo : https://github.com/iliasharr/medstack
- Proprietaire : iliasharr
- Collegue : ismailelmendili-svg

---

## ETAPE 1 : POUSSER LE CODE INITIAL (iliasharr)

Dans PowerShell, dossier C:\medstack\medstack :

```powershell
git remote add origin https://github.com/iliasharr/medstack.git
git branch -M main
git push -u origin main
```

> A la premiere fois, Git demandera ton mot de passe GitHub.  
> Utilise un **Personal Access Token** (Settings -> Developer settings -> Personal access tokens -> Tokens classic)

---

## ETAPE 2 : AJOUTER LE COLLEGUE (sur GitHub.com)

1. Va sur https://github.com/iliasharr/medstack
2. Clic **Settings** (onglet en haut)
3. Menu gauche -> **Collaborators**
4. **Add people** -> tape `ismailelmendili-svg`
5. Clic **Add**
6. Ton collegue accepte l'invitation sur https://github.com/notifications

---

## ETAPE 3 : TRAVAILLER A 2 (meme PC)

### Script magique

Dans le dossier projet, double-clic ou execute :
```powershell
.\switch-user.ps1
```

Choisir `1` pour toi, `2` pour le collegue. Le script configure automatiquement Git.

### Workflow recommande

**TOI (iliasharr)** sur `main` ou `feature/ton-prenom-xxx` :
```powershell
.\switch-user.ps1
# choix 1
git checkout main
# ... fais tes modifs ...
git add .
git commit -m "feat: description"
git push origin main
```

**TON COLLEGUE (ismailelmendili-svg)** sur `feature/collegue-ui` :
```powershell
.\switch-user.ps1
# choix 2 -> entre son vrai nom et email GitHub
git checkout feature/collegue-ui
# ... fais ses modifs ...
git add .
git commit -m "feat: description"
git push origin feature/collegue-ui
```

### Merger le travail du collegue

1. Sur GitHub.com : https://github.com/iliasharr/medstack/pulls
2. Le collegue clique **New Pull Request**
3. Base: `main` <- Compare: `feature/collegue-ui`
4. Clic **Create Pull Request**
5. Toi (iliasharr) approuves et cliques **Merge pull request**

**Resultat** : L'historique `main` montre les commits des 2 personnes avec leurs vrais profils.

---

## VERIFICATION

Pour verifier que ca marche avant le vrai push :
```powershell
git log --oneline --graph --all
```

Tu dois voir les branches `main` et `feature/collegue-ui` cote a cote.

---

## SI CA PLANTE

**Erreur "failed to push some refs"** :
```powershell
git pull origin main --rebase
git push origin main
```

**Erreur d'authentification** : Genere un Personal Access Token sur GitHub (classic, coche "repo").

**Conflit de branches** :
```powershell
git checkout main
git merge feature/collegue-ui
```
