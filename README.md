# Levysoft Lab

Pagina statica moderna per GitHub Pages, pensata per elencare progetti HTML, demo statiche, tool, esperimenti e prototipi.

## File inclusi

- `index.html`: struttura della pagina
- `style.css`: stile grafico responsive
- `app.js`: caricamento progetti, filtri, ricerca e card
- `projects.json`: archivio modificabile dei progetti
- `assets/screenshots/`: cartella dove inserire eventuali immagini di anteprima

## Come provarla in locale

Apri un terminale nella cartella del progetto ed esegui:

```bash
python3 -m http.server 8000
```

Poi visita:

```text
http://localhost:8000
```

## Come aggiungere un progetto

Modifica `projects.json` aggiungendo una nuova voce:

```json
{
  "id": "nome-progetto",
  "title": "Nome Progetto",
  "description": "Descrizione breve del progetto.",
  "category": "Web Experiment",
  "tags": ["HTML", "CSS", "JavaScript"],
  "status": "Prototype",
  "year": "2026",
  "demo": "nome-progetto/",
  "repo": "https://github.com/levysoft/nome-progetto",
  "image": "assets/screenshots/nome-progetto.png",
  "featured": false
}
```

## Pubblicazione su GitHub Pages

Carica questi file nella root del repository oppure nella cartella configurata per Pages. Poi abilita GitHub Pages dalle impostazioni del repository.

## Note

Se apri `index.html` direttamente con doppio clic, il browser potrebbe bloccare il caricamento di `projects.json`. Usa un piccolo server locale come indicato sopra.
