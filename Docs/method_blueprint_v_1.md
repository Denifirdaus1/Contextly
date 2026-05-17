# Method Blueprint v1

# Personal AI Language Practice Workspace

## 0. Definisi Produk

Aplikasi ini adalah **AI Language Practice Workspace berbasis chat dan context**, di mana user membawa atau membuat materi sendiri, lalu AI mengubahnya menjadi dashboard latihan bahasa yang berisi grammar, vocabulary, flashcard, test, review, dan weakness diagnosis per session.

Aplikasi ini **bukan course app** seperti Duolingo/Busuu.

Aplikasi ini juga **bukan sekadar chatbot**.

Bentuk paling tepat:

```txt
ChatGPT khusus belajar bahasa
+
Anki-style review
+
grammar practice engine
+
context-based dashboard
+
AI learning agent
```

Positioning utama:

> **Your personal AI language practice workspace. Bring any context, turn it into practice, and review until you can use it.**

---

## 1. Filosofi Metode

Metode utama aplikasi ini:

# Context-to-Practice Method

```txt
Context
↓
Brainstorming
↓
Extraction
↓
Material Structuring
↓
Practice Widget Mapping
↓
Review Test
↓
Weakness Diagnosis
↓
Dashboard Evolution
```

Artinya:

1. User membawa atau membuat context.
2. AI memahami tujuan belajar user.
3. AI mengekstrak vocabulary, grammar, chunks, contoh kalimat, dan materi penting.
4. AI mengembangkan materi menjadi latihan.
5. AI memilih widget soal dari library.
6. User melakukan review/test.
7. Sistem membaca kelemahan user.
8. Dashboard berubah berdasarkan progress.

---

## 2. Prinsip Dasar Produk

### Prinsip 1 — User Membawa Context

User bebas membawa:

```txt
PDF
image
screenshot
text
artikel
email
catatan
soal latihan
buku bahasa
materi kerja
atau prompt langsung ke AI
```

Kalau user tidak punya file, user cukup prompt:

```txt
Aku mau belajar dativ bahasa Jerman.
```

Lalu AI bisa melakukan brainstorming dan, bila perlu, mencari context tambahan dari web.

---

### Prinsip 2 — Tidak Ada Fixed Curriculum

App tidak memaksa user masuk jalur:

```txt
A1 Lesson 1
A1 Lesson 2
A2 Lesson 1
```

Level seperti A1/A2/B1 boleh dipakai di belakang layar sebagai **difficulty guardrail**, tapi tidak menjadi struktur utama UI.

Jadi bukan:

```txt
Belajar berdasarkan kurikulum app
```

Melainkan:

```txt
Belajar berdasarkan context dan tujuan user
```

---

### Prinsip 3 — Satu Chat Session = Satu Ruang Belajar

Setiap chat session adalah satu **learning workspace**.

```txt
Chat Session
=
AI chat
+
knowledge folder
+
dashboard
+
review queue
+
progress memory
+
weakness memory
```

Setiap session terisolasi. Materi dari session lain tidak bercampur.

---

### Prinsip 4 — Review Per Session, Bukan Global

Tidak ada review global lintas semua folder.

Kalau user masuk session:

```txt
German Dativ Practice
```

Maka review hanya berisi item dari session itu.

Kalau user masuk session:

```txt
English Job Interview
```

Maka review hanya berisi materi English Job Interview.

Ini menjaga konteks tetap bersih.

---

### Prinsip 5 — AI Tidak Membuat UI Bebas

AI tidak generate layout soal secara bebas.

App punya **library widget latihan**.

AI hanya:

```txt
memahami materi
memilih widget yang cocok
mengisi pertanyaan
mengisi jawaban
mengisi feedback
mengisi explanation
mengatur difficulty
```

Jadi AI bukan “UI generator”, tapi **exercise content generator**.

---

## 3. Target Utama Metode Belajar

Prioritas utama aplikasi:

