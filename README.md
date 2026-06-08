# Leben in Deutschland – Berlin Practice

Interactive practice site for the **Leben in Deutschland (LiD)** citizenship test, focused on **Berlin**.

- **310 questions** across **31 sets** (10 questions per set)
- Sets 1–30: general LiD questions (Q1–Q300)
- Set 31: Berlin-specific questions (Q301–Q310)
- Answers and score revealed only after completing all 10 questions in a set
- Best scores saved in your browser (localStorage)

## Live site

**https://arjundandagi.github.io/lid-exam-prep/**

> GitHub Pages serves project sites at `https://<user>.github.io/<repo>/`.  
> To use a shorter URL like `https://arjundandagi.github.io/lid/`, rename the repository to `lid` in GitHub **Settings → General → Repository name**.

## Local development

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

### Regenerate questions from source

After editing `test.md`:

```bash
npm run parse
```

This updates `data/questions.json`.

## Project structure

```
├── index.html          # App shell
├── app.js              # Quiz logic
├── styles.css          # UI styles
├── data/questions.json # Parsed question bank
├── scripts/            # Markdown → JSON parser
└── test.md             # Source questions
```

## License

Question content is for personal study. Code in this repository is provided as-is for exam preparation.
