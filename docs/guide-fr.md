# ParaBox · Conception, impression et montage

Ouvrez le site ou lancez `index.html` hors ligne. Choisissez la langue en haut de la fenêtre. Le navigateur la mémorise si le stockage local est disponible. Enregistrez vos réglages en JSON avant de fermer l’onglet.

**Réinitialiser** rétablit une mallette de **200 × 150 mm** à l’intérieur. La profondeur du fond est de **60 mm** et celle du couvercle de **20 mm**, soit **80 mm** de hauteur intérieure une fois la mallette fermée. Les 22 pièces comprennent deux loquets, une poignée avant, huit axes et huit goupilles bêta. Les deux charnières sont intégrées aux coques. **Modèle d’origine sans accessoires** rappelle la version de 120 × 70 mm.

Le réglage du dégagement des doigts ajoute **18 mm** à la longueur déterminée par les supports et les bras. Avec la poignée initiale déployée à 0°, l’ouverture mesure **85 mm** de large. Au centre, la distance entre la paroi et le bord intérieur de la poignée est de **57,8 mm**.

![Cotes intérieures du modèle par défaut en millimètres](ParaBox-200x150.svg)

Avec la poignée avant déployée à 0°, l’encombrement total est de 208,52 × 235,46 × 84,8 mm. Les pièces s’impriment séparément.

## Cotes et joint

- La longueur suit le côté des loquets. La largeur va des loquets aux charnières. Chaque hauteur se mesure entre la face intérieure plane et le plan de fermeture. Prévoyez les arrondis des angles et le chanfrein du fond.
- Les cotes extérieures saisies comprennent les loquets et les charnières. L’**encombrement** tient également compte de la poignée à l’angle choisi, des axes et des goupilles générés. Ajoutez séparément la visserie achetée.
- Réglez indépendamment le nombre de loquets et de charnières. Les supports, les rampes et les goupilles limitent la place disponible. En cas d’erreur, le dernier modèle valide reste visible. Corrigez la cote pour réactiver l’export.
- Le joint continu de section 1,8 × 1,4 mm suit le périmètre. La lèvre du couvercle comprime théoriquement le joint de 0,3 mm. Choisissez un matériau souple et vérifiez l’étanchéité.

## Manipuler la vue

Maintenez le bouton gauche pour tourner, le droit pour déplacer. Tournez la molette pour zoomer. Le clic central est désactivé. Double-cliquez ou utilisez le cadrage pour recentrer. Sur écran tactile, tournez avec un doigt et déplacez ou zoomez avec deux doigts. Les boutons colorés affichent ou masquent les groupes. Maj + clic isole un groupe. Masquer le dernier réaffiche l’ensemble.

## Poignée rabattable

**À l’avant.** Les loquets se rapprochent des angles. Les supports sont imprimés avec le fond. Montez les bras à l’extérieur des supports, têtes d’axe vers l’extérieur et goupilles à l’intérieur. Placez la poignée à 0° pour ouvrir les loquets. Un angle positif l’abaisse. Vérifiez qu’elle ne dépasse pas sous le fond avant de poser la mallette.

**À gauche ou à droite.** Le montage est identique entre les nervures. Un angle positif relève la poignée vers le couvercle.

**Sur le couvercle.** L’arceau pivote sur deux vis latérales. Utilisez des vis adaptées au plastique et des rondelles. Les avant-trous borgnes ont une profondeur de 5,25 mm. Tenez compte du bras et de la rondelle pour choisir la longueur. Évitez de toucher le fond du trou ou de bloquer la rotation. Le couvercle et les loquets portent la charge.

Dans **Supports, perçages et section**, la valeur 0 active le calcul automatique de l’entraxe ou de la hauteur de l’axe. Réglez les bras, la prise, l’épaisseur, le jeu latéral et les diamètres. L’ouverture réelle peut augmenter pour dégager les supports. Sur le couvercle, l’écartement des bras dépend de la largeur de la mallette.

## Axes et quantités

**Générer les axes à imprimer** crée des trous traversants de Ø3,4 mm avec une voûte à 45°, inversée sur le couvercle selon son orientation d’impression. Désactivez cette option pour conserver les perçages de vis d’origine. Le passage du loquet mesure Ø3,2 mm. Le jeu initial est de 0,25 mm sur le diamètre.