```txt
1. Pemahaman grammar
2. Pengembangan vocabulary dari context
3. Contoh kalimat
4. Contoh penggunaan
5. Flashcard
6. Fill the blank
7. Test/review campuran
8. Weakness diagnosis
```

Untuk German, fokus grammar utama:

```txt
der / die / das
plural
dativ
akkusativ
nominativ
word order
modalverb
trennbare Verben
preposition + case
sentence structure
```

Untuk English, fokus utama:

```txt
tenses
prepositions
phrasal verbs
sentence structure
natural expressions
professional phrases
daily vocabulary
```

---

## 4. User Journey Utama

### Stage 1 — Chat-First Opening

Saat user membuka app, yang muncul pertama adalah AI chat.

UI awal:

```txt
What do you want to practice today?

Upload a file, paste text, add image, or simply tell me what you want to learn.
```

User bisa:

```txt
Upload PDF
Upload image
Paste text
Atau prompt: “Aku mau belajar grammar dativ dari nol”
```

---

### Stage 2 — Brainstorming Phase

AI tidak langsung membuat dashboard.

AI masuk mode brainstorming.

Tujuan brainstorming:

```txt
Memahami target belajar user
Menentukan bahasa
Menentukan fokus: grammar/vocab/speaking/reading/test
Membaca context awal
Menentukan bentuk latihan yang cocok
Menentukan level kesulitan secara implisit
```

UI punya dua tombol utama:

```txt
Continue Brainstorm
End Brainstorm & Continue to Exercise
```

Contoh brainstorming:

```txt
User:
Aku mau belajar dari PDF ini.

AI:
Oke. Dari PDF ini, kamu mau fokus ke apa?

1. Vocabulary
2. Grammar
3. Speaking
4. Reading comprehension
5. Mixed review

Aku juga bisa mendeteksi otomatis kalau kamu mau.
```

Saat user klik:

```txt
End Brainstorm & Continue to Exercise
```

AI mulai membangun session dashboard.

---

### Stage 3 — Context Extraction

AI membaca semua context di session.

Context bisa berasal dari:

```txt
file user
gambar
teks
chat instruction
web search
materi tambahan AI
```

Agar AI tidak penuh context memory, app harus memakai metode retrieval-based processing, bukan memasukkan semua dokumen mentah ke prompt setiap kali.

---

### Stage 4 — Dashboard Generation

Setelah extraction selesai, UI berubah menjadi dashboard.

Chat tetap ada sebagai AI sidepanel.

Struktur:

```txt
Main area:
Session Dashboard

Side panel:
AI Chat Agent
```

Dashboard berisi:

```txt
Context Map
Extracted Vocabulary
Grammar Patterns
Practice Widgets
Review Queue
Weakness Diagnosis
Progress
Start Review Test
```

---

### Stage 5 — Practice and Review

User memilih:

```txt
jenis soal
jumlah soal
timer
fokus materi
difficulty
mode campur / mode fokus
```

Lalu mulai review/test.

Setelah test selesai:

```txt
Jawaban dianalisis
Weakness diperbarui
Review queue diperbarui
Dashboard berubah
AI memberi rekomendasi latihan berikutnya
```

---

## 5. Session Architecture Secara Metode

Setiap session punya 4 lapisan.

### 5.1 Chat Layer

Fungsi:

```txt
brainstorming
bertanya ke AI
menambah context
meminta latihan baru
meminta flashcard
meminta penjelasan grammar
meminta update dashboard
meminta roleplay
meminta web search context
```

---

### 5.2 Knowledge Folder

Ini folder context session.

Isinya:

```txt
uploaded PDF
uploaded image
pasted text
chat instructions
web search material
AI-generated expansion
source metadata
```

Contoh:

```txt
Session: German Dativ Practice

Knowledge Folder:
- PDF dativ_page_1.pdf
- screenshot exercise_2.png
- user instruction: fokus dativ + artikel
- AI expansion: contoh tambahan dativ sehari-hari
```

---

### 5.3 Learning Material Layer

Ini hasil olahan AI dari knowledge folder.

Isinya:

