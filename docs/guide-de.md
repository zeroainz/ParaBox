# ParaBox · Konstruktion, Druck und Montage

Öffne die Website oder starte `index.html` offline im Browser. Die Sprache wählst du oben im Fenster. Der Browser merkt sie sich, wenn lokaler Speicher verfügbar ist. Speichere deine Maße vor dem Schließen als JSON.

**Zurücksetzen** öffnet den Koffer mit **200 × 150 mm** Innenfläche. Das Unterteil ist innen **60 mm** tief, der Deckel **20 mm**. Zusammen ergeben sich **80 mm** Innenhöhe. Die 22 Teile umfassen zwei Verschlüsse, einen Frontgriff, acht Bolzen und acht Federstecker. Die beiden Scharniere sind in die Schalen integriert. **Original ohne Zubehör** lädt die frühere Ausführung mit 120 × 70 mm.

Zu der durch Halterungen und Griffarme vorgegebenen Länge kommen in der Grundeinstellung **18 mm** für die Finger hinzu. Bei 0° ist die Grifföffnung **85 mm** breit. In der Mitte beträgt der Abstand von der Kofferwand bis zur Innenkante des Griffs **57,8 mm**.

![Innenmaße der Startkonfiguration in Millimetern](ParaBox-200x150.svg)

Mit ausgeklapptem Frontgriff bei 0° beträgt das Gesamtmaß 208,52 × 235,46 × 84,8 mm. Die Teile werden einzeln gedruckt.

## Maße und Dichtung

- Die Länge verläuft entlang der Verschlüsse, die Breite von den Verschlüssen zu den Scharnieren. Beide Höhen reichen von der jeweiligen Innenfläche bis zur Trennfuge. Beachte die Eckradien und die Fase am Boden.
- Die eingegebenen Außenmaße enthalten Verschlüsse und Scharniere. Das **Gesamtmaß** berücksichtigt zusätzlich den Griff im gewählten Winkel sowie die erzeugten Bolzen und Sicherungen. Zugekaufte Beschläge separat berücksichtigen.
- Die Anzahl der Verschlüsse und Scharniere ist getrennt einstellbar. Halter, Schrägen und Sicherungen benötigen Platz. Bei ungültigen Maßen bleibt das letzte gültige Modell sichtbar. Korrigiere die Eingabe, um wieder exportieren zu können.
- Die umlaufende Dichtung hat einen Querschnitt von 1,8 × 1,4 mm. Die Deckellippe drückt die freie Dichtung rechnerisch um 0,3 mm zusammen. Verwende flexibles Material und prüfe die Dichtheit.

## Ansicht bedienen

Mit gedrückter linker Maustaste drehen, mit der rechten verschieben und mit dem Mausrad zoomen. Ein Druck auf das Rad hat keine Funktion. Doppelklick oder „Alles einpassen“ zentriert das Modell. Auf dem Touchscreen mit einem Finger drehen, mit zwei Fingern verschieben oder zoomen. Die farbigen Schaltflächen blenden Gruppen ein und aus. Umschalt + Klick isoliert eine Gruppe. Beim Ausblenden der letzten Gruppe erscheinen wieder alle.

## Klappgriff

**Vorne.** Die Verschlüsse rücken zu den Ecken. Die Halter werden mit dem Unterteil gedruckt. Setze die Arme außen auf die Halter. Die Bolzenköpfe zeigen nach außen, die Sicherungen sitzen innen. Zum Öffnen den Griff auf 0° stellen. Positive Winkel senken ihn. Prüfe vor dem Abstellen, ob er unten übersteht.

**Rechts oder links.** Gleiche Montage, die Halter sitzen zwischen den Rippen. Positive Winkel heben den Griff zum Deckel.

**Auf dem Deckel.** Der Bügel dreht sich um zwei seitliche Schrauben. Verwende für Kunststoff geeignete Schrauben und Unterlegscheiben. Die Sacklöcher sind 5,25 mm tief. Stimme die Schraubenlänge auf Arm und Scheibe ab. Die Schrauben dürfen weder am Lochgrund anstehen noch das Gelenk klemmen. Deckel und Verschlüsse tragen die Last.

Unter **Halter, Bohrungen und Querschnitt** steht 0 für automatischen Achsabstand oder automatische Achshöhe. Arm, Griffsteg, Dicke, Seitenspiel und Bohrungen sind einstellbar. Die tatsächliche Grifföffnung kann für die Montage größer ausfallen. Beim Deckelgriff bestimmt die Kofferbreite den Abstand der Arme.

## Bolzen und Stückzahlen

**Druckbare Bolzen erzeugen** erstellt Durchgangsbohrungen mit Ø3,4 mm und 45°-Dach. Am Deckel ist das Dach wegen der Drucklage umgekehrt. Bei deaktivierter Option bleiben die ursprünglichen Schraubenlöcher erhalten. Die Verschlussbohrung hat Ø3,2 mm. Das voreingestellte Spiel beträgt 0,25 mm im Durchmesser.

