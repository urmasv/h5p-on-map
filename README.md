# H5P.OnMap — Map Exercises (Harjutused kaardil)

[English](#english) · [Eesti](#eesti)

---

## English

**Map Exercises** is an H5P content type for exercises on a picture, diagram or map.

Examples: [H5P content type: ‘Map Exercises’ (Harjutused kaardil)](https://urmasvessin.ee/testid/h5p/h5p-sisutuup-map-exercises-harjutused-kaardil/)

### Exercise types

The content type lets you create four different types of exercises on a picture, diagram or map:

- find the requested polygons, lines and points on the picture by clicking on them (sub-type ‘FindOnMap’);
- draw polygons, lines and points on the picture; their match with the correct answer is checked (‘DrawOnMap’);
- drag and place answers (text or image) in the correct places on the picture, or connect them with the correct places on the picture (‘PlaceOnMap’);
- write the correct answers directly on the picture (‘WriteOnMap’).

These exercise types can be converted into one another without problems, and back again later – nothing is lost.

### Features

- For objects (polygons, lines, points), the border colour, fill colour and opacity can be changed.
- The object’s name can be shown or hidden. The ‘name’ can be a text or an image, placed at the centre of the object or next to it (in 8 compass directions). Text/images can be shown in a text box or directly on the picture (with a halo background). LaTeX works (rendered in the learner’s view).
- Objects can be hidden – they remain in the teacher’s view, but they are not included in the exercise or shown to the learner.
- Several separate objects can be merged into one object when needed (Saaremaa and Hiiumaa are ‘Estonia’ too); the learner gets extra points for finding several separate parts.
- If there are many objects, they do not have to be entered into the task description/instructions by hand: you can specify that all active objects are added to the task description/instructions automatically.
- The coordinates of the objects’ (vertex) points are percentages of the picture’s width and height. The application at [urmasvessin.ee/svg](http://urmasvessin.ee/svg) converts the polygons, lines and points in an SVG file into a form suitable for this H5P content type – from there it is copy-paste.
- If desired, additional, wrong answer options or images can be added.
- Polygons and lines are scored by how well the learner’s drawing overlaps the given drawing (‘overlap’). For points, an answer placed inside the point’s radius (the ‘punch’) gets the maximum score, and the ‘overlap’ percentage decreases with distance from it.
- There are two ways to check answers and try again – all answers at once or one answer at a time. Penalty points can be set.
- To make answering easier, a full-screen view can be chosen or a scroll bar can be added to the picture area.
- In Moodle, the teacher sees the learner’s results for every object of every task.

### Platforms

The content type works in Moodle, WordPress and Lumi (LumiDesktop). In Moodle it works with the Moodle H5P activity (also in Moodle 5.3) and with the mod_hvp plugin.

### Installation

1. Download the ready-to-install `.h5p` file from [Releases](https://github.com/urmasv/h5p-on-map/releases).
2. Upload it as H5P content, or install the libraries through your platform’s H5P library management (in Moodle: *Site administration → H5P → Manage H5P content types*).

### Libraries

The content type consists of six libraries, each in its own repository:

| Library | Repository | Version | Purpose |
|---|---|---|---|
| H5P.OnMap | this repository | 1.1.22 | Main content type ‘Map Exercises’. Combines the four sub-types; the exercise type can be set for the whole content or for each task separately. |
| H5P.FindOnMap | [h5p-find-on-map](https://github.com/urmasv/h5p-find-on-map) | 1.6.61 | Find polygons, lines and points by clicking on them. |
| H5P.DrawOnMap | [h5p-draw-on-map](https://github.com/urmasv/h5p-draw-on-map) | 1.6.61 | Draw polygons, lines and points; scored by overlap with the correct answer. |
| H5P.PlaceOnMap | [h5p-place-on-map](https://github.com/urmasv/h5p-place-on-map) | 1.0.65 | Drag answers (text or image) to the correct places, or connect them with the correct places. |
| H5P.WriteOnMap | [h5p-write-on-map](https://github.com/urmasv/h5p-write-on-map) | 1.0.6 | Write the answers directly on the picture. |
| H5PEditor.MapAnnotation | [h5p-editor-map-annotation](https://github.com/urmasv/h5p-editor-map-annotation) | 1.8.32 | Editor widget for drawing and editing the objects (polygons, lines, points) on the picture. |

The four sub-types can also be used as separate content types.

**Dependency from the official H5P repositories:** [H5P.MathDisplay 1.0](https://github.com/h5p/h5p-math-display) (Joubel, MIT) renders LaTeX. It is included in the ready-to-install `.h5p` file.

This repository contains H5P.OnMap 1.1.22. Dependencies: [H5P.PlaceOnMap 1.0](https://github.com/urmasv/h5p-place-on-map), [H5P.WriteOnMap 1.0](https://github.com/urmasv/h5p-write-on-map), [H5P.DrawOnMap 1.6](https://github.com/urmasv/h5p-draw-on-map), [H5P.FindOnMap 1.6](https://github.com/urmasv/h5p-find-on-map), [H5PEditor.MapAnnotation 1.8](https://github.com/urmasv/h5p-editor-map-annotation).

### Languages

The base language is English. Estonian translations are in each library’s `language/et.json` file.

### License

[MIT](LICENSE.md) © Urmas Vessin

---

## Eesti

**Harjutused kaardil** (Map Exercises) on H5P sisutüüp harjutuste tegemiseks pildi, skeemi või kaardiga.

Näidised: [H5P sisutüüp: ‘Map Exercises’ (Harjutused kaardil)](https://urmasvessin.ee/testid/h5p/h5p-sisutuup-map-exercises-harjutused-kaardil/)

### Harjutuste tüübid

Sisutüüp lubab pildi, skeemi või kaardiga teha nelja erinevat tüüpi harjutusi:

- leida pildilt üles nõutud polügoone, jooni ja punkte neil klikkides (alam-sisutüüp ‘FindOnMap / Leia kaardilt’);
- joonistada pildile polügoone, jooni ja punkte, mille kokkulangevust õige vastusega kontrollitakse (‘DrawOnMap / Joonista kaardile’);
- lohistada-paigutada pildile vastuseid (tekst või pilt) õigetesse kohtadesse või neid õigete kohtadega pildil ühendades (‘PlaceOnMap / Paiguta kaardile’);
- kirjutada õigeid vastuseid otse pildile (‘WriteOnMap / Kirjuta kaardile’).

Neid harjutuste tüüpe saab probleemideta ühte teiseks muuta, või ka hiljem tagasi, midagi kaduma ei lähe.

### Võimalused

- Objektide (polügoonid, jooned, punktid) puhul saab muuta servajoone ja tausta värvi ning läbipaistvust.
- Objekti nimetust saab kuvada või mitte, selleks ‘nimetuseks’ võib olla tekst või ka pilt, mida saab paigutada objekti tsentrisse või viimasest kõrvale (8 ilmakaare suunas). Võimalik on teksti/pildi kuvamine tekstikastis või otse pildil (taustaks halo). LaTeX toimib (renderdatakse vastaja vaates).
- Objekte saab peita – nad on õpetaja vaates alles, kuid neid ei kaasata ülesandesse ega kuvata vastajale.
- Mitut lahus asuvat objekti saab vajadusel liita üheks objektiks (ka Saaremaa ja Hiiumaa on ‘Eesti’); mitme lahus asuva osa leidmisel vastaja poolt saab vastaja lisapunkte.
- Kui objekte on palju, siis ei pea neid käsitsi ülesande kirjeldusse/juhendisse märkima, vaid saab määrata, et kõik aktiivsed objektid lisatakse automaatselt ülesande kirjeldusse/juhendisse.
- Objektide (käänu)punktide koordinaadid pildil on protsentides pildi laiusest ja kõrgusest. Aadressil [urmasvessin.ee/svg](http://urmasvessin.ee/svg) olev rakendus konverdib svg-failis olevad polügoonid, jooned ja punktid siinsesse H5P sisutüüpi sobivale kujule – edasi toimib ‘copy-paste’.
- Soovi korral saab lisada ka täiendavaid, valesid, vastusevariante või pilte.
- Hinnatakse polügoonide ja joonte puhul vastaja joonise kattumist etteantud joonisega (‘kattuvus’); punktide puhul on punkti raadiusse (punsooni) sisse paigutatud vastus maksimaalse tulemusega ning sellest eemaldudes ‘kattuvuse’ protsent langeb.
- Vastuste kontrollimiseks ja uuesti proovimiseks on kaks võimalust – kõik vastused korraga või vastused ükshaaval. Trahvipunktide määramine on võimalik.
- Vastamise hõlbustamiseks on võimalik valida täisekraanivaade või lisada pildialale kerimisriba.
- Moodle’is kuvatakse õpetajale vastaja tulemused kõikide ülesannete kõikide objektide täpsusega.

### Platvormid

Sisutüüp toimib Moodle’is, WordPressis ja Lumis (LumiDesktop). Moodle’is toimib see Moodle’i H5P-tegevuses (ka Moodle 5.3-s) ja mod_hvp lisamooduliga.

### Paigaldamine

1. Laadi paigaldusvalmis `.h5p`-fail alla lehelt [Releases](https://github.com/urmasv/h5p-on-map/releases).
2. Laadi see üles H5P-sisuna või paigalda teegid oma platvormi H5P-teekide halduse kaudu (Moodle’is ingliskeelse liidese menüüs *Site administration → H5P → Manage H5P content types*).

### Teegid

Sisutüüp koosneb kuuest teegist, igaüks oma hoidlas:

| Teek | Hoidla | Versioon | Otstarve |
|---|---|---|---|
| H5P.OnMap | see hoidla | 1.1.22 | Põhisisutüüp ‘Harjutused kaardil’. Ühendab neli alam-sisutüüpi; harjutuse tüübi saab määrata kogu sisule või igale ülesandele eraldi. |
| H5P.FindOnMap | [h5p-find-on-map](https://github.com/urmasv/h5p-find-on-map) | 1.6.61 | Polügoonide, joonte ja punktide leidmine neil klikkides. |
| H5P.DrawOnMap | [h5p-draw-on-map](https://github.com/urmasv/h5p-draw-on-map) | 1.6.61 | Polügoonide, joonte ja punktide joonistamine; hinnatakse kattuvust õige vastusega. |
| H5P.PlaceOnMap | [h5p-place-on-map](https://github.com/urmasv/h5p-place-on-map) | 1.0.65 | Vastuste (tekst või pilt) lohistamine õigetesse kohtadesse või ühendamine õigete kohtadega. |
| H5P.WriteOnMap | [h5p-write-on-map](https://github.com/urmasv/h5p-write-on-map) | 1.0.6 | Vastuste kirjutamine otse pildile. |
| H5PEditor.MapAnnotation | [h5p-editor-map-annotation](https://github.com/urmasv/h5p-editor-map-annotation) | 1.8.32 | Redaktori vidin objektide (polügoonid, jooned, punktid) joonistamiseks ja muutmiseks pildil. |

Nelja alam-sisutüüpi saab kasutada ka eraldi sisutüüpidena.

**Sõltuvus H5P ametlikest hoidlatest:** [H5P.MathDisplay 1.0](https://github.com/h5p/h5p-math-display) (Joubel, MIT) renderdab LaTeXi. See on paigaldusvalmis `.h5p`-failis kaasas.

See hoidla sisaldab teeki H5P.OnMap 1.1.22. Sõltuvused: [H5P.PlaceOnMap 1.0](https://github.com/urmasv/h5p-place-on-map), [H5P.WriteOnMap 1.0](https://github.com/urmasv/h5p-write-on-map), [H5P.DrawOnMap 1.6](https://github.com/urmasv/h5p-draw-on-map), [H5P.FindOnMap 1.6](https://github.com/urmasv/h5p-find-on-map), [H5PEditor.MapAnnotation 1.8](https://github.com/urmasv/h5p-editor-map-annotation).

### Keeled

Baaskeel on inglise keel. Eestikeelsed tõlked on iga teegi failis `language/et.json`.

### Litsents

[MIT](LICENSE.md) © Urmas Vessin