```txt
vocabulary list
grammar patterns
chunks
example sentences
summary
practice candidates
review candidates
speaking prompts
reading prompts
```

---

### 5.4 Learning Progress Memory

Ini menyimpan perkembangan user.

Isinya:

```txt
item yang sudah dipelajari
item yang sering salah
grammar yang lemah
jumlah soal dikerjakan
accuracy
review due
mastered items
needs explanation
```

Dashboard mengambil data dari layer ini.

---

## 6. Context Processing Method

Ini bagian penting agar AI tidak “penuh context memory”.

### 6.1 Intake

Saat context masuk, AI membuat source inventory.

Contoh:

```txt
Source type: PDF
Language: German
Detected topic: Dativ
User goal: grammar understanding + vocabulary
Priority: der/die/das, dativ article, example sentences
```

---

### 6.2 Chunking

Dokumen dipotong menjadi chunk.

Tapi untuk app ini, chunking jangan hanya berdasarkan token.

Harus ada **pedagogical chunking**.

Artinya chunk dipotong berdasarkan unit belajar:

```txt
dialogue
grammar box
vocabulary box
exercise
paragraph
table
example sentence group
image region
```

Contoh:

```txt
Chunk 1: explanation about dativ
Chunk 2: table der/die/das → dem/der/dem
Chunk 3: exercise fill blank
Chunk 4: example dialogue
Chunk 5: vocabulary nouns
```

---

### 6.3 Metadata Tagging

Setiap chunk diberi tag.

```txt
topic
skill
language
source
page
difficulty
grammar_focus
vocabulary_focus
question_potential
```

Contoh:

```txt
chunk_id: c_12
source: dativ_pdf_page_3
topic: dativ articles
skill: grammar
language: German
contains: table + examples
difficulty: beginner/intermediate
```

---

### 6.4 Retrieval

Ketika user bertanya atau saat AI membuat latihan, AI tidak membaca semua dokumen.

AI mengambil chunk yang relevan.

Contoh query internal:

```txt
Find chunks related to:
- dativ article changes
- nouns from context
- example sentences
```

Lalu AI memakai chunk relevan untuk membuat materi.

---

### 6.5 Structured Extraction

AI mengekstrak materi ke bentuk belajar.

Output extraction:

```txt
Vocabulary
Grammar Patterns
Chunks
Example Sentences
Mini Explanation
Practice Candidates
Review Candidates
Weakness Tags
```

Contoh:

```txt
Vocabulary:
- der Tisch
- die Lampe
- das Kind

Grammar:
- der → dem in dativ
- die → der in dativ
- das → dem in dativ

Example:
Ich sitze an dem Tisch.
Ich helfe der Frau.
```

---

### 6.6 AI Expansion

AI boleh melengkapi materi dari luar context.

Tapi item harus diberi label:

```txt
From user context
AI-generated expansion
From web search
```

Contoh:

```txt
Original context:
Ich helfe der Frau.

AI expansion:
Ich helfe dem Kind.
Ich helfe dem Mann.
Ich helfe meiner Mutter.
```

Tujuannya bukan mengganti context user, tapi memperkaya latihan.

---

## 7. Dashboard Blueprint

### 7.1 Header Dashboard

Isi:

```txt
Session name
Language
Main focus
Context count
Review due
Weak areas
Start Review Test button
```

Contoh:

```txt
German Dativ Practice

Focus:
Dativ, der/die/das, vocabulary

Context:
3 files + 4 chat instructions

Due Review:
18 items

Weak Areas:
- der → dem
- die → der
- plural nouns
```

---

### 7.2 Context Map

Menampilkan apa yang dipahami AI dari materi.

```txt
Main topic:
Dativ in daily sentences

Subtopics:
- Dativ articles
- Dativ verbs
- Dativ prepositions
- Noun gender
- Example sentences
```

Tujuannya agar user tahu AI memahami konteksnya.

---

### 7.3 Extracted Vocabulary

Format:

```txt
Word
Article
Meaning
Example
Source
Status
Weakness score
```

Contoh:

