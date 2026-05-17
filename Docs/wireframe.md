# Wireframe v1

# Personal AI Language Practice Workspace

## 0. Tujuan Dokumen

Dokumen ini menerjemahkan **Method Blueprint v1** menjadi struktur wireframe UX untuk aplikasi belajar bahasa berbasis AI, context, session dashboard, dan practice/review system.

Fokus wireframe ini:

```txt
Chat-first entry
Brainstorming flow
Context upload
Session-isolated dashboard
AI sidepanel
Knowledge folder
Practice widget library
Review test setup
Weakness diagnosis
Progress dashboard
```

Dokumen ini **bukan desain visual final** dan **bukan technical implementation spec**. Ini adalah blueprint layout dan alur UX.

---

## 1. Product UX Summary

Aplikasi dibuka sebagai AI chat.

User bisa:

```txt
Upload context
Paste text
Tambah image/PDF
Atau prompt langsung ke AI
```

Setelah AI melakukan brainstorming, user menekan:

```txt
End Brainstorm & Continue to Exercise
```

Lalu tampilan berubah menjadi session dashboard.

Setiap session punya:

```txt
AI sidepanel
Knowledge folder
Context map
Extracted material
Practice widgets
Review queue
Weakness diagnosis
Progress tracking
```

---

## 2. Information Architecture

```txt
App
│
├── Home / Chat Entry
│   ├── New Learning Session
│   ├── Upload Context
│   └── Prompt AI
│
├── Brainstorming Mode
│   ├── Chat with AI
│   ├── Context Preview
│   ├── Learning Focus Selection
│   └── Continue to Exercise
│
├── Session Workspace
│   ├── AI Sidepanel
│   ├── Dashboard Overview
│   ├── Knowledge Folder
│   ├── Vocabulary
│   ├── Grammar Patterns
│   ├── Practice Widgets
│   ├── Review Test
│   ├── Weakness Diagnosis
│   └── Progress
│
└── Practice Mode
    ├── Test Setup
    ├── Question Player
    ├── Feedback State
    ├── Result Summary
    └── Dashboard Update
```

---

## 3. Global Layout Concept