| Bolzen | Stück | Schaft Ø | Gesamtlänge |
| --- | ---: | ---: | ---: |
| Scharnier | 2 | 3,15 mm | 35,32 mm |
| Verschluss | 4 | 2,95 mm | 35,32 mm |
| Griff | 2 | 3,15 mm | 21,72 mm |

Der Standardkopf misst Ø5,4 × 2 mm. Das abgeflachte Ende hat eine Querbohrung mit Ø1 mm. Kopf, Axialspiel und Bohrung lassen sich anpassen. Bei dickeren Griffbolzen wächst der Kopf bei Bedarf mit.

## Drucklage

1. Unterteil auf den Boden stellen, Deckel mit der Außenseite nach unten drucken und die flexible Dichtung flach auslegen.
2. Verschlüsse seitlich mit senkrechter Bohrung drucken. Den Griff auf die breite Fläche legen. Griff und Halter haben 45°-Schrägen.
3. Bolzen auf den Kopf stellen. Bei Bedarf einen Brim verwenden. Gerade an der Querbohrung können sich Schichten trennen.
4. Einen Federstecker flach ohne Stützen aus zähem Material wie PETG testen. Der gerade Schenkel misst 0,50 × 0,60 mm. Drei Schichten zu je 0,20 mm einschließlich der ersten sind ein Ausgangspunkt. Im Slicer die durchgehende Bahn prüfen. Die erste Schicht nicht zu stark quetschen.

**Druck** zeigt alle Exemplare in STL-Drucklage. Rot markiert Überhänge über 45°. Prüfe Brücken, Kühlung, Haftung und Bettgröße im Slicer.

## Zusammenbau und Sicherung

1. Teste einen Bolzen und einen Stecker auf Passung und sicheren Sitz.
2. Richte die Scharniere aus. Schiebe die Bolzen möglichst von außen zur Mitte ein. Prüfe bei mehreren Haltern, ob der Einschubweg frei ist.
3. Setze die geschlossene Bohrung jedes Verschlusses auf den oberen Bolzen. Die Lasche greift nach unten am zweiten Bolzen ein. Montiere den Griff und lege die Dichtung gleichmäßig ein.
4. Aktiviere unter **Bolzen und Sicherungen** die Option **Federstecker drucken**. **Verbindung im Detail** zeigt ein Paar. Ein einzelner Stecker lässt sich als STL laden. Zwei Scharniere und zwei Verschlüsse brauchen sechs gleiche Stecker. Ein Griff am Unterteil benötigt zwei weitere.
5. Führe den geraden Schenkel durch die Bohrung. Die Feder liegt auf der Seite des freien Bolzenendes. Drücke, bis der Zahn hinter der gegenüberliegenden Fläche einrastet. Ziehe leicht zur Kontrolle. Zum Entfernen die Feder etwas spreizen und an der Öse ziehen.
6. Richte die Scharnierösen der Stecker nach unten zum Boden. Am Verschluss zeigt die obere Öse nach oben und die untere nach unten. Öffne langsam und prüfe, ob sich die Stecker mitdrehen und den Deckel berühren.

Bei zu engem Sitz die Bohrung säubern und das Spiel leicht erhöhen. Bei lockerem Sitz den Zahn prüfen. Federbreite, Rastvorsprung und Ösenhöhe sind einstellbar. Alternativ einen Metallsplint oder bei Ø1 mm Loch einen Draht von 0,6–0,8 mm einsetzen und umbiegen. Enden von beweglichen Teilen fernhalten. Für höhere Lasten Metallteile verwenden und die gesamte Baugruppe prüfen. Tragfähigkeit und Dichtheit sind nicht zertifiziert.

## Export und erneutes Öffnen

**Exportieren → STL → Alle Teile** erstellt ein ZIP mit einer Datei je Form. `_x8` bedeutet acht Exemplare. `assembly.txt` enthält die Montagehinweise, `settings.json` die Einstellungen. Einzelteile sind separat exportierbar. STEP enthält getrennte Volumenkörper in geschlossener Stellung mit gewähltem Griffwinkel, ohne Konstruktionshistorie. Die Sichtbarkeit beeinflusst den Export nicht. **Speichern** und **Laden** verwenden JSON, auch die älteren Versionen 1 und 2.

## Quellcode und Urheber

Bearbeite `src/` und die Anleitungen in `docs/`. Führe `node src/test.cjs` und `node src/build.cjs` aus. Veröffentliche die neue `index.html` über GitHub Pages im Stammverzeichnis des Zweigs main.

ParaBox basiert auf [Rugged Box (Parametric) von Whity](https://www.printables.com/model/258431-rugged-box-parametric) und der Vorarbeit von Yanev. Nenne die Urheber und Änderungen. Gib abgeleitete Modelle unter derselben nicht kommerziellen [Lizenz CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) weiter.