```txt
der Tisch
Meaning: meja
Example: Ich sitze an dem Tisch.
Status: learning
Weakness: article change in dativ
```

---

### 7.4 Grammar Patterns

Format:

```txt
Pattern name
Rule summary
Examples
Practice available
Weakness rate
```

Contoh:

```txt
Pattern:
Dativ article transformation

Rule:
der → dem
die → der
das → dem
plural die → den + noun-n

Examples:
Ich helfe dem Mann.
Ich helfe der Frau.
```

---

### 7.5 Practice Widgets Area

Menampilkan widget yang tersedia dari materi session.

```txt
Flashcards
Fill the Blank
Der/Die/Das Picker
Dativ Article Transform
Sentence Builder
Translation
Error Correction
Mini Test
```

---

### 7.6 Review Queue

Berisi item yang harus diulang.

```txt
Due now
Weak
New
Mastered
Needs explanation
```

---

### 7.7 Weakness Diagnosis

Ini wajib.

Contoh:

```txt
You often confuse:
- der Tisch → dem Tisch
- die Frau → der Frau
- plural dativ ending -n

Recommended practice:
Dativ Article Drill, 15 questions
```

---

### 7.8 Progress Area

Tampilkan semua karena dashboard.

```txt
Vocabulary learned
Grammar patterns practiced
Review accuracy
Weak items
Completed tests
Speaking attempts
Writing attempts
Context coverage
Session streak
```

Prioritas visual:

```txt
1. Review due
2. Weak areas
3. Accuracy
4. Context coverage
5. Mastered items
```

---

## 8. Exercise Widget Library v1

AI memilih widget, bukan membuat UI bebas.

Berikut library awal 20 widget.

### 1. Flashcard

Untuk vocabulary dan chunk.

```txt
Front:
der Tisch

Back:
meja
Example:
Ich sitze an dem Tisch.
```

---

### 2. Multiple Choice

```txt
“der Tisch” artinya:
A. meja
B. kursi
C. pintu
D. buku
```

---

### 3. Fill the Blank

```txt
Ich helfe ___ Frau.
Answer: der
```

---

### 4. Der/Die/Das Picker

```txt
___ Tisch
A. der
B. die
C. das
```

---

### 5. Dativ Article Transform

```txt
Nominativ:
der Mann

Dativ:
___ Mann

Answer:
dem Mann
```

---

### 6. Plural Form Quiz

```txt
der Tisch → die ___
Answer: Tische
```

---

### 7. Sentence Builder

```txt
Susun:
helfe / ich / dem Mann

Answer:
Ich helfe dem Mann.
```

---

### 8. Translation Recall

```txt
Terjemahkan:
Saya membantu wanita itu.

Answer:
Ich helfe der Frau.
```

---

### 9. Reverse Translation

```txt
Terjemahkan:
Ich helfe dem Kind.

Answer:
Saya membantu anak itu.
```

---

### 10. Error Correction

```txt
Perbaiki:
Ich helfe die Frau.

Answer:
Ich helfe der Frau.
```

---

### 11. Grammar Rule Choice

```txt
Setelah “helfen”, case yang dipakai adalah:
A. Nominativ
B. Akkusativ
C. Dativ
```

---

### 12. Example Selection

```txt
Mana contoh yang benar?

A. Ich helfe den Frau.
B. Ich helfe der Frau.
C. Ich helfe die Frau.
```

---

### 13. Cloze Paragraph

```txt
Ich bin im Café. Ich sitze an ___ Tisch und trinke Kaffee.
Answer: dem
```

---

### 14. Matching Pair

```txt
der Mann → dem Mann
die Frau → der Frau
das Kind → dem Kind
```

---

### 15. Context Question

```txt
Berdasarkan teks, siapa yang sedang dibantu?
```

---

### 16. Mini Reading Test

User membaca teks pendek dari context, lalu menjawab 3–5 pertanyaan.

---

### 17. Writing Prompt

```txt
Buat 3 kalimat menggunakan:
dem Mann
der Frau
dem Kind
```

---