### Desktop Layout

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                     │
│ Logo / Session Name / Language / Settings / Profile                         │
├───────────────────────┬─────────────────────────────────────────────────────┤
│ Left Sidebar           │ Main Workspace                                      │
│                        │                                                     │
│ Sessions               │ Dynamic content area                                │
│ - German Dativ         │ - Chat entry                                        │
│ - English Interview    │ - Brainstorming                                     │
│ - Netzwerk Chapter 2   │ - Dashboard                                         │
│                        │ - Practice mode                                     │
│ New Session Button     │                                                     │
├───────────────────────┴─────────────────────────────────────────────────────┤
│ Optional bottom status: Review due / Active session / Sync status            │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Session Workspace Layout

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Session Header                                                              │
│ German Dativ Practice · German · Grammar + Vocabulary · 18 reviews due       │
├─────────────────────────────┬───────────────────────────────────────────────┤
│ AI Sidepanel                 │ Session Dashboard                             │
│                              │                                               │
│ Chat with AI                 │ Context Map                                   │
│ Add context                  │ Extracted Vocabulary                          │
│ Generate flashcards          │ Grammar Patterns                              │
│ Explain grammar              │ Practice Widgets                              │
│ Create review                │ Review Queue                                  │
│                              │ Weakness Diagnosis                            │
│                              │ Progress                                      │
└─────────────────────────────┴───────────────────────────────────────────────┘
```

---

## 4. Screen 1 — Home / Chat Entry

### Purpose

User memulai ruang belajar baru melalui chat, file upload, atau prompt bebas.

### UX Goal

Membuat user merasa:

```txt
Aku bisa bawa materi apa pun dan AI akan bantu ubah jadi latihan.
```

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Logo                                                                        │
│                                                                             │
│                    What do you want to practice today?                      │
│                                                                             │
│        Upload a PDF, image, text, or simply tell AI what to learn.           │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Chat input                                                            │  │
│  │ "Aku mau belajar dativ dari PDF ini..."                               │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  [ Upload PDF ] [ Upload Image ] [ Paste Text ] [ Start with Prompt ]        │
│                                                                             │
│  Recent Sessions                                                            │
│  ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────┐ │
│  │ German Dativ          │ │ English Interview     │ │ Netzwerk Chapter 2 │ │
│  │ 18 reviews due        │ │ 4 weak phrases        │ │ 32 vocab items     │ │
│  └───────────────────────┘ └───────────────────────┘ └───────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Components

```txt
Hero prompt
Upload buttons
Chat input
Recent session cards
New session action
```

### Empty State Copy

```txt
Bring any material. AI will turn it into vocabulary, grammar, tests, and review.
```

---

## 5. Screen 2 — Brainstorming Mode

### Purpose

AI memahami tujuan belajar user sebelum membuat dashboard.

### UX Goal

User merasa AI tidak langsung asal generate materi, tapi memahami niat belajar terlebih dahulu.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ New Session: Brainstorming                                                  │
├───────────────────────────────────────┬─────────────────────────────────────┤
│ Chat Area                              │ Context Preview                     │
│                                       │                                     │
│ AI: Aku bisa bantu ubah materi ini     │ Uploaded Context                    │
│ menjadi latihan. Fokus kamu apa?       │ ┌───────────────────────────────┐   │
│                                       │ │ dativ_lesson.pdf               │   │
│ User: Grammar dan vocabulary.          │ │ 12 pages                       │   │
│                                       │ └───────────────────────────────┘   │
│ AI: Oke, aku akan fokus ke dativ,      │                                     │
│ artikel, vocabulary, dan contoh        │ Detected: German                   │
│ kalimat.                               │ Possible focus: Grammar, Vocab     │
│                                       │                                     │
│ ┌───────────────────────────────────┐ │ Learning Focus                     │
│ │ Chat input                         │ │ [x] Grammar                        │
│ └───────────────────────────────────┘ │ [x] Vocabulary                     │
│                                       │ [ ] Speaking                       │
│ [ Continue Brainstorm ]               │ [ ] Reading                        │
│ [ End Brainstorm & Continue Exercise ]│ [x] Mixed Review                   │
└───────────────────────────────────────┴─────────────────────────────────────┘
```

### Key Components

```txt
Brainstorming chat
Context preview
Detected language
Learning focus checklist
Continue Brainstorm button
End Brainstorm & Continue Exercise button
```

### AI Behavior

AI harus menanyakan maksimal 2–4 pertanyaan penting:

```txt
Bahasa target
Fokus belajar
Jenis latihan yang diinginkan
Level atau kesulitan jika perlu
```

### Main CTA

```txt
End Brainstorm & Continue to Exercise
```

---

## 6. Screen 3 — Extraction / Processing State

### Purpose

Menunjukkan AI sedang mengubah context menjadi materi belajar.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Building your learning dashboard...                                         │
│                                                                             │
│  Step 1  Reading context                         [ done ]                   │
│  Step 2  Detecting grammar and vocabulary        [ done ]                   │
│  Step 3  Extracting practice items               [ loading ]                │
│  Step 4  Mapping items to exercise widgets       [ waiting ]                │
│  Step 5  Creating review queue                   [ waiting ]                │
│                                                                             │
│  Found so far:                                                              │
│  - 18 vocabulary candidates                                                 │
│  - 3 grammar patterns                                                       │
│  - 12 example sentences                                                     │
│                                                                             │
│  Please keep this session open while AI builds your dashboard.               │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Components

```txt
Processing steps
Live extraction summary
Progress indicator
Cancel option
```

---

## 7. Screen 4 — Session Dashboard Overview

### Purpose

Dashboard utama untuk satu learning session.

### UX Goal

User langsung tahu:

```txt
Apa isi materi ini?
Apa yang harus dipelajari?
Apa review hari ini?
Apa kelemahan saya?
Apa latihan berikutnya?
```

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ German Dativ Practice                                                       │
│ German · Grammar + Vocabulary · 3 contexts · 18 reviews due                 │
│ [ Start Review Test ] [ Add Context ] [ Generate Practice ]                 │
├───────────────────────────┬─────────────────────────────────────────────────┤
│ AI Sidepanel              │ Dashboard                                       │
│                           │                                                 │
│ Ask AI...                 │ ┌────────────────────┐ ┌─────────────────────┐ │
│                           │ │ Review Due          │ │ Weak Areas          │ │
│ + Add context             │ │ 18 items            │ │ Dativ articles      │ │
│ + Explain grammar         │ │ Start now           │ │ der → dem           │ │
│ + Make flashcards         │ └────────────────────┘ └─────────────────────┘ │
│ + Create test             │                                                 │
│ + Analyze weakness        │ ┌────────────────────┐ ┌─────────────────────┐ │
│                           │ │ Vocabulary          │ │ Grammar Patterns    │ │
│                           │ │ 24 items            │ │ 4 patterns          │ │
│                           │ │ 8 weak              │ │ 2 weak              │ │
│                           │ └────────────────────┘ └─────────────────────┘ │
│                           │                                                 │
│                           │ Context Map                                     │
│                           │ ┌─────────────────────────────────────────────┐ │
│                           │ │ Main topic: Dativ in daily sentences         │ │
│                           │ │ Subtopics: articles, verbs, prepositions     │ │
│                           │ └─────────────────────────────────────────────┘ │
│                           │                                                 │
│                           │ Recommended Next Practice                      │
│                           │ ┌─────────────────────────────────────────────┐ │
│                           │ │ Dativ Article Drill · 15 questions · 10 min  │ │
│                           │ │ [ Start ]                                    │ │
│                           │ └─────────────────────────────────────────────┘ │
└───────────────────────────┴─────────────────────────────────────────────────┘
```

### Dashboard Cards

```txt
Review Due
Weak Areas
Vocabulary
Grammar Patterns
Context Coverage
Accuracy
Recommended Practice
```

---

## 8. Screen 5 — AI Sidepanel

### Purpose

AI sidepanel adalah learning agent yang mengelola session.

### Wireframe

```txt
┌───────────────────────────────┐
│ AI Learning Agent             │
├───────────────────────────────┤
│ Ask or command AI             │
│                               │
│ Quick Actions                 │
│ [ Add context ]               │
│ [ Make flashcards ]           │
│ [ Explain weak grammar ]      │
│ [ Create review test ]        │
│ [ Generate examples ]         │
│ [ Search web context ]        │
│                               │
│ Chat                          │
│ AI: Kamu sering salah der →   │
│ dem. Mau latihan khusus?      │
│                               │
│ User: Ya, buat 10 soal.       │
│                               │
│ ┌───────────────────────────┐ │
│ │ Message AI...              │ │
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

### AI Sidepanel Commands

```txt
Tambah context baru
Buat flashcard dari context terakhir
Buat latihan grammar
Jelaskan kelemahan saya
Buat test 20 soal
Buat contoh kalimat tambahan
Cari materi pendukung dari web
Update dashboard
```

---

## 9. Screen 6 — Knowledge Folder

### Purpose

Menampilkan semua context yang menjadi rujukan session.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Knowledge Folder                                                            │
│ German Dativ Practice                                                       │
│ [ Add PDF ] [ Add Image ] [ Paste Text ] [ Add Web Context ]                │
├─────────────────────────────────────────────────────────────────────────────┤
│ Sources                                                                     │
│                                                                             │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │ dativ_lesson.pdf                                                      │   │
│ │ Type: PDF · 12 pages · Source: User context                            │   │
│ │ Extracted: 18 vocab, 3 grammar patterns                                │   │
│ │ [ View ] [ Re-extract ] [ Remove ]                                      │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │ exercise_screenshot.png                                                │   │
│ │ Type: Image · Source: User context                                      │   │
│ │ Extracted: 8 fill-blank candidates                                      │   │
│ │ [ View ] [ Re-extract ] [ Remove ]                                      │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │ AI expansion: Dativ daily examples                                     │   │
│ │ Type: AI-generated expansion                                           │   │
│ │ Added: 12 example sentences                                             │   │
│ │ [ View ] [ Disable ]                                                    │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Source Labels

