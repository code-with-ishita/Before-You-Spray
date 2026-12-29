# Before You Spray

**A yellow leaf is not a reason to spray.** Answer a few quick checks about your sick plant. Before You Spray finds the likely cause and tells you whether a spray would help at all.

Designed and developed by **Ishita Parvin**.

![The home page, with a 3D tomato plant](screenshot.png)

## The problem

Different plant problems can look almost the same. A yellow tomato leaf can mean low nitrogen, low magnesium, too much water, a wilt disease or spider mites, and a fungicide cures none of them.

- In a [2002 study in southern India](https://www.researchgate.net/publication/248980450_Farmers'_perceptions_and_practices_for_managing_tomato_leaf_curl_virus_disease_in_southern_India), about 90% of farmers relied mainly on pesticides against a tomato leaf curl virus. Only 2% knew that whiteflies spread it.
- A [well-known photo-based disease model](https://arxiv.org/abs/1604.03169) scored 99.35% on its own test photos, but 31.4% on photos taken in different conditions.

## The solution

Choose your plant and answer a few picture checks. The app updates the odds after each answer and ends with an action, such as **don't spray, use plain water first, act today, or ask an expert.**

- **Six plants:** tomato, potato, chilli and pepper, cucumber, rose and leafy houseplants. The problems, checks, advice, sources and 3D plant all change with your choice.
- **3D plant:** each large leaf is a possible cause. Unlikely ones wither and fall as you answer.
- **Smart checks:** it asks the check that should settle the spray decision fastest, and shows why.
- **Both mistakes count:** it weighs a needless spray against a missed disease.
- **Honest doubt:** if the clues don't fit together, it says so and writes a report you can show an expert.
- **22 practice plants**, so anyone can try it without a sick plant.
- **A live simulator** that tests four methods on 1,000 computer-made plants.

## Run it

Open `index.html` in a modern browser. There is nothing to install and no server, account or API key. It works offline.

To put it online with GitHub Pages: open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.

## How it works

1. Every common problem for the chosen plant starts with a probability.
2. Each answer updates those probabilities with Bayes' rule. Answers count at slightly less than full weight, because clues overlap.
3. The next check is the one with the largest expected drop in doubt. Doubt about the action counts for 80%, and doubt about the exact cause for 20%.
4. The app gives a verdict only when acting looks less risky than asking an expert first. It never says "don't spray" while there is a 3% chance or more of a disease that spreads within days, such as late blight.
5. If no spray is needed, it keeps checking until it can name the likely cause.

## Simulator results

Average over 30,000 simulated plants (five batches of 1,000 for each of the six plants). About 10% of answers were misread, about 10% were left blank, and the app's own numbers were deliberately made moderately wrong:

| Method | Right call | Needless or wrong spray | Treatment missed | Sent to an expert | Checks |
|---|---|---|---|---|---|
| Spray straight away | 16.5% | 83.5% | 0% | 0% | 0 |
| Judge by first look | 67.4% | 19.1% | 13.5% | 0% | 1 |
| Same app, random check order | 79.4% | 9.8% | 4.3% | 6.6% | 6.3 |
| **Before You Spray** | **81.5%** | **6.6%** | **3.0%** | **8.9%** | **5.4** |

Right calls by plant: tomato 83%, potato 81%, chilli and pepper 79%, cucumber 77%, rose 81%, houseplant 88%.

These are computer-made plants, not field results. They test the method, not its accuracy on real farms.

## Limits

- Six kinds of plant, with 10 to 12 common leaf problems for each. It does not cover chewed leaves, or problems that only show on fruit, flowers or roots.
- The probabilities are estimates, based on published plant-health guides. They are not measured field data, and no plant expert has reviewed them yet.
- It has not been tested on real plants.
- It gives general guidance. Always follow local advice and the product label.

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css` | Pages and design |
| `plants.js` | The six plants, with their problems, checks and expected answers |
| `engine.js` | Probabilities, choice of checks, spray decision and simulator |
| `knowledge.js` | Advice, sources and practice plants |
| `leaves.js` | Draws every leaf and symptom in code |
| `plant3d.js` | The 3D plants |
| `app.js` | Page behaviour |
| `three.min.js`, `archivo.woff2` | Three.js r158 and the Archivo font, included so the site works offline |

## Credits

Designed and developed by Ishita Parvin.

Plain HTML, CSS and JavaScript with [Three.js](https://threejs.org) (MIT) and [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License). All leaves are computer-made illustrations. Sources for the plant advice are listed on the Method page.