### 18. Speaking Prompt

```txt
Ucapkan dalam German:
Saya membantu anak itu.
```

---

### 19. Roleplay Prompt

```txt
Situation:
You are helping someone at the train station.

Goal:
Use at least 3 dativ sentences.
```

---

### 20. Mixed Review Test

Campuran otomatis dari widget yang dipilih user.

```txt
20 questions
15 minutes
focus: weak items
widgets: flashcard + fill blank + dativ transform + translation
```

---

## 9. Test Setup UX

Sebelum mulai review/test, user melihat setup.

```txt
Review Test Setup

Question types:
[x] Flashcard
[x] Multiple Choice
[x] Fill the Blank
[x] Der/Die/Das
[x] Dativ Transform
[x] Translation
[x] Error Correction
[ ] Speaking
[ ] Writing

Number of questions:
20

Timer:
15 minutes

Focus:
[x] Weak items
[ ] New items
[ ] All material
[ ] Grammar only
[ ] Vocabulary only
```

Tombol:

```txt
Start Review Test
```

---

## 10. Review and Repetition Method

Review memakai prinsip:

```txt
retrieval first
feedback second
explanation only when needed
spacing after attempt
```

---

### 10.1 Review Stages

Setiap item punya stage:

```txt
New
Learning
Review
Weak
Mastered
Needs Explanation
```

---

### 10.2 Scoring

Setiap jawaban diberi skor:

```txt
0 = salah total
1 = benar setelah hint
2 = benar tapi lambat
3 = benar lancar
4 = benar + bisa digunakan dalam kalimat/output
```

---

### 10.3 Interval Sederhana v1

Untuk MVP metode:

```txt
New item:
review lagi dalam sesi yang sama

Score 0:
ulang 5–10 menit lagi

Score 1:
ulang besok

Score 2:
ulang 2–3 hari

Score 3:
ulang 7 hari

Score 4:
ulang 14–30 hari
```

Kalau salah berulang:

```txt
masuk Weak Items
muncul lebih sering
explanation lebih tegas
diberi mini lesson
```

---

### 10.4 Review Form Escalation

Satu item tidak selalu direview dengan bentuk soal yang sama.

Contoh item:

```txt
der Tisch
```

Review bertahap:

```txt
Stage 1:
Multiple choice

Stage 2:
Flashcard recall

Stage 3:
Der/Die/Das picker

Stage 4:
Dativ transform: der Tisch → dem Tisch

Stage 5:
Fill blank: Ich sitze an ___ Tisch.

Stage 6:
User buat kalimat sendiri
```

Jadi user tidak cuma mengenali, tapi juga memakai.

---

## 11. Feedback Method

Feedback harus adaptif.

### Salah Pertama

```txt
Hampir benar. Jawaban yang tepat: der Tisch.
```

### Salah Kedua

```txt
Ingat: Tisch adalah maskulin, jadi artikelnya der.
```

### Salah Ketiga

```txt
Mini explanation:
Untuk noun maskulin dalam nominativ, artikel dasarnya adalah der.
Contoh:
der Tisch
der Mann
der Stuhl
```

### Salah Terus

AI membuat mini lesson:

```txt
Kamu sering salah artikel maskulin.
Mari latihan 10 soal khusus der nouns.
```

---

## 12. Weakness Diagnosis Method

AI membaca pola kesalahan, bukan hanya item salah.

Contoh user salah:

```txt
Ich helfe die Frau.
Ich antworte den Mutter.
Ich danke der Mann.
```

AI diagnosis:

```txt
Weakness:
Dativ article transformation

Specific issue:
User sering memakai akkusativ/nominativ setelah dativ verb.

Recommended:
Dativ Verb + Article Drill
```

Kategori weakness:

```txt
article gender
plural form
case transformation
word order
verb conjugation
preposition usage
vocabulary recall
translation accuracy
sentence production
speaking confidence
```

---

## 13. AI Sidepanel Behavior

AI sidepanel adalah agent pengelola session.

Fungsi wajib:

```txt
menambah context
membaca context folder
membuat latihan baru
membuat flashcard
menjelaskan grammar
menganalisis kelemahan
mengupdate dashboard
mencari context dari web
membuat review test
membuat speaking prompt
membuat contoh kalimat
```

Contoh command user:

```txt
Buatkan flashcard dari context terakhir.
```

AI:

```txt
Aku menemukan 12 vocabulary dan 4 grammar pattern. Aku tambahkan ke dashboard dan review queue.
```

Contoh lain:

```txt
Aku masih bingung dativ.
```

AI:

```txt
Dari hasil test kamu, kamu sering salah pada perubahan der → dem. Aku buatkan mini drill khusus 10 soal.
```

---

## 14. Brainstorming Behavior

Brainstorming jangan terlalu panjang.

AI cukup memastikan 4 hal:

```txt
1. Bahasa target
2. Fokus belajar
3. Context utama
4. Bentuk latihan yang diinginkan
```

Template brainstorming:

```txt
Aku bisa bantu ubah materi ini menjadi latihan.

Sebelum mulai, pilih fokus utama:
1. Grammar
2. Vocabulary
3. Reading
4. Speaking
5. Mixed review

Kamu juga bisa jawab bebas.
```

Kalau user tidak mau ribet:

```txt
Auto mode aja.
```

AI langsung menentukan fokus berdasarkan context.

---

## 15. Routine Method

App tetap punya rutinitas inti 3 blok.

### 15.1 Immersive Focus

Wajib.

Durasi:

```txt
30–90 menit
```

Isi:

```txt
context reading
grammar pattern
vocabulary extraction
contoh kalimat
latihan aktif
output ringan
```

Mode:

```txt
30 min Light Focus
60 min Normal Focus
90 min Deep Focus
```

---

### 15.2 Review

Wajib.

Durasi:

```txt
20–30 menit
```

Isi:

```txt
weak items
due items
recall
mixed widgets
test
feedback
```

---

### 15.3 Soft Listening

Tidak disediakan app sebagai core feature.

App hanya memberi reminder/saran:

```txt
Dengarkan podcast, film, musik, atau video German/English bebas.
Tidak perlu serius.
```

Soft listening adalah aktivitas luar app.

---

## 16. Content Source Rules

Setiap materi punya label sumber:

```txt
User context
AI-generated expansion
Web search
User-added manually
```

Ini penting supaya user tahu mana yang berasal dari materinya dan mana yang dikembangkan AI.

Contoh:

```txt
Ich helfe der Frau.
Source: User PDF

Ich helfe dem Kind.
Source: AI expansion
```

---

## 17. Rules Untuk AI Expansion

AI boleh menambahkan materi.

Tapi harus mengikuti aturan:

```txt
1. Tetap relevan dengan session
2. Tidak mengubah tujuan belajar user
3. Ditandai sebagai AI expansion
4. Tidak membuat kurikulum baru kecuali diminta
5. Memakai level yang sesuai kemampuan user
```

Kalau user belajar dativ, AI boleh menambah contoh dativ.

Tapi jangan tiba-tiba masuk:

```txt
Konjunktiv II tingkat advanced
```

kecuali user minta.

---

## 18. Session Lifecycle

### 18.1 Fresh Session

```txt
User buka chat
User kasih context/prompt
AI brainstorming
User klik end brainstorming
AI generate dashboard
```

---

### 18.2 Active Learning

```txt
User mulai focus block
User mengerjakan latihan
Jawaban dianalisis
Progress tersimpan
Weakness diperbarui
```

---

### 18.3 Review Cycle

```txt
User kembali ke session
Dashboard menampilkan due review
User mulai review test
Sistem update mastery
```

---

### 18.4 Context Expansion

```txt
User tambah PDF/image/text
AI extract tambahan
Dashboard update
Review queue bertambah
```

---

### 18.5 Session Maturity

Session makin lama makin kaya.

```txt
Context bertambah
Vocabulary bertambah
Grammar map bertambah
Weakness makin akurat
Review makin personal
```