```txt
User context
AI-generated expansion
Web search
User-added manually
```

---

## 10. Screen 7 — Extracted Vocabulary

### Purpose

Menampilkan vocabulary yang diambil dari context dan siap dipakai untuk practice/review.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Extracted Vocabulary                                                        │
│ [ All ] [ Weak ] [ New ] [ Mastered ] [ Source ] [ Add manually ]           │
├─────────────────────────────────────────────────────────────────────────────┤
│ Word        │ Article │ Meaning │ Example                 │ Status │ Action │
├─────────────┼─────────┼─────────┼─────────────────────────┼────────┼────────┤
│ Tisch       │ der     │ meja    │ Ich sitze an dem Tisch. │ Weak   │ Review │
│ Frau        │ die     │ wanita  │ Ich helfe der Frau.     │ Learn  │ Review │
│ Kind        │ das     │ anak    │ Ich helfe dem Kind.     │ New    │ Review │
└─────────────┴─────────┴─────────┴─────────────────────────┴────────┴────────┘
```

### Actions

```txt
Review item
Edit item
Add to weak drill
Generate examples
Remove from review
```

---

## 11. Screen 8 — Grammar Patterns

### Purpose

Menampilkan grammar pattern yang diekstrak dari context.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Grammar Patterns                                                            │
│ [ All ] [ Weak ] [ Practiced ] [ Needs explanation ]                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │ Dativ Article Transformation                                           │   │
│ │ Rule: der → dem, die → der, das → dem                                  │   │
│ │ Examples: Ich helfe dem Mann. Ich helfe der Frau.                      │   │
│ │ Weakness: High                                                        │   │
│ │ [ Practice ] [ Explain ] [ Generate more examples ]                    │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │ Dativ Verbs                                                           │   │
│ │ Rule: helfen, danken, antworten often use dativ                        │   │
│ │ Weakness: Medium                                                      │   │
│ │ [ Practice ] [ Explain ]                                               │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 12. Screen 9 — Review Test Setup

### Purpose

User mengatur review/test sebelum mulai.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Review Test Setup                                                           │
├───────────────────────────────────────┬─────────────────────────────────────┤
│ Question Types                         │ Test Settings                       │
│                                       │                                     │
│ [x] Flashcard                         │ Number of questions                 │
│ [x] Multiple Choice                   │ [ 20 ]                              │
│ [x] Fill the Blank                    │                                     │
│ [x] Der/Die/Das Picker                │ Timer                               │
│ [x] Dativ Transform                   │ [ 15 minutes ]                      │
│ [x] Translation Recall                │                                     │
│ [x] Error Correction                  │ Focus                               │
│ [ ] Speaking Prompt                   │ (x) Weak items                      │
│ [ ] Writing Prompt                    │ ( ) New items                       │
│                                       │ ( ) All material                    │
│                                       │ ( ) Grammar only                    │
│                                       │ ( ) Vocabulary only                 │
│                                       │                                     │
│                                       │ [ Start Review Test ]               │
└───────────────────────────────────────┴─────────────────────────────────────┘
```

---

## 13. Screen 10 — Practice Player

### Purpose

Tempat user mengerjakan soal satu per satu.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Review Test · Question 4/20 · 12:41 left                                    │
│ Focus: Weak Items · Widget: Fill the Blank                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                      Ich helfe ___ Frau.                                    │
│                                                                             │
│                 ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│                 │ die      │ │ der      │ │ das      │ │ dem      │        │
│                 └──────────┘ └──────────┘ └──────────┘ └──────────┘        │
│                                                                             │
│  [ Hint ]                                      [ Check Answer ]              │
│                                                                             │
│  Source: dativ_lesson.pdf · Page 3                                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Practice Player Components

```txt
Question progress
Timer
Question widget
Hint
Check answer
Source label
Skip
Report issue
```

