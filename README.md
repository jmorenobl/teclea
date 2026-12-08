<div align="center">

# ⌨️ Teclea

**A touch-typing game for kids aged 8–12, built for the Spanish keyboard.**

*ñ, accents with the dead key, ¿ and ¡: the keys English-first tutors get wrong.*

[![AWS Amplify](https://img.shields.io/badge/deployed%20on-AWS%20Amplify%20(Basic)-FF9900?logo=awsamplify&logoColor=white)](#-how-its-built)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](#-tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](#-tech-stack)
[![Node](https://img.shields.io/badge/Node-24-5FA04E?logo=nodedotjs&logoColor=white)](#-tech-stack)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](#-license)

**[▶ Play the demo](#)** · **[🎬 Watch the video](#)** · **[📝 Read the article](#)**

<sub>Entry for the <b>AWS Amplify Your Ideas</b> competition · Category: <i>Daily life enhancement</i></sub>

</div>

---

> [!NOTE]
> **Work in progress.** The game rules are fully specified (see [`features/`](features/)) and the build is under way. Links above will go live before the January 15, 2027 deadline.

## 💡 Why

My daughter is 9. At that age a child can already learn to type with all ten fingers: she reads fluently, her hands reach the whole keyboard, and she can focus for 10–15 minutes. If she learns by looking at the keys with two fingers, that habit takes years to undo.

Almost every typing tutor is designed for the **English keyboard**. A Spanish-speaking child meets:

| The problem | What Teclea does |
|:--|:--|
| **ñ** is a strange key nobody teaches | It's on the home row, so it's in the very first lesson: *«ñaña»* |
| **Accents** use a *dead key* (´ then a), and tutors often "eat" the letter | ´ + a counts as one correct **á**; ´ + a letter that can't take it is a miss |
| **¿ ¡** are missing altogether | A whole world for capitals, questions and exclamations |
| Spanish tutors are plain text drills | Typing **is the game controller**: every correct key moves your character |
| Parents have no idea how it's going | A family dashboard: minutes practised, accuracy, speed and trouble keys |

## 🎮 How it plays

```mermaid
flowchart LR
    A["🔑 Type the word<br/>on screen"] --> B{"Right key?"}
    B -- "yes" --> C["🏃 Character moves<br/>streak +1"]
    B -- "no" --> D["Text waits<br/>type the right one"]
    C --> E{"10 in a row?"}
    E -- "yes" --> F["⚡ Turbo!"]
    C --> G["Level ends<br/>≥ 90 % accuracy"]
    G --> H["⭐ Stars<br/>next level unlocks"]
```

- **The on-screen keyboard shows which finger goes on each key**, with a colour *and* a number per finger, so it never relies on colour alone.
- **Hidden review:** the 2–3 keys a child misses most come back more often in the next game, without saying so.
- **No "Game Over"** and no countdown in the first worlds. Below 90 % it's simply *"Almost! Try again"*.
- **Short sessions** of 1–3 minutes; a parent can set a daily limit and the game says goodbye when it's reached.

### Six worlds, three levels and a boss each

| | World | New keys | What you type |
|:-:|:--|:--|:--|
| 🏡 | **1. Home row** | A S D F G · H J K L Ñ · space | Real words from day one: *sala, hada, falda* |
| ⛰️ | **2. Top row** | Q W E R T · Y U I O P | Almost all of Spanish: your own name, short sentences |
| 🌊 | **3. Bottom row** | Z X C V B · N M , . - | The whole alphabet, meaningful sentences |
| ❓ | **4. Capitals & signs** | Shift with the opposite hand, ¿ ? ¡ ! | Names, questions, exclamations |
| ✍️ | **5. Accents** | The dead key, á é í ó ú ü | Words from her school year: accents, b/v, h |
| 🔢 | **6. Numbers** | The number row | Times tables (7 × 8 = 56), dates, short texts at pace |

| Stars | Accuracy |
|:-:|:-:|
| ⭐ | ≥ 90 % |
| ⭐⭐ | ≥ 93 % |
| ⭐⭐⭐ | ≥ 97 % |

Levels are **data**, not code: adding or tuning a level means editing a list of words, not programming.

## 👨‍👩‍👧 For families

- **One adult account per family.** Each child gets a profile with an alias and an avatar: **no email, no password, no personal data**.
- Parental consent is requested when a child profile is created (GDPR and Spanish LOPDGDD, art. 7: under 14).
- **No third-party analytics, no ads, no shop, no chat.** Rewards are only earned by playing.
- A parent can delete a profile and all its progress, or download the data.
- Siblings have separate profiles; no family can see another.

### 🧑‍⚖️ For the jury

A **demo family** button gets you in **without signing up**: a seeded family with a fictional child and sample progress, using the real authentication. Whatever you play there is reset, and it gives access to nothing else.

## 🏗️ How it's built

```mermaid
flowchart TB
    subgraph Browser["🖥️ Browser (instant, no server round-trip)"]
        UI["Screens & game<br/>SVG keyboard · CSS / Canvas · Web Audio"]
        Core["Game logic<br/>pure TypeScript module, no DOM"]
        UI --> Core
    end
    subgraph Amplify["☁️ AWS Amplify · Basic (free) plan"]
        Host["Hosting<br/>Next.js SSR"]
        Auth["Authentication<br/>adult accounts"]
        DB[("Managed Postgres<br/>families · profiles · progress")]
    end
    Browser -- "save at the end of each game" --> Host
    Host --> Auth
    Host --> DB
```

### Rules first, as executable scenarios

Every rule of the game is written as a **Gherkin scenario** before any code exists: **58 scenarios across 7 features** in [`features/`](features/). They are the contract: code is written until they pass, and they are never changed to make code pass.

```gherkin
@PUL-003
Escenario: Tras un fallo hay que escribir el carácter correcto
  Dado el texto "sala"
  Cuando pulsa estas teclas
    | tecla |
    | s     |
    | d     |
    | a     |
  Entonces la posición es "2", con "2" aciertos en "3" pulsaciones
  Y la partida no está terminada
```

| Feature | What it pins down |
|:--|:--|
| [`01-resultado`](features/01-resultado.feature) | Accuracy and words per minute |
| [`02-progreso`](features/02-progreso.feature) | Stars, unlocking levels, bosses and worlds |
| [`03-pulsaciones`](features/03-pulsaciones.feature) | Keystrokes, dead keys, Caps Lock |
| [`04-teclado`](features/04-teclado.feature) | Which finger goes on each key |
| [`05-repaso`](features/05-repaso.feature) | Hidden review of weak keys |
| [`06-rachas`](features/06-rachas.feature) | Streaks, turbo and daily streaks |
| [`07-sesion`](features/07-sesion.feature) | Session length and daily limit |

The game logic is built from these scenarios with **Lictor**, a tool that runs a coding agent against Gherkin scenarios inside strict guardrails: strict `tsc` and ESLint on every attempt, protected test drivers, and no touching the specs.

### AWS Amplify, built with the agent skill

The app, backend, migrations and deployments are created with the **`aws-amplify` skill from the [AWS Agent Toolkit](https://github.com/aws/agent-toolkit-for-aws)**, used from Claude Code:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify --agent claude-code
aws agent-toolkit list-installed-skills   # aws-amplify v3
```

<!-- TODO: add the prompts used to create the app, backend and migrations, and a screenshot of the skill in action. -->

## 🧰 Tech stack

| Layer | Choice |
|:--|:--|
| Framework | Next.js 16 (App Router) on Node 24 |
| Language | TypeScript, `strict`, run with Node's type stripping |
| Game | SVG + CSS keyboard, CSS / Canvas 2D animations, Web Audio |
| Backend | AWS Amplify: hosting, managed Postgres, authentication |
| Tests | `node:test` with JUnit output, zero dependencies |
| Quality | `tsc --strict`, ESLint |
| Install | PWA: own icon, full screen |

## 🚀 Run it locally

```bash
# Node 24 required
npm install
npm run typecheck
npm run lint
npm test
```

<!-- TODO: dev server and local Amplify backend once the app exists. -->

## 📈 Measured impact

The real user is a 9-year-old in 4th grade, practising 10–15 minutes a day. Her accuracy and speed, week by week, will be published here.

| Week | Accuracy | Words per minute | Minutes / day |
|:-:|:-:|:-:|:-:|
| 1 | — | — | — |

<sub>In public material she appears only as hands on a keyboard and an alias.</sub>

## 🗺️ Roadmap

- [x] Product requirements and game rules
- [x] 58 scenarios for the game logic
- [ ] Game logic, built from the scenarios
- [ ] Game screens: on-screen keyboard, character, sound
- [ ] Families, profiles and parent dashboard on Amplify
- [ ] Demo family for the jury
- [ ] Worlds 1–3 complete, then 4–6
- [ ] **Later:** classroom mode for teachers, Latin American layout, other systems

## 📚 Docs

| | |
|:--|:--|
| [`docs/PRD.md`](docs/PRD.md) | What is built, for whom, with which rules (Spanish) |
| [`docs/amplify.md`](docs/amplify.md) | Notes on the new Amplify: Basic plan limits, Postgres, auth (Spanish) |
| [`features/`](features/) | The executable game rules (Spanish Gherkin) |

## 📄 License

[MIT](LICENSE).

<div align="center">
<sub>Made with ❤️ so a kid can learn to type without looking.</sub>
</div>