---

## 19. Dashboard Evolution Rules

Dashboard berubah jika:

```txt
user upload context baru
AI extract materi baru
user selesai test
user sering salah
user menguasai item
user minta latihan baru
AI menambahkan expansion
```

Dashboard tidak berubah sembarangan. Semua perubahan harus punya trigger.

---

## 20. Minimum Viable Method

Untuk versi awal, jangan terlalu luas.

MVP method cukup:

```txt
1. Chat-first brainstorming
2. Context upload / prompt
3. Context extraction
4. Vocabulary + grammar extraction
5. Dashboard per session
6. Widget-based exercises
7. Review test per session
8. Weakness diagnosis
9. AI sidepanel
```

Belum perlu terlalu serius:

```txt
soft listening internal
advanced speaking scoring
full pronunciation analysis
global review
full curriculum
```

Karena konsep utama adalah:

```txt
bring context → AI create practice → review per session
```

---

## 21. Core Experience yang Harus Terasa “Wow”

Pengalaman wow nomor satu:

```txt
Upload PDF / image / text
↓
AI brainstorming
↓
Klik continue to exercise
↓
Langsung jadi dashboard belajar
↓
Ada vocabulary, grammar, flashcard, test, review, dan weakness map
```

Inilah momen produk yang harus dibuat paling mulus.

---

## 22. Contoh End-to-End Session

### User Membuka App

```txt
Aku mau belajar dari PDF ini, fokus ke dativ dan kosakata.
```

### AI Brainstorming

```txt
Oke. Aku akan fokus ke:
- grammar dativ
- artikel der/die/das dalam dativ
- vocabulary dari PDF
- contoh kalimat
- review test campuran

Apakah kamu mau lanjut brainstorming atau mulai exercise?
```

User klik:

```txt
End Brainstorm & Continue to Exercise
```

### AI Membuat Dashboard

```txt
Session:
German Dativ Practice

Extracted:
- 24 vocabulary
- 4 grammar patterns
- 18 example sentences
- 6 weak-point candidates
- 40 review items
```

### User Mulai Review

```txt
Question 1:
Ich helfe ___ Frau.

A. die
B. der
C. das
D. dem
```

User jawab salah.

AI feedback:

```txt
Jawaban benar: der.
Karena “helfen” memakai dativ, dan “die Frau” berubah menjadi “der Frau”.
```

Jika user salah lagi:

```txt
Kamu sering salah perubahan die → der dalam dativ. Aku tambahkan latihan khusus ke Weak Items.
```

Dashboard update:

```txt
Weak Area:
Dativ feminine article transformation
```

---

## 23. Blueprint Singkat Final

```txt
App Type:
AI Language Practice Workspace

Entry:
Chat-first

Core Input:
User context or AI-searched context

Main Method:
Context-to-Practice

Learning Focus:
Grammar + vocabulary + examples + review

Session Rule:
1 chat session = 1 isolated learning workspace

Memory:
Context memory + learning progress memory

Dashboard:
Interactive and evolving per session

AI Role:
Learning agent, not just tutor

Exercise System:
Predefined widgets filled by AI

Review:
Per session only

Routine:
Immersive Focus + Review + external Soft Listening

Wow Moment:
Upload context → dashboard + exercises + review generated
```

---

## 24. Product Identity Final

Nama metode:

# Context-to-Practice Method

Tagline:

> **Bring any context. Turn it into practice. Review until you can use it.**

Versi Indonesia:

> **Bawa materi apa pun. Ubah jadi latihan. Review sampai bisa dipakai.**

Versi produk:

> **Your personal AI language practice workspace.**

---

## 25. Next Blueprint Candidates

Setelah Method Blueprint v1, dokumen lanjutan yang paling masuk akal:

```txt
1. UX Flow Blueprint
2. Dashboard Layout Blueprint
3. Exercise Widget Specification
4. AI Agent Behavior Blueprint
5. Session Memory Blueprint
6. Review Algorithm Blueprint
7. Prompt Architecture Blueprint
```