| Axe | Nombre | Ø tige | Longueur totale |
| --- | ---: | ---: | ---: |
| Charnière | 2 | 3,15 mm | 35,32 mm |
| Loquet | 4 | 2,95 mm | 35,32 mm |
| Poignée | 2 | 3,15 mm | 21,72 mm |

La tête standard mesure Ø5,4 × 2 mm. L’extrémité aplatie présente un trou transversal de Ø1 mm. La tête, le jeu axial et le diamètre du trou sont réglables. La tête de l’axe de poignée peut grandir avec la tige.

## Orientation d’impression

1. Posez le fond à l’endroit, le couvercle face extérieure contre le plateau et le joint souple à plat.
2. Imprimez les loquets sur le côté, perçage vertical, et la poignée sur sa face large. Les supports et la poignée présentent des pentes à 45°.
3. Dressez les axes sur leur tête. Ajoutez une bordure si nécessaire. Les couches risquent de se séparer près du trou transversal.
4. Imprimez une goupille d’essai à plat sans supports, en PETG par exemple. La branche droite mesure 0,50 × 0,60 mm. Essayez trois couches de 0,20 mm, première couche comprise. Vérifiez la continuité du tracé dans le trancheur. Évitez de trop écraser la première couche.

La vue **Impression** montre tous les exemplaires dans leur orientation STL. Le rouge signale les surplombs au-delà de 45°. Vérifiez les ponts, le refroidissement, l’adhérence et la taille du plateau dans le trancheur.

## Assemblage et blocage

1. Testez un axe et une goupille. Vérifiez le coulissement et l’enclenchement avant de lancer la série.
2. Alignez les charnières. Insérez les axes depuis les extrémités vers le centre si possible. Vérifiez que les supports voisins laissent passer chaque axe.
3. Engagez le trou fermé du loquet sur l’axe supérieur. La languette pointe vers le bas et accroche l’axe inférieur. Montez la poignée et placez le joint uniformément.
4. Dans **Axes et goupilles**, activez **Imprimer les goupilles bêta**. **Détail du montage** isole une paire. Vous pouvez télécharger une seule goupille en STL. Les deux charnières et les deux loquets utilisent six goupilles identiques. La poignée fixée au fond en ajoute deux.
5. Glissez la branche droite dans le trou, ressort du côté de l’extrémité libre. Appuyez jusqu’à ce que le cran dépasse la face opposée. Tirez légèrement pour vérifier. Pour retirer la goupille, écartez un peu le ressort et tirez la boucle.
6. Orientez les boucles des charnières vers le fond. Sur chaque loquet, orientez la boucle supérieure vers le haut et l’autre vers le bas. Ouvrez lentement et vérifiez que les axes ne font pas tourner les goupilles contre le couvercle.

Si le montage force, dégagez le trou et augmentez légèrement le jeu. Si la goupille glisse, vérifiez le cran. Sa saillie, la largeur du ressort et la hauteur de la boucle sont réglables. Vous pouvez aussi utiliser une goupille métallique ou un fil de 0,6 à 0,8 mm replié après insertion dans le trou de 1 mm. Écartez les extrémités des pièces mobiles. Pour les charges lourdes, préférez des fixations métalliques et testez l’ensemble. La charge admissible et l’étanchéité ne sont pas certifiées.

## Exporter et reprendre un projet

**Exporter → STL → Toutes les pièces** crée un ZIP avec un fichier par forme. Le suffixe `_x8` indique huit exemplaires. Consultez `assembly.txt` et conservez `settings.json`. L’export individuel est possible. Le STEP contient les solides séparés en position fermée, à l’angle de poignée choisi, sans historique de conception. Masquer une pièce ne modifie pas l’export. **Enregistrer** et **Charger** utilisent le JSON, y compris les anciennes versions 1 et 2.

## Sources et attribution

Modifiez `src/` et les guides dans `docs/`. Lancez `node src/test.cjs` puis `node src/build.cjs`. Publiez le nouvel `index.html` avec GitHub Pages depuis la racine de la branche main.

ParaBox adapte [Rugged Box (Parametric) de Whity](https://www.printables.com/model/258431-rugged-box-parametric), issu du travail de Yanev. Citez les auteurs, indiquez les modifications et partagez les modèles dérivés sous la même [licence non commerciale CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