---

## 14. Screen 11 — Feedback State

### Correct Answer

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Correct                                                                     │
│                                                                             │
│ Ich helfe der Frau.                                                         │
│                                                                             │
│ Explanation:                                                                │
│ “helfen” uses dativ. “die Frau” becomes “der Frau”.                          │
│                                                                             │
│ [ Next Question ]                                                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Wrong Answer

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Not quite                                                                   │
│                                                                             │
│ Your answer: die                                                            │
│ Correct answer: der                                                         │
│                                                                             │
│ Why:                                                                        │
│ Setelah “helfen”, German memakai dativ.                                      │
│ “die Frau” berubah menjadi “der Frau”.                                       │
│                                                                             │
│ This item will appear again sooner.                                         │
│                                                                             │
│ [ Try Similar ] [ Next Question ]                                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Repeated Mistake Feedback

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Pattern detected                                                            │
│                                                                             │
│ Kamu sering salah pada perubahan: die → der dalam dativ.                    │
│                                                                             │
│ Recommended:                                                                │
│ Dativ Feminine Article Drill · 10 questions                                 │
│                                                                             │
│ [ Start Mini Drill ] [ Continue Test ]                                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 15. Screen 12 — Test Result Summary

### Purpose

Menampilkan hasil test dan update dashboard.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Review Complete                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│ Score                                                                       │
│ 14 / 20 correct · 70% accuracy                                              │
│                                                                             │
│ Strong Areas                                                                │
│ - Basic vocabulary recall                                                   │
│ - der/die/das recognition                                                   │
│                                                                             │
│ Weak Areas                                                                  │
│ - Dativ feminine article transformation                                     │
│ - Plural dativ ending                                                       │
│                                                                             │
│ Items Updated                                                               │
│ - 8 items moved to review                                                   │
│ - 5 items marked weak                                                       │
│ - 3 items mastered                                                          │
│                                                                             │
│ Recommended Next                                                            │
│ [ Start Weak Drill ] [ Review Dashboard ] [ Ask AI to Explain ]             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 16. Screen 13 — Weakness Diagnosis

### Purpose

Menampilkan kelemahan user berdasarkan pola kesalahan.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Weakness Diagnosis                                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ Top Weakness                                                                │
│                                                                             │
│ 1. Dativ Article Transformation                                             │
│    Issue: User sering memakai nominativ/akkusativ setelah dativ verb.        │
│    Example mistake: Ich helfe die Frau.                                     │
│    Correct: Ich helfe der Frau.                                             │
│    [ Practice 15 Questions ] [ Explain ]                                    │
│                                                                             │
│ 2. Plural Noun Form                                                         │
│    Issue: User belum konsisten membentuk plural.                             │
│    [ Practice ] [ Generate list ]                                           │
│                                                                             │
│ 3. Vocabulary Recall                                                        │
│    Issue: 8 words often forgotten.                                           │
│    [ Review Flashcards ]                                                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 17. Screen 14 — Add Context After Dashboard

### Purpose

User bisa menambah context kapan saja ke session yang sama.

### Wireframe

```txt
┌─────────────────────────────────────────────────────────────────────────────┐
│ Add Context to German Dativ Practice                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│ Choose context type                                                         │
│                                                                             │
│ [ Upload PDF ] [ Upload Image ] [ Paste Text ] [ Ask AI to Search Web ]     │
│                                                                             │
│ Instruction                                                                 │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │ Tambahkan materi ini ke dashboard, fokus ke plural dan artikel.         │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│ [ Add to Current Session ]                                                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

### After Add Context

```txt
AI extracts new material
Dashboard updates
Review queue adds new items
Context map expands
```

---

## 18. Mobile Wireframe Concept

### Mobile Navigation

Mobile sebaiknya memakai tab:

```txt
Chat
Dashboard
Practice
Folder
Progress
```

### Mobile Dashboard

```txt
┌───────────────────────────────┐
│ German Dativ Practice         │
│ 18 reviews due                │
│ [ Start Review ]              │
├───────────────────────────────┤
│ Weak Areas                    │
│ - der → dem                   │
│ - die → der                   │
├───────────────────────────────┤
│ Vocabulary                    │
│ 24 items · 8 weak             │
├───────────────────────────────┤
│ Grammar Patterns              │
│ 4 patterns · 2 weak           │
├───────────────────────────────┤
│ Recommended                   │
│ Dativ Drill · 10 min          │
│ [ Start ]                     │
└───────────────────────────────┘

