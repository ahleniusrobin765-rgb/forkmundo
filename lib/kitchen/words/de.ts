import type { WordList } from "../words";

/** What people call things in German, in Austria and Switzerland too. How a row is read: see ../words.ts. */
export const list: WordList = {
  rows: `
chicken        | Hähnchen, Hühnchen, Huhn, Poulet, Hendl, Brathähnchen, Brathuhn, Suppenhuhn, Hühnerbrust, Hühnerbrüste, Hähnchen*, Hühnchen*, Hühner*, Poulet*, Geflügelfleisch
mince          | Hackfleisch, Hack, Gehacktes, Faschiertes, gemischtes Hack, Rinderhack, Rinderhackfleisch, Schweinehack, Mett, Tatar, Hähnchenhackfleisch, Hühnerhackfleisch, *hackfleisch, *hack, *gehacktes, *faschiertes
beef           | Rindfleisch, Rind, Steak, Rindersteak, Rinderfilet, Rumpsteak, Hüftsteak, Roastbeef, Rinderbraten, Rinderbrust, Rinderroulade, Rouladen, Gulasch, Gulaschfleisch, Suppenfleisch, Tafelspitz, Entrecote, Kalb, Kalbfleisch, Kalbsschnitzel, Rinder*, Rinds*, Kalbs*
pork           | Schweinefleisch, Schwein, Schnitzel, Schweineschnitzel, Kotelett, Schweinekotelett, Schweinefilet, Schweinebraten, Schweinebauch, Schweinelende, Schweinenacken, Nackensteak, Kassler, Kasseler, Spareribs, Rippchen, Schweine*, Schweins*
bacon          | Speck, Bacon, Frühstücksspeck, Speckwürfel, Bauchspeck, Pancetta, *speck
sausage        | Würstchen, Würstel, Bratwurst, Bratwürste, Bratwürstchen, Wiener, Wiener Würstchen, Frankfurter, Nürnberger, Bockwurst, Bockwürste, Cabanossi, Chorizo, Merguez, Weißwurst, Weißwürste, Rostbratwurst, Hähnchenwürstchen, Hähnchenbratwurst, Geflügelwürstchen, Knackwurst, Krakauer, *würstchen, *bratwurst
lamb           | Lammfleisch, Lamm, Lammkotelett, Lammkeule, Lammlachs, Lammlachse, Lammfilet, Hammel, Lamm*
fish           | Fisch, Weißfisch, Fischfilet, Kabeljau, Seelachs, Seelachsfilet, Dorsch, Zander, Rotbarsch, Rotbarschfilet, Scholle, Seehecht, Schellfisch, Dorade, Wolfsbarsch, Pangasius, Tilapia, Heilbutt, Seezunge, Seeteufel, Karpfen, *fischfilet
salmon         | Lachs, Lachsfilet, Lachsfilets, Lachssteak, Wildlachs, *lachsfilet
prawns         | Garnele, Shrimps, Shrimp, Scampi, Krabben, Gambas, Crevetten, Riesengarnele, *garnelen
tofu           | Räuchertofu, Seidentofu, Naturtofu, *tofu
eggs           | Ei, Eier, Hühnerei, Hühnereier, Bioei, Bioeier, Freilandeier, Eiweiß, Eigelb, *eier
milk           | Milch, Vollmilch, Frischmilch, H Milch, fettarme Milch, Magermilch, Heumilch, Landmilch, Kuhmilch, *milch
cream          | Sahne, Schlagsahne, süße Sahne, Kochsahne, Rahm, Schlagrahm, Obers, Schlagobers, Kaffeesahne, *sahne
yoghurt        | Joghurt, Jogurt, Naturjoghurt, griechischer Joghurt, Skyr, Kefir, *joghurt, *jogurt
sourcream      | saure Sahne, saurer Sahne, Sauerrahm, Schmand, Crème fraîche, Creme fraiche, Creme fresh, Rahm sauer
cheese         | Käse, Reibekäse, geriebener Käse, Streukäse, Edamer, Gouda, Bergkäse, Butterkäse, Emmentaler, Emmental, Gruyère, Gruyere, Greyerzer, Appenzeller, Raclettekäse, Scheibenkäse, Schnittkäse, Mozzarella, Manchego, Tilsiter, Maasdamer, Leerdammer, Camembert, Brie, Burrata, Scheibletten, *käse
parmesan       | Parmesankäse, Grana Padano, Pecorino, Parmigiano, Hartkäse
feta           | Fetakäse, Schafskäse, Schafkäse, Hirtenkäse, Salakis, Salzlakenkäse
onion          | Zwiebel, rote Zwiebel, weiße Zwiebel, Gemüsezwiebel, Schalotte, Metzgerzwiebel, *zwiebeln
garlic         | Knoblauch, Knoblauchzehe, Zehe Knoblauch, Zehen Knoblauch, Knolle Knoblauch, Knobi, Knofi, Knofel, Knoblauchknolle, Knofl
tomato         | Tomate, Cherrytomate, Kirschtomate, Cocktailtomate, Strauchtomate, Rispentomate, Fleischtomate, Paradeiser, Datteltomate, *tomaten
potato         | Kartoffel, Erdapfel, Erdäpfel, Pellkartoffel, Frühkartoffel, Härdöpfel, festkochende Kartoffeln, mehligkochende Kartoffeln, Drillinge, *kartoffeln
carrot         | Karotte, Möhre, Mohrrübe, gelbe Rübe, Rüebli, Rübli, Mohrübe, *karotten, *möhren
pepper         | Paprika, Paprikaschote, rote Paprika, grüne Paprika, gelbe Paprika, Spitzpaprika, Gemüsepaprika, Peperoni gelb, *paprika, *paprikaschoten
springonion    | Frühlingszwiebel, Lauchzwiebel, Jungzwiebel, Frühlingslauch
chilli         | Chili, Chilis, Chilischote, Chilischoten, Chillis, Chilli, Peperoni, Pfefferoni, Jalapeño, Jalapeno, frische Chili, rote Chili, grüne Chili, Peperoncini, *chilischoten
cabbage        | Kohl, Weißkohl, Rotkohl, Spitzkohl, Wirsing, Wirsingkohl, Blaukraut, Rotkraut, Weißkraut, Kraut, Kabis, Kohlkopf, Jaroma Kohl
aubergine      | Aubergine, Melanzani
mushroom       | Pilz, Champignon, Egerling, Schwammerl, Pfifferling, Steinpilz, Austernpilz, Kräuterseitling, Shiitake, Shiitakepilz, Portobello, *champignons, *pilze
spinach        | Spinat, Blattspinat, Babyspinat, Rahmspinat, junger Spinat, TK Spinat, *spinat
courgette      | Zucchini, Zucchetti, Zuchini, Zuccini
cucumber       | Gurke, Salatgurke, Schlangengurke, Minigurke, Landgurke, *gurken
celery         | Sellerie, Staudensellerie, Stangensellerie, Bleichsellerie, Selleriestange
lettuce        | Salat, Blattsalat, Kopfsalat, Eisbergsalat, Feldsalat, Römersalat, Romanasalat, Pflücksalat, Lollo Rosso, Lollo Bionda, Salatherz, Salatherzen, Salatkopf, Eichblattsalat, Endivie, Endiviensalat, Vogerlsalat, Nüsslisalat, Ackersalat, grüner Salat, gemischter Salat, Salatmischung, Radicchio, Häuptelsalat
greenbeans     | grüne Bohne, grüne Bohnen, Brechbohne, Prinzessbohne, Buschbohne, Stangenbohne, Fisole, Keniabohne, Schnittbohne, Strankerl
avocado        | Avocado, Avocados
broccoli       | Brokkoli, Broccoli, Brokoli, Bimi
corn           | Mais, Zuckermais, Maiskolben, Dosenmais, Maiskörner, Dose Mais, Kukuruz, Minimais
lemon          | Zitrone, Biozitrone, Zitronensaft
lime           | Limette, Limone, Limettensaft
ginger         | Ingwer, Ingwerknolle, Ingwerwurzel, frischer Ingwer
coriander      | Koriander, Koriandergrün, frischer Koriander
parsley        | Petersilie, Petersil, glatte Petersilie, krause Petersilie, frische Petersilie
basil          | Basilikum, frisches Basilikum
dill           | Dill, Dille
thyme          | Thymian, frischer Thymian
mint           | Minze, frische Minze, Pfefferminze
orange         | Orange, Apfelsine, Mandarine, Clementine, Blutorange
rice           | Reis, Basmatireis, Jasminreis, Langkornreis, Naturreis, Vollkornreis, Milchreis, Duftreis, Rundkornreis, Parboiled Reis, *reis
pasta          | Nudel, Pasta, Spaghetti, Spagetti, Penne, Makkaroni, Bandnudel, Tagliatelle, Fusilli, Farfalle, Spirelli, Rigatoni, Linguine, Spätzle, Hörnchennudeln, Hörnli, Teigwaren, Vollkornnudel, Dinkelnudel, Ravioli, Tortellini, Maultaschen, Kritharaki, Orecchiette, *nudeln, *spaghetti
noodles        | Asia Nudel, Asianudel, Mie Nudel, Mienudel, Reisnudel, Glasnudel, Ramen, Ramennudel, Udon, Udonnudel, Soba, Sobanudel, Eiernudel, Woknudel, Instantnudel, chinesische Nudeln, Reisbandnudel, Weizennudel
bread          | Brot, Toast, Toastbrot, Vollkornbrot, Graubrot, Weißbrot, Schwarzbrot, Mischbrot, Brötchen, Semmel, Weckle, Wecken, Schrippe, Baguette, Ciabatta, Burgerbrötchen, Burger Buns, Laib Brot, Scheibe Brot, Aufbackbrötchen, Brezel, Gipfeli, Burgerbuns, Hamburgerbrötchen, *brot, *brötchen, *semmeln
tins           | Dosentomate, Tomaten aus der Dose, Dose Tomaten, Dosen Tomaten, gehackte Tomaten, stückige Tomaten, passierte Tomaten, geschälte Tomaten, Dose gehackte Tomaten, Dosen gehackte Tomaten, Dose geschälte Tomaten, Dose stückige Tomaten, Tomatenpassata, Passata, Pizzatomate, Schältomate, Tomatensoße, Tomatensauce, Tomatenstücke
coconut        | Kokosmilch, Kokosnussmilch, Kokoscreme, Kokoscrème, Kokossahne, Dose Kokosmilch
chickpeas      | Kichererbse, Dose Kichererbsen
lentils        | Linse, rote Linsen, Berglinse, Tellerlinse, Belugalinse, braune Linsen, grüne Linsen, *linsen
beans          | Bohne, Kidneybohne, rote Bohnen, weiße Bohne, schwarze Bohne, Cannellini, Cannellinibohne, Borlottibohne, Pintobohne, Wachtelbohne, Dose Bohnen, Riesenbohne, Käferbohne, *bohnen
tortillas      | Tortilla, Tortillas, Wrap, Wraps, Weizentortilla, Maistortilla, Tortillafladen, Tortilla Wraps, Weizentortillas, Maistortillas, Wrapfladen, Tacoschalen
soy            | Sojasauce, Sojasoße, Soja Soße, Soja Sauce, Soyasauce, Soyasoße, Tamari, helle Sojasauce, dunkle Sojasauce
fishsauce      | Fischsauce, Fischsoße, Nam Pla, Nuoc Mam
wine           | Wein, Weißwein, Rotwein, Roséwein, Kochwein, Flasche Wein, Riesling
olives         | Olive, schwarze Oliven, grüne Oliven
peanuts        | Erdnuss, Erdnüsse, gesalzene Erdnüsse, Erdnusskerne

turkey         | Pute, Putenbrust, Truthahn, Putenfleisch, Putenschnitzel, Puten*, Truthahn*
duck           | Ente, Entenbrust, Entenkeule, Entenfleisch, Barbarieente
ham            | Schinken, Kochschinken, Schinkenwürfel, Serranoschinken, Parmaschinken, Hinterschinken, Lachsschinken, Katenschinken, *schinken
liver-pate     | Leberwurst, Leberpastete, Kalbsleberwurst, Hähnchenleberwurst, Geflügelleberwurst
smoked-haddock | geräucherter Schellfisch
salt-cod       | Klippfisch, Stockfisch, Bacalhau
smoked-salmon  | Räucherlachs, geräucherter Lachs, Stremellachs, Graved Lachs
tuna           | Thunfisch, Dose Thunfisch, Thunfischsteak, Thunfischfilet
mackerel       | Makrele, Räuchermakrele, geräucherte Makrele, Makrelenfilet
sardines       | Sardine, Ölsardine
trout          | Forelle, Räucherforelle, Forellenfilet
herring        | Hering, Matjes, Heringsfilet, Rollmops
mussels        | Miesmuschel, Muschel
clams          | Venusmuschel, Vongole
squid          | Tintenfisch, Calamari, Kalmar, Tintenfischring, Calamares
octopus        | Oktopus, Krake
crab           | Krabbenfleisch, Krebsfleisch, Taschenkrebs, Flusskrebs
scallops       | Jakobsmuschel
lobster        | Hummer
anchovies      | Sardelle, Anchovis, Sardellenfilet
roe            | Fischrogen, Kaviar, Forellenkaviar
tempeh         | Tempeh
halloumi       | Halloumi, Grillkäse, Hallumi
paneer         | Paneer
ricotta        | Ricotta
mascarpone     | Mascarpone
cream-cheese   | Frischkäse, Philadelphia, Doppelrahmfrischkäse, Kräuterfrischkäse, körniger Frischkäse
fresh-cheese   | frischer weißer Käse, Queso Fresco
goat-cheese    | Ziegenkäse, Ziegenfrischkäse, Ziegenrolle, Ziegenweichkäse, Ziegenkäserolle
blue-cheese    | Blauschimmelkäse, Gorgonzola, Roquefort, Blauschimmel
quark          | Quark, Magerquark, Speisequark, Topfen, Sahnequark
buttermilk     | Buttermilch
leeks          | Lauch, Porree, Lauchstange, Stange Lauch, Stangen Lauch
rosemary       | Rosmarin
chives         | Schnittlauch
sage           | Salbei
tarragon       | Estragon
thai-basil     | Thai Basilikum, Thaibasilikum
fresh-herbs    | frische Kräuter, Kräuter, TK Kräuter
sweet-potatoes | Süßkartoffel, Batate, süße Kartoffel
beetroot       | Rote Bete, Rote Beete, Rote Rübe, Randen, Rande, rote Bete gekocht
radishes       | Radieschen, Radieserl
daikon         | Rettich, Daikon, Daikonrettich, weißer Rettich
horseradish    | Meerrettich, Kren
celeriac       | Knollensellerie, Sellerieknolle
parsnips       | Pastinake, Petersilienwurzel
turnips        | weiße Rübchen, Kohlrabi, Mairübe, Teltower Rübchen
swede          | Steckrübe
cassava        | Maniok, Yuca
plantains      | Kochbanane
poblano        | Poblano
squash         | Kürbis, Hokkaido, Hokkaidokürbis, Butternut, Butternutkürbis, Butternusskürbis, *kürbis
kale           | Grünkohl, Federkohl, Schwarzkohl, Palmkohl
chard          | Mangold
pak-choi       | Pak Choi, Pak Choy, Bok Choy, Pakchoi
napa-cabbage   | Chinakohl
cauliflower    | Blumenkohl, Karfiol
brussels-sprouts | Rosenkohl, Kohlsprossen
bean-sprouts   | Sojasprosse, Mungobohnensprosse, Sojakeimling, Mungobohnenkeimling, Sprosse
peas           | Erbse, TK Erbsen, Zuckerschote, Zuckererbse, Kaiserschote, Dose Erbsen, *erbsen
broad-beans    | dicke Bohne, Saubohne, Ackerbohne, Favabohne
fennel         | Fenchel, Fenchelknolle
asparagus      | Spargel, grüner Spargel, weißer Spargel
artichokes     | Artischocke, Artischockenherz, Artischockenherzen
okra           | Okra, Okraschote
edamame        | Edamame
rocket         | Rucola, Rauke, Brunnenkresse
apples         | Apfel, Äpfel
pears          | Birne
bananas        | Banane
pineapple      | Ananas
mango          | Mango, Mangos
plums          | Pflaume, Zwetschge, Zwetschke, Mirabelle
peaches        | Pfirsich, Nektarine, Aprikose, Marille
cherries       | Kirsche, Sauerkirsche, Süßkirsche
grapes         | Traube, Weintraube
melon          | Melone, Honigmelone, Wassermelone
figs           | Feige
kiwi           | Kiwi, Kiwis
passion-fruit  | Passionsfrucht, Maracuja
berries        | Beere, Brombeere, Preiselbeere, Johannisbeere, Stachelbeere, Cranberry, Cranberrys, Cranberries, TK Beeren, Beerenmischung
blueberries    | Blaubeere, Heidelbeere
strawberries   | Erdbeere
raspberries    | Himbeere
pomegranate    | Granatapfel, Granatapfelkerne
preserved-lemon | Salzzitrone
flatbread      | Fladenbrot
pitta          | Pita, Pitabrot, Pitabrote, Pitta
naan           | Naan, Naanbrot, Naan Brot
muffins        | englische Muffins
pastry         | Blätterteig, Mürbeteig, Strudelteig
filo           | Filoteig, Yufkateig, Yufka
breadcrumbs    | Semmelbrösel, Paniermehl, Panko, Brösel
lasagne-sheets | Lasagneplatte, Lasagneblatt, Lasagneblätter, Lasagne
gnocchi        | Gnocchi, Schupfnudel
tortilla-chips | Tortillachips, Tortilla Chips, Nachos
sushi-rice     | Sushireis, Sushi Reis
risotto-rice   | Risottoreis, Risotto Reis, Arborio, Arborioreis
paella-rice    | Paellareis
sticky-rice    | Klebreis
rice-flour     | Reismehl
rice-paper     | Reispapier
couscous       | Couscous
bulgur         | Bulgur
quinoa         | Quinoa
barley         | Graupen, Gerste
oats           | Haferflocken, Hafer
polenta        | Polenta, Maisgrieß
semolina       | Grieß, Weichweizengrieß, Hartweizengrieß
cornmeal       | Maismehl
chickpea-flour | Kichererbsenmehl
split-peas     | Schälerbse
sun-dried-tomato | getrocknete Tomate, getrocknete Tomaten
coconut-water  | Kokoswasser
desiccated-coconut | Kokosraspel, Kokosflocken
condensed-milk | gezuckerte Kondensmilch, Milchmädchen
evaporated-milk | Kondensmilch, Kaffeemilch, Dosenmilch
capers         | Kaper
gherkins       | Gewürzgurke, Essiggurke, saure Gurke, Cornichon, Essiggurkerl, Salzgurke
pickles        | eingelegtes Gemüse, Mixed Pickles
sauerkraut     | Sauerkraut
kimchi         | Kimchi
chilli-sauce   | Chilisauce, Chilisoße, Sriracha, Tabasco, süße Chilisauce, scharfe Soße, scharfe Sauce
chilli-oil     | Chiliöl
sesame-oil     | Sesamöl
oyster-sauce   | Austernsauce, Austernsoße
hoisin         | Hoisinsauce, Hoisin
worcestershire | Worcestersauce, Worcestershiresauce, Worcestersoße, Worcester Sauce
curry-paste    | Currypaste, rote Currypaste, grüne Currypaste, Thai Currypaste
miso           | Miso, Misopaste
gochujang      | Gochujang
tahini         | Tahini, Tahin, Sesammus, Sesampaste
harissa        | Harissa
peanut-butter  | Erdnussbutter, Erdnussmus, Erdnusscreme
almonds        | Mandel, Mandelblättchen, Mandelstifte
ground-almonds | gemahlene Mandel, Mandelmehl
walnuts        | Walnuss, Walnüsse, Walnusskerne, Baumnuss, Baumnüsse
cashews        | Cashew, Cashews, Cashewkern, Cashewnuss, Cashewnüsse
pistachios     | Pistazie
hazelnuts      | Haselnuss, Haselnüsse
pecans         | Pekannuss, Pekannüsse
chestnuts      | Marone, Kastanie, Esskastanie
pine-nuts      | Pinienkern
sesame-seeds   | Sesam, Sesamsamen
pumpkin-seeds  | Kürbiskern
chia-seeds     | Chiasamen, Chia
raisins        | Rosine, Sultanine, Korinthe
prunes         | Backpflaume, Trockenpflaume
dates          | Dattel
dried-apricots | getrocknete Aprikose
crispy-onions  | Röstzwiebel
chocolate      | Schokolade, Zartbitterschokolade, Tafel Schokolade, Schoki, *schokolade
cocoa          | Kakao, Kakaopulver, Backkakao
coffee         | Kaffee
biscuits       | Keks, Kekse, Butterkeks, Butterkekse
jam            | Marmelade, Konfitüre, Erdbeermarmelade, *marmelade, *konfitüre
ice-cream      | Vanilleeis
beer           | Bier, Dose Bier, Flasche Bier
rum            | Rum
lemongrass     | Zitronengras
lime-leaves    | Kaffirlimettenblatt, Kaffirlimettenblätter, Limettenblatt, Limettenblätter
curry-leaves   | Curryblatt, Curryblätter
saffron        | Safran

+ | Öl, Olivenöl, Sonnenblumenöl, Rapsöl, Pflanzenöl, Speiseöl, Bratöl, Salz, Pfeffer, schwarzer Pfeffer, weißer Pfeffer, Salz und Pfeffer, Pfefferkörner, Zucker, brauner Zucker, Puderzucker, Rohrzucker, Mehl, Weizenmehl, Dinkelmehl, Roggenmehl, Butter, Margarine, Speisestärke, Stärke, Maisstärke, Mondamin, Kartoffelstärke, Backpulver, Natron, Hefe, Trockenhefe, Essig, Weinessig, Weißweinessig, Rotweinessig, Apfelessig, Balsamico, Balsamicoessig, Reisessig, Branntweinessig, *essig
+ | Brühe, Gemüsebrühe, Hühnerbrühe, Hühnerbouillon, Hähnchenbrühe, Rinderbrühe, Rinderfond, Kalbsfond, Fleischbrühe, Brühwürfel, Gemüsebouillon, Bouillon, Fond, Geflügelfond, Fischfond, Senf, Dijonsenf, Ketchup, Tomatenketchup, Mayonnaise, Mayo, Majonäse, Honig, Sirup, Tomatenmark, Vanille, Vanillezucker, Vanilleextrakt, Vanilleschote, Gewürz, *brühe, *senf
+ | getrocknete Kräuter, italienische Kräuter, Kräuter der Provence, getrockneter Thymian, getrocknetes Basilikum, getrocknete Petersilie, getrockneter Dill, getrocknete Minze, gemahlener Koriander, Korianderpulver, Koriandersamen, Korianderkörner, gemahlener Ingwer, Ingwerpulver, Knoblauchpulver, Knoblauchgranulat, Knoblauchsalz, Zwiebelpulver, Chilipulver, Chiliflocken, getrocknete Chili, getrocknete Chilis, Cayennepfeffer, Cayenne, Paprikapulver, Paprika edelsüß, Paprika rosenscharf, edelsüßes Paprikapulver, Kreuzkümmel, Kümmel, Kurkuma, Zimt, Zimtstange, Oregano, Majoran, Lorbeer, Lorbeerblatt, Lorbeerblätter, Curry, Currypulver, Kardamom, Nelke, Gewürznelke, Garam Masala, Muskat, Muskatnuss, Piment, Senfkörner, Fenchelsamen, Selleriesalz
- | Hafermilch, Hafer Milch, Mandelmilch, Mandel Milch, Sojamilch, Soja Milch, Reismilch, Reis Milch, Dinkelmilch, Haselnussmilch, Cashewmilch, Erbsenmilch, Milchpulver, Hafersahne, Sojasahne, Haferdrink, Sojadrink, Mandeldrink, Sojajoghurt, Fruchtjoghurt, Hüttenkäse, Leberkäse, Käsekuchen, Kokosöl, Maiskeimöl, Kokosnuss, Kokosnüsse, Popcorn, Kaffeebohne, Vanillebohne, Muttermilch, Sonnenmilch, Sahnejoghurt, Milch Schnitte, Fischstäbchen, Kartoffelbrei, Kartoffelstampf, Kartoffelpuffer, Kartoffelchips, Krautsalat, Rohkostsalat, Kohlsalat, Knoblauchbrot, Knoblauchbutter, Kräuterbutter, Frühlingsrolle, Küchenrolle, Küchenpapier, Klopapier, Reiswaffel, Rührei, Rindenmulch, Apfelmus, Apfelsaft, Orangensaft, Erdapfelpüree, Maissirup, Butterschmalz, Wild, Hirsch, Laktose, Gluten, Eistee, Eierlikör, Eiersalat, Nudelauflauf, Kartoffelauflauf, Brotaufstrich, Brotbox, Brotdose, Reiskocher, Milchkaffee, Milchshake, Lebensmittel, Hähnchennuggets, Hühnersuppe, Fleisch, Wurst, Aufschnitt, Salami, Pfannkuchen
- | *suppe, *saft, *pulver, *salat, *chips, *soße, *sauce, *mus, *samen, *kuchen, *eis, *tee, *püree, *mehl, *likör, *schnaps, *aufstrich, *dressing, *auflauf, *pizza, *burger, *nuggets, *limonade, *schorle, *öl, *riegel, *creme, *paste, *eintopf, *pfanne, *futter, *allergie, *papier

+              | Schmalz, getrockneter Oregano, Bockshornklee
chicken        | ganzes Hähnchen
beef           | Rindfleisch zum Schmoren
sausage        | Räucherwurst
fish           | weißes Fischfilet, ganzer Fisch
fish-bones     | Fischkarkassen
cheese         | Cheddar, Provolone
cotija         | Cotija
galangal       | Galgant
fresh-oregano  | frischer Oregano
pandan         | Pandanblätter
daikon         | Daikon-Rettich
poblano        | Poblano-Chilis
porcini        | getrocknete Steinpilze
tomatillos     | Tomatillos
green-papaya   | grüne Papaya
rhubarb        | Rhabarber
candied-peel   | Orangeat und Zitronat
pastry-rounds  | Teigkreise
wonton         | Wan-Tan-Blätter
noodles        | Udon-Nudeln, Ramen-Nudeln
rice-cakes     | koreanische Reiskuchen
hominy         | Hominy-Mais
tapioca        | Tapiokamehl
farofa         | Maniokmehl
poha           | Reisflocken
dulce-de-leche | Dulce de Leche
fava-beans     | getrocknete Ackerbohnen
dal            | Urad Dal
ya-cai         | Ya Cai
pickled-jalapeno | eingelegte Jalapeños
pickled-ginger | eingelegter Ingwer
tartare-sauce  | Remoulade
sambal         | Sambal Oelek
mirin          | Mirin
sake           | Sake
shaoxing       | Shaoxing-Wein
doubanjiang    | Doubanjiang
black-bean-paste | schwarze Bohnenpaste
sweet-bean-sauce | süße Bohnensauce
kecap-manis    | Kecap Manis
thai-chilli-paste | thailändische Chilipaste
shrimp-paste   | Garnelenpaste
tamarind       | Tamarindenpaste
sesame-paste   | Sesampaste
pomegranate-molasses | Granatapfelsirup
red-pepper-paste | Paprikapaste
aji-paste      | Ají-Paste
chipotle       | Chipotle
achiote        | Achiote-Paste
salsa          | Salsa
dashi          | Dashi
kombu          | Kombu-Alge
nori           | Nori-Algen
sichuan-pepper | Sichuanpfeffer
star-anise     | Sternanis
sumac          | Sumach
aleppo-pepper  | Aleppo-Pfeffer
zaatar         | Zatar
ras-el-hanout  | Ras el Hanout
five-spice     | Fünf-Gewürze-Pulver
berbere        | Berbere
juniper        | Wacholderbeeren
barberries     | Berberitzen
cashews        | Cashewkerne
pine-nuts      | Pinienkerne
pumpkin-seeds  | Kürbiskerne
poppy-seeds    | Mohn
pork-rinds     | Schweinekrusten
ladyfingers    | Löffelbiskuits
gingerbread    | Lebkuchen
gelatine       | Gelatine
redcurrant-jelly | Johannisbeergelee
chutney        | Chutney
maple-syrup    | Ahornsirup
sherry         | trockener Sherry
spirits        | Weinbrand
vodka          | Wodka
`,
  before: `veganer, vegane, veganes, veganen, vegetarische, vegetarischer, vegetarisches, pflanzliche, pflanzlicher`,
  after: `in Pulverform, Geschmack, Aroma, Allergie`,
  no: `kein, keine, keinen, keinem, keiner, keinerlei, nicht, ohne, weder, außer, nie, es fehlt, es fehlen, fehlt, fehlen, mir fehlt, mir fehlen, uns fehlt, uns fehlen`,
  between: `mehr, die, der, das, den, dem, ein, eine, einen, habe, hab, haben, hat, ich, wir, leider, frische, frischer, frisches, frischen, unsere, meine, mein, mag, mögen, esse, essen, gekauft, da, genug, richtige, gute`,
  or: `oder, noch`,
  gone: `habe ich nicht, hab ich nicht, haben wir nicht, habe ich nicht mehr, hab ich nicht mehr, haben wir nicht mehr, habe ich keine, hab ich keine, haben wir keine, habe ich keinen, hab ich keinen, haben wir keinen, habe ich keins, hab ich keins, haben wir keins, habe ich leider nicht, hab ich leider nicht, fehlt, fehlen, fehlt noch, ist alle, sind alle, ist leer, ist aus, gibt es nicht, mag ich nicht, mögen wir nicht, ist nicht da, sind nicht da`,
};