Bottom Tabs:
[ Chat ] [ Dashboard ] [ Practice ] [ Folder ] [ Progress ]
```

---

## 19. Key UX States

### Empty State

```txt
No context yet.
Upload material or tell AI what you want to learn.
```

### Brainstorming State

```txt
AI is understanding your goal before creating exercises.
```

### Processing State

```txt
AI is extracting vocabulary, grammar, and practice items.
```

### Ready State

```txt
Your dashboard is ready.
Start review or add more context.
```

### Review Due State

```txt
18 items are ready for review in this session.
```

### Weakness State

```txt
AI found a recurring weakness. Practice this pattern next.
```

---

## 20. Primary Buttons and Actions

```txt
Start New Session
Upload Context
Continue Brainstorm
End Brainstorm & Continue to Exercise
Start Review Test
Add Context
Generate Practice
Make Flashcards
Explain Grammar
Start Weak Drill
Update Dashboard
```

---

## 21. UX Rules

### Rule 1

AI harus melakukan brainstorming sebelum membuat dashboard, kecuali user memilih auto mode.

### Rule 2

Setiap session punya dashboard dan review queue sendiri.

### Rule 3

AI tidak membuat bentuk UI baru. AI memilih dari widget library.

### Rule 4

Setiap materi harus punya source label.

### Rule 5

User bisa menambah context kapan saja.

### Rule 6

Dashboard harus berubah berdasarkan context dan progress.

### Rule 7

Feedback harus pendek dulu, lalu makin detail jika user terus salah.

### Rule 8

Review harus berbasis recall, bukan membaca ulang.

---

## 22. Suggested Sidebar Session Card

```txt
┌───────────────────────────────┐
│ German Dativ Practice         │
│ Grammar + Vocabulary          │
│ 18 reviews due                │
│ Weak: der → dem               │
└───────────────────────────────┘
```

---

## 23. Suggested Session Header

```txt
German Dativ Practice
German · Grammar + Vocabulary · 3 contexts · 18 reviews due

[ Start Review Test ] [ Add Context ] [ Generate Practice ]
```

---

## 24. Suggested Dashboard Card Set

```txt
Review Due
Weak Areas
Vocabulary Items
Grammar Patterns
Context Coverage
Accuracy
Recommended Practice
Recent Activity
```

---

## 25. MVP Wireframe Scope

Untuk MVP, screen yang wajib dibuat:

```txt
1. Home / Chat Entry
2. Brainstorming Mode
3. Extraction State
4. Session Dashboard
5. AI Sidepanel
6. Knowledge Folder
7. Vocabulary List
8. Grammar Patterns
9. Review Test Setup
10. Practice Player
11. Feedback State
12. Test Result Summary
13. Weakness Diagnosis
```

Screen yang bisa ditunda:

```txt
Advanced speaking scoring
Global analytics
Community sharing
Soft listening library
Marketplace materi
Full mobile polish
```

---

## 26. Final UX Summary

Aplikasi ini harus terasa seperti:

```txt
Buka app
↓
Chat dengan AI
↓
Bawa context
↓
Brainstorm tujuan belajar
↓
Klik continue to exercise
↓
Dashboard belajar muncul
↓
Latihan grammar/vocab/review
↓
AI membaca kelemahan
↓
Dashboard berkembang
↓
User tambah context lagi kapan saja
```

Core UX promise:

> **Bring your own context. AI turns it into a personal language practice dashboard.**

Versi Indonesia:

> **Bawa materi sendiri. AI mengubahnya menjadi dashboard latihan bahasa yang personal, interaktif, dan terus berkembang.**

