/**
 * The ingredient register: turns an ingredient line ("boneless, skinless chicken thighs, cut into 3 cm pieces")
 * into one thing you buy ("chicken thighs"), so that recipes can be compared with each other and with what is in
 * the fridge. Server only.
 *
 * It reads the English line, which every recipe has, so new recipes are sorted without any extra work. A line that no
 * rule knows is not a problem: the recipe's own words are used (see lib/kitchen/data.ts). To teach it something new,
 * add a row to ITEMS and a rule to RULES.
 */
import { locales, type Locale } from "../i18n";
import { foodOfItem } from "./foods";

/** staple: most kitchens have it, so it is never counted as something to buy. skip: optional, water and the like. */
export type ItemKind = "staple" | "fresh" | "pantry" | "skip";

export type Item = {
  id: string;
  kind: ItemKind;
  /** The thing the dish is built on. A dish is not "made from what you have" when this is missing. */
  main: boolean;
  /** Bought for one dish at a time: a steak and a stew do not share the beef. */
  single: boolean;
  name: Record<Locale, string>;
};

/* ---------- Items ---------- */

/** id | s, f, p or x (+ m for main, + 1 for single) | English | Spanish | French | German */
const ITEMS = `
water            | x  | water | agua | eau | Wasser
optional         | x  | optional | opcional | facultatif | nach Belieben

oil              | s  | oil | aceite | huile | Öl
salt             | s  | salt | sal | sel | Salz
pepper           | s  | black pepper | pimienta negra | poivre noir | schwarzer Pfeffer
sugar            | s  | sugar | azúcar | sucre | Zucker
flour            | s  | flour | harina | farine | Mehl
butter           | s  | butter | mantequilla | beurre | Butter
starch           | s  | cornflour | maicena | fécule de maïs | Speisestärke
baking-powder    | s  | baking powder | levadura química | levure chimique | Backpulver
yeast            | s  | dried yeast | levadura seca | levure sèche | Trockenhefe
vinegar          | s  | vinegar | vinagre | vinaigre | Essig
stock            | s  | stock | caldo | bouillon | Brühe
mustard          | s  | mustard | mostaza | moutarde | Senf
ketchup          | s  | ketchup | kétchup | ketchup | Ketchup
mayonnaise       | s  | mayonnaise | mayonesa | mayonnaise | Mayonnaise
honey            | s  | honey | miel | miel | Honig
syrup            | s  | syrup | sirope | sirop | Sirup
tomato-paste     | s  | tomato purée | concentrado de tomate | concentré de tomate | Tomatenmark
lard             | s  | lard | manteca de cerdo | saindoux | Schmalz
vanilla          | s  | vanilla | vainilla | vanille | Vanille
cumin            | s  | cumin | comino | cumin | Kreuzkümmel
ground-coriander | s  | ground coriander | cilantro molido | coriandre moulue | gemahlener Koriander
turmeric         | s  | turmeric | cúrcuma | curcuma | Kurkuma
paprika          | s  | paprika | pimentón | paprika | Paprikapulver
cinnamon         | s  | cinnamon | canela | cannelle | Zimt
oregano          | s  | dried oregano | orégano seco | origan séché | getrockneter Oregano
bay              | s  | bay leaves | laurel | laurier | Lorbeerblätter
curry-powder     | s  | curry powder | curry en polvo | curry en poudre | Currypulver
dried-chilli     | s  | dried chilli | chile seco | piment séché | getrocknete Chili
cardamom         | s  | cardamom | cardamomo | cardamome | Kardamom
cloves           | s  | cloves | clavos de olor | clous de girofle | Gewürznelken
garam-masala     | s  | garam masala | garam masala | garam masala | Garam Masala
nutmeg           | s  | nutmeg | nuez moscada | noix de muscade | Muskatnuss
ground-ginger    | s  | ground ginger | jengibre molido | gingembre moulu | gemahlener Ingwer
allspice         | s  | allspice | pimienta de Jamaica | piment de la Jamaïque | Piment
mustard-seeds    | s  | mustard seeds | semillas de mostaza | graines de moutarde | Senfkörner
fennel-seeds     | s  | fennel seeds | semillas de hinojo | graines de fenouil | Fenchelsamen
caraway          | s  | caraway seeds | alcaravea | carvi | Kümmel
fenugreek        | s  | fenugreek | fenogreco | fenugrec | Bockshornklee
garlic-powder    | s  | garlic powder | ajo en polvo | ail en poudre | Knoblauchpulver
dried-herbs      | s  | dried herbs | hierbas secas | herbes séchées | getrocknete Kräuter

chicken-thighs   | fm  | chicken thighs | muslos de pollo | cuisses de poulet | Hähnchenschenkel
chicken-breast   | fm  | chicken breast | pechuga de pollo | blancs de poulet | Hähnchenbrust
whole-chicken    | fm1 | whole chicken | pollo entero | poulet entier | ganzes Hähnchen
chicken-wings    | fm1 | chicken wings | alitas de pollo | ailes de poulet | Hähnchenflügel
chicken-mince    | fm  | chicken mince | carne picada de pollo | poulet haché | Hähnchenhackfleisch
chicken          | fm1 | chicken | pollo | poulet | Hähnchen
turkey           | fm1 | turkey | pavo | dinde | Pute
duck             | fm1 | duck | pato | canard | Ente
beef-mince       | fm  | beef mince | carne picada de ternera | bœuf haché | Rinderhackfleisch
pork-mince       | fm  | pork mince | carne picada de cerdo | porc haché | Schweinehackfleisch
lamb-mince       | fm  | lamb mince | carne picada de cordero | agneau haché | Lammhackfleisch
mince            | fm  | mince | carne picada | viande hachée | Hackfleisch
beef-steak       | fm1 | beef steak | filetes de ternera | steak de bœuf | Rindersteak
beef-stewing     | fm1 | stewing beef | ternera para guisar | bœuf à braiser | Rindfleisch zum Schmoren
beef             | fm1 | beef | ternera | bœuf | Rindfleisch
veal             | fm1 | veal | ternera blanca | veau | Kalbfleisch
pork             | fm1 | pork | cerdo | porc | Schweinefleisch
lamb             | fm1 | lamb | cordero | agneau | Lammfleisch
game             | fm1 | game | caza | gibier | Wild
bacon            | f   | bacon | panceta | lardons | Speck
ham              | f   | ham | jamón | jambon | Schinken
sausages         | fm1 | sausages | salchichas | saucisses | Würstchen
smoked-sausage   | fm1 | smoked sausage | salchicha ahumada | saucisse fumée | Räucherwurst
chorizo          | fm  | chorizo | chorizo | chorizo | Chorizo
liver-pate       | f   | liver pâté | paté de hígado | pâté de foie | Leberpastete

white-fish       | fm  | white fish | pescado blanco | poisson blanc | weißes Fischfilet
whole-fish       | fm1 | whole fish | pescado entero | poisson entier | ganzer Fisch
smoked-haddock   | fm  | smoked haddock | eglefino ahumado | haddock fumé | geräucherter Schellfisch
salt-cod         | fm1 | salt cod | bacalao en salazón | morue salée | Klippfisch
salmon           | fm  | salmon | salmón | saumon | Lachs
smoked-salmon    | fm  | smoked salmon | salmón ahumado | saumon fumé | Räucherlachs
mackerel         | fm1 | mackerel | caballa | maquereau | Makrele
tuna             | fm  | tuna | atún | thon | Thunfisch
sardines         | fm1 | sardines | sardinas | sardines | Sardinen
trout            | fm1 | trout | trucha | truite | Forelle
herring          | fm1 | herring | arenque | hareng | Hering
prawns           | fm  | prawns | gambas | crevettes | Garnelen
mussels          | fm  | mussels | mejillones | moules | Miesmuscheln
clams            | fm  | clams | almejas | palourdes | Venusmuscheln
squid            | fm  | squid | calamares | calamars | Tintenfisch
octopus          | fm1 | octopus | pulpo | poulpe | Oktopus
crab             | fm1 | crab | cangrejo | crabe | Krabbenfleisch
scallops         | fm1 | scallops | vieiras | noix de Saint-Jacques | Jakobsmuscheln
lobster          | fm1 | lobster | bogavante | homard | Hummer
fish-bones       | f   | fish bones | espinas de pescado | arêtes de poisson | Fischkarkassen
roe              | f   | fish roe | huevas de pescado | œufs de poisson | Fischrogen
tofu             | fm  | tofu | tofu | tofu | Tofu
tempeh           | fm  | tempeh | tempeh | tempeh | Tempeh

eggs             | f   | eggs | huevos | œufs | Eier
milk             | f   | milk | leche | lait | Milch
cream            | f   | cream | nata | crème liquide | Sahne
sour-cream       | f   | sour cream | nata agria | crème fraîche | saure Sahne
yoghurt          | f   | yogurt | yogur | yaourt | Joghurt
buttermilk       | f   | buttermilk | suero de mantequilla | lait fermenté | Buttermilch
cream-cheese     | f   | cream cheese | queso crema | fromage frais | Frischkäse
ricotta          | f   | ricotta | ricotta | ricotta | Ricotta
mascarpone       | f   | mascarpone | mascarpone | mascarpone | Mascarpone
quark            | f   | quark | queso quark | fromage blanc | Quark
fresh-cheese     | f   | fresh white cheese | queso fresco | fromage frais en bloc | frischer weißer Käse
cheddar          | f   | cheddar | cheddar | cheddar | Cheddar
gruyere          | f   | Gruyère | gruyer | gruyère | Gruyère
emmental         | f   | Emmental | emmental | emmental | Emmentaler
gouda            | f   | Gouda | gouda | gouda | Gouda
cotija           | f   | cotija | cotija | cotija | Cotija
goat-cheese      | f   | goat’s cheese | queso de cabra | fromage de chèvre | Ziegenkäse
blue-cheese      | f   | blue cheese | queso azul | fromage bleu | Blauschimmelkäse
cheese           | f   | cheese | queso | fromage | Käse
mozzarella       | f   | mozzarella | mozzarella | mozzarella | Mozzarella
provolone        | f   | provolone | provolone | provolone | Provolone
parmesan         | f   | parmesan | parmesano | parmesan | Parmesan
pecorino         | f   | pecorino | pecorino | pecorino | Pecorino
feta             | f   | feta | feta | feta | Feta
halloumi         | fm  | halloumi | halloumi | halloumi | Halloumi
paneer           | fm  | paneer | paneer | paneer | Paneer
ice-cream        | f   | vanilla ice cream | helado de vainilla | glace à la vanille | Vanilleeis

garlic           | f   | garlic | ajo | ail | Knoblauch
onions           | f   | onions | cebollas | oignons | Zwiebeln
shallots         | f   | shallots | chalotas | échalotes | Schalotten
spring-onions    | f   | spring onions | cebolletas | oignons nouveaux | Frühlingszwiebeln
leeks            | f   | leeks | puerros | poireaux | Lauch
ginger           | f   | fresh ginger | jengibre fresco | gingembre frais | frischer Ingwer
galangal         | f   | galangal | galanga | galanga | Galgant
lemongrass       | f   | lemongrass | hierba limón | citronnelle | Zitronengras
lime-leaves      | f   | makrut lime leaves | hojas de lima kaffir | feuilles de combava | Kaffirlimettenblätter
curry-leaves     | f   | curry leaves | hojas de curry | feuilles de curry | Curryblätter
coriander        | f   | fresh coriander | cilantro fresco | coriandre fraîche | frischer Koriander
parsley          | f   | parsley | perejil | persil | Petersilie
mint             | f   | fresh mint | menta fresca | menthe fraîche | frische Minze
dill             | f   | dill | eneldo | aneth | Dill
thai-basil       | f   | Thai basil | albahaca tailandesa | basilic thaï | Thai-Basilikum
basil            | f   | basil | albahaca | basilic | Basilikum
thyme            | f   | fresh thyme | tomillo fresco | thym frais | frischer Thymian
rosemary         | f   | rosemary | romero | romarin | Rosmarin
chives           | f   | chives | cebollino | ciboulette | Schnittlauch
tarragon         | f   | tarragon | estragón | estragon | Estragon
sage             | f   | sage | salvia | sauge | Salbei
fresh-oregano    | f   | fresh oregano | orégano fresco | origan frais | frischer Oregano
fresh-herbs      | f   | fresh herbs | hierbas frescas | herbes fraîches | frische Kräuter
pandan           | f   | pandan leaves | hojas de pandan | feuilles de pandan | Pandanblätter
potatoes         | f   | potatoes | patatas | pommes de terre | Kartoffeln
sweet-potatoes   | f   | sweet potatoes | boniatos | patates douces | Süßkartoffeln
carrots          | f   | carrots | zanahorias | carottes | Karotten
celery           | f   | celery | apio | céleri branche | Staudensellerie
celeriac         | f   | celeriac | apionabo | céleri-rave | Knollensellerie
parsnips         | f   | parsnips | chirivías | panais | Pastinaken
swede            | f   | swede | colinabo | rutabaga | Steckrübe
turnips          | f   | turnips | nabos | navets | weiße Rübchen
beetroot         | f   | beetroot | remolacha | betterave | Rote Bete
radishes         | f   | radishes | rábanos | radis | Radieschen
daikon           | f   | daikon | rábano daikon | radis daikon | Daikon-Rettich
tomatoes         | f   | tomatoes | tomates | tomates | Tomaten
peppers          | f   | peppers | pimientos | poivrons | Paprika
poblano          | f   | poblano chillies | chiles poblanos | piments poblano | Poblano-Chilis
fresh-chilli     | f   | fresh chilli | chile fresco | piment frais | frische Chili
cucumber         | f   | cucumber | pepino | concombre | Gurke
aubergines       | f   | aubergines | berenjenas | aubergines | Auberginen
courgettes       | f   | courgettes | calabacines | courgettes | Zucchini
squash           | f   | squash | calabaza | courge | Kürbis
mushrooms        | f   | mushrooms | champiñones | champignons | Champignons
shiitake         | f   | shiitake | shiitake | shiitakés | Shiitake
porcini          | p   | dried porcini | boletus secos | cèpes séchés | getrocknete Steinpilze
spinach          | f   | spinach | espinacas | épinards | Spinat
kale             | f   | kale | kale | chou kale | Grünkohl
chard            | f   | chard | acelgas | blettes | Mangold
pak-choi         | f   | pak choi | pak choi | pak choï | Pak Choi
broccoli         | f   | broccoli | brócoli | brocoli | Brokkoli
cauliflower      | f   | cauliflower | coliflor | chou-fleur | Blumenkohl
brussels-sprouts | f   | Brussels sprouts | coles de Bruselas | choux de Bruxelles | Rosenkohl
white-cabbage    | f   | white cabbage | repollo | chou blanc | Weißkohl
red-cabbage      | f   | red cabbage | lombarda | chou rouge | Rotkohl
napa-cabbage     | f   | Chinese cabbage | col china | chou chinois | Chinakohl
savoy-cabbage    | f   | savoy cabbage | col de Milán | chou de Milan | Wirsing
cabbage          | f   | cabbage | col | chou | Kohl
bean-sprouts     | f   | bean sprouts | brotes de soja | germes de soja | Sojasprossen
green-beans      | f   | green beans | judías verdes | haricots verts | grüne Bohnen
peas             | f   | peas | guisantes | petits pois | Erbsen
edamame          | f   | edamame | edamame | edamame | Edamame
broad-beans      | f   | broad beans | habas | fèves | dicke Bohnen
fennel           | f   | fennel | hinojo | fenouil | Fenchel
asparagus        | f   | asparagus | espárragos | asperges | Spargel
artichokes       | f   | artichokes | alcachofas | artichauts | Artischocken
okra             | f   | okra | okra | gombo | Okra
avocado          | f   | avocado | aguacate | avocat | Avocado
lettuce          | f   | lettuce | lechuga | salade verte | Blattsalat
rocket           | f   | rocket | rúcula | roquette | Rucola
tomatillos       | f   | tomatillos | tomatillos | tomatillos | Tomatillos
horseradish      | f   | horseradish | rábano picante | raifort | Meerrettich
plantains        | f   | plantains | plátanos macho | bananes plantains | Kochbananen
cassava          | f   | cassava | yuca | manioc | Maniok
green-papaya     | f   | green papaya | papaya verde | papaye verte | grüne Papaya

lemons           | f   | lemons | limones | citrons | Zitronen
limes            | f   | limes | limas | citrons verts | Limetten
oranges          | f   | oranges | naranjas | oranges | Orangen
apples           | f   | apples | manzanas | pommes | Äpfel
pears            | f   | pears | peras | poires | Birnen
bananas          | f   | bananas | plátanos | bananes | Bananen
pineapple        | f   | pineapple | piña | ananas | Ananas
mango            | f   | mango | mango | mangue | Mango
plums            | f   | plums | ciruelas | prunes | Pflaumen
peaches          | f   | peaches | melocotones | pêches | Pfirsiche
cherries         | f   | cherries | cerezas | cerises | Kirschen
grapes           | f   | grapes | uvas | raisins frais | Trauben
melon            | f   | melon | melón | melon | Melone
figs             | f   | figs | higos | figues | Feigen
rhubarb          | f   | rhubarb | ruibarbo | rhubarbe | Rhabarber
kiwi             | f   | kiwi | kiwi | kiwi | Kiwi
passion-fruit    | f   | passion fruit | maracuyá | fruits de la passion | Passionsfrucht
berries          | f   | berries | frutos rojos | fruits rouges | Beeren
blueberries      | f   | blueberries | arándanos | myrtilles | Blaubeeren
strawberries     | f   | strawberries | fresas | fraises | Erdbeeren
raspberries      | f   | raspberries | frambuesas | framboises | Himbeeren
pomegranate      | f   | pomegranate | granada | grenade | Granatapfel
candied-peel     | p   | candied peel | fruta escarchada | écorces confites | Orangeat und Zitronat

bread            | f   | bread | pan | pain | Brot
flatbread        | f   | flatbread | pan plano | pain plat | Fladenbrot
pitta            | f   | pitta bread | pan de pita | pain pita | Pitabrot
naan             | f   | naan | pan naan | naan | Naan
rolls            | f   | bread rolls | panecillos | petits pains | Brötchen
baguette         | f   | baguette | baguette | baguette | Baguette
muffins          | f   | English muffins | muffins ingleses | muffins anglais | englische Muffins
pastry           | f   | puff pastry | hojaldre | pâte feuilletée | Blätterteig
filo             | f   | filo pastry | pasta filo | pâte filo | Filoteig
pastry-rounds    | f   | pastry rounds | obleas de empanada | disques de pâte | Teigkreise
wonton           | f   | wonton wrappers | láminas de wonton | feuilles de wonton | Wan-Tan-Blätter
tortillas        | p   | tortillas | tortillas | tortillas | Tortillas
tortilla-chips   | p   | tortilla chips | nachos | chips tortilla | Tortillachips
breadcrumbs      | p   | breadcrumbs | pan rallado | chapelure | Semmelbrösel

pasta            | p1  | pasta | pasta | pâtes | Nudeln
spaghetti        | p   | spaghetti | espaguetis | spaghettis | Spaghetti
lasagne-sheets   | p   | lasagne sheets | placas de lasaña | feuilles de lasagne | Lasagneplatten
gnocchi          | p1  | gnocchi | ñoquis | gnocchis | Gnocchi
noodles          | p1  | wheat noodles | fideos de trigo | nouilles de blé | Weizennudeln
egg-noodles      | p   | egg noodles | fideos al huevo | nouilles aux œufs | Eiernudeln
udon             | p   | udon noodles | fideos udon | nouilles udon | Udon-Nudeln
ramen            | p   | ramen noodles | fideos ramen | nouilles ramen | Ramen-Nudeln
rice-noodles     | p   | rice noodles | fideos de arroz | nouilles de riz | Reisnudeln
glass-noodles    | p   | glass noodles | fideos de cristal | vermicelles transparents | Glasnudeln
rice-paper       | p   | rice paper | papel de arroz | galettes de riz | Reispapier
rice-cakes       | p   | Korean rice cakes | pasteles de arroz coreanos | gâteaux de riz coréens | koreanische Reiskuchen
rice             | p   | rice | arroz | riz | Reis
short-rice       | p   | short-grain rice | arroz de grano corto | riz à grains courts | Rundkornreis
sushi-rice       | p   | sushi rice | arroz para sushi | riz à sushi | Sushireis
sticky-rice      | p   | sticky rice | arroz glutinoso | riz gluant | Klebreis
risotto-rice     | p   | risotto rice | arroz para risotto | riz à risotto | Risottoreis
paella-rice      | p   | paella rice | arroz bomba | riz à paella | Paellareis
rice-flour       | p   | rice flour | harina de arroz | farine de riz | Reismehl
bulgur           | p   | bulgur | bulgur | boulgour | Bulgur
couscous         | p   | couscous | cuscús | semoule à couscous | Couscous
quinoa           | p   | quinoa | quinoa | quinoa | Quinoa
barley           | p   | barley | cebada | orge | Graupen
oats             | p   | oats | avena | flocons d’avoine | Haferflocken
polenta          | p   | polenta | polenta | polenta | Polenta
hominy           | p   | hominy | maíz pozolero | maïs hominy | Hominy-Mais
cornmeal         | p   | cornmeal | harina de maíz | farine de maïs | Maismehl
semolina         | p   | semolina | sémola | semoule fine | Grieß
tapioca          | p   | tapioca flour | almidón de tapioca | fécule de tapioca | Tapiokamehl
farofa           | p   | cassava flour | harina de mandioca | farine de manioc | Maniokmehl
chickpea-flour   | p   | chickpea flour | harina de garbanzo | farine de pois chiches | Kichererbsenmehl
poha             | p   | flattened rice | arroz aplanado | riz aplati | Reisflocken

canned-tomatoes  | p   | canned tomatoes | tomate triturado | tomates concassées | Dosentomaten
sun-dried-tomato | p   | sun-dried tomatoes | tomates secos | tomates séchées | getrocknete Tomaten
coconut-milk     | p   | coconut milk | leche de coco | lait de coco | Kokosmilch
desiccated-coconut | p | desiccated coconut | coco rallado | noix de coco râpée | Kokosraspeln
condensed-milk   | p   | condensed milk | leche condensada | lait concentré sucré | gezuckerte Kondensmilch
evaporated-milk  | p   | evaporated milk | leche evaporada | lait concentré non sucré | Kondensmilch
dulce-de-leche   | p   | dulce de leche | dulce de leche | confiture de lait | Dulce de Leche
chickpeas        | p   | chickpeas | garbanzos | pois chiches | Kichererbsen
kidney-beans     | p   | kidney beans | alubias rojas | haricots rouges | Kidneybohnen
black-beans      | p   | black beans | alubias negras | haricots noirs | schwarze Bohnen
white-beans      | p   | white beans | alubias blancas | haricots blancs | weiße Bohnen
pinto-beans      | p   | pinto beans | frijoles pintos | haricots pinto | Pintobohnen
fava-beans       | p   | dried fava beans | habas secas | fèves séchées | getrocknete Ackerbohnen
beans            | p   | beans | alubias | haricots | Bohnen
red-lentils      | p   | red lentils | lentejas rojas | lentilles corail | rote Linsen
lentils          | p   | lentils | lentejas | lentilles | Linsen
dal              | p   | urad dal | lentejas urad | lentilles urad | Urad Dal
split-peas       | p   | split peas | guisantes partidos | pois cassés | Schälerbsen
sweetcorn        | p   | sweetcorn | maíz dulce | maïs doux | Mais
olives           | p   | olives | aceitunas | olives | Oliven
capers           | p   | capers | alcaparras | câpres | Kapern
anchovies        | p   | anchovies | anchoas | anchois | Sardellen
gherkins         | p   | gherkins | pepinillos | cornichons | Gewürzgurken
pickles          | p   | pickles | encurtidos | légumes au vinaigre | eingelegtes Gemüse
ya-cai           | p   | ya cai | ya cai | ya cai | Ya Cai
pickled-jalapeno | p   | pickled jalapeños | jalapeños en vinagre | jalapeños au vinaigre | eingelegte Jalapeños
pickled-ginger   | p   | pickled ginger | jengibre encurtido | gingembre mariné | eingelegter Ingwer
preserved-lemon  | p   | preserved lemon | limón encurtido | citron confit | Salzzitrone
sauerkraut       | p   | sauerkraut | chucrut | choucroute | Sauerkraut
kimchi           | p   | kimchi | kimchi | kimchi | Kimchi
tartare-sauce    | p   | tartare sauce | salsa tártara | sauce tartare | Remoulade

soy-sauce        | p   | soy sauce | salsa de soja | sauce soja | Sojasauce
fish-sauce       | p   | fish sauce | salsa de pescado | sauce nuoc-mâm | Fischsauce
oyster-sauce     | p   | oyster sauce | salsa de ostras | sauce d’huître | Austernsauce
hoisin           | p   | hoisin sauce | salsa hoisin | sauce hoisin | Hoisinsauce
worcestershire   | p   | Worcestershire sauce | salsa Worcestershire | sauce Worcestershire | Worcestersauce
chilli-sauce     | p   | chilli sauce | salsa picante | sauce piquante | Chilisauce
sambal           | p   | sambal oelek | sambal oelek | sambal oelek | Sambal Oelek
harissa          | p   | harissa | harissa | harissa | Harissa
chilli-oil       | p   | chilli oil | aceite de chile | huile pimentée | Chiliöl
sesame-oil       | p   | sesame oil | aceite de sésamo | huile de sésame | Sesamöl
mirin            | p   | mirin | mirin | mirin | Mirin
sake             | p   | sake | sake | saké | Sake
shaoxing         | p   | Shaoxing wine | vino de Shaoxing | vin de Shaoxing | Shaoxing-Wein
miso             | p   | miso | miso | miso | Miso
gochujang        | p   | gochujang | gochujang | gochujang | Gochujang
doubanjiang      | p   | doubanjiang | doubanjiang | doubanjiang | Doubanjiang
black-bean-paste | p   | black bean paste | pasta de judía negra | pâte de haricots noirs | schwarze Bohnenpaste
sweet-bean-sauce | p   | sweet bean sauce | salsa de judías dulce | sauce aux haricots sucrée | süße Bohnensauce
kecap-manis      | p   | kecap manis | kecap manis | kecap manis | Kecap Manis
curry-paste      | p   | curry paste | pasta de curry | pâte de curry | Currypaste
thai-chilli-paste| p   | Thai chilli paste | pasta de chile tailandesa | pâte de piment thaïe | thailändische Chilipaste
shrimp-paste     | p   | shrimp paste | pasta de camarón | pâte de crevettes | Garnelenpaste
tamarind         | p   | tamarind paste | pasta de tamarindo | pâte de tamarin | Tamarindenpaste
tahini           | p   | tahini | tahini | tahini | Tahin
sesame-paste     | p   | sesame paste | pasta de sésamo | pâte de sésame | Sesampaste
peanut-butter    | p   | peanut butter | mantequilla de cacahuete | beurre de cacahuète | Erdnussbutter
pomegranate-molasses | p | pomegranate molasses | melaza de granada | mélasse de grenade | Granatapfelsirup
red-pepper-paste | p   | red pepper paste | pasta de pimiento rojo | pâte de poivron | Paprikapaste
aji-paste        | p   | ají paste | pasta de ají | pâte d’ají | Ají-Paste
chipotle         | p   | chipotle | chipotle | chipotle | Chipotle
achiote          | p   | achiote paste | pasta de achiote | pâte de rocou | Achiote-Paste
salsa            | p   | salsa | salsa | salsa | Salsa
dashi            | p   | dashi | dashi | dashi | Dashi
kombu            | p   | kombu | alga kombu | algue kombu | Kombu-Alge
nori             | p   | nori | alga nori | algue nori | Nori-Algen

saffron          | p   | saffron | azafrán | safran | Safran
sichuan-pepper   | p   | Sichuan pepper | pimienta de Sichuan | poivre du Sichuan | Sichuanpfeffer
star-anise       | p   | star anise | anís estrellado | anis étoilé | Sternanis
sumac            | p   | sumac | zumaque | sumac | Sumach
aleppo-pepper    | p   | Aleppo pepper | pimienta de Alepo | piment d’Alep | Aleppo-Pfeffer
zaatar           | p   | za’atar | zaatar | zaatar | Zatar
ras-el-hanout    | p   | ras el hanout | ras el hanout | ras el hanout | Ras el Hanout
five-spice       | p   | five-spice powder | cinco especias chinas | cinq-épices | Fünf-Gewürze-Pulver
berbere          | p   | berbere | berbere | berbéré | Berbere
juniper          | p   | juniper berries | bayas de enebro | baies de genièvre | Wacholderbeeren
barberries       | p   | barberries | agracejos | épine-vinette | Berberitzen

peanuts          | p   | peanuts | cacahuetes | cacahuètes | Erdnüsse
almonds          | p   | almonds | almendras | amandes | Mandeln
ground-almonds   | p   | ground almonds | almendra molida | poudre d’amandes | gemahlene Mandeln
walnuts          | p   | walnuts | nueces | noix | Walnüsse
cashews          | p   | cashews | anacardos | noix de cajou | Cashewkerne
pistachios       | p   | pistachios | pistachos | pistaches | Pistazien
hazelnuts        | p   | hazelnuts | avellanas | noisettes | Haselnüsse
pecans           | p   | pecans | nueces pecanas | noix de pécan | Pekannüsse
chestnuts        | p   | chestnuts | castañas | châtaignes | Maronen
pine-nuts        | p   | pine nuts | piñones | pignons de pin | Pinienkerne
sesame-seeds     | p   | sesame seeds | semillas de sésamo | graines de sésame | Sesam
pumpkin-seeds    | p   | pumpkin seeds | pipas de calabaza | graines de courge | Kürbiskerne
poppy-seeds      | p   | poppy seeds | semillas de amapola | graines de pavot | Mohn
chia-seeds       | p   | chia seeds | semillas de chía | graines de chia | Chiasamen
raisins          | p   | raisins | pasas | raisins secs | Rosinen
prunes           | p   | prunes | ciruelas pasas | pruneaux | Backpflaumen
dates            | p   | dates | dátiles | dattes | Datteln
dried-apricots   | p   | dried apricots | orejones | abricots secs | getrocknete Aprikosen
crispy-onions    | p   | crispy fried shallots | cebolla frita crujiente | oignons frits | Röstzwiebeln
pork-rinds       | p   | pork scratchings | chicharrones | grattons de porc | Schweinekrusten
chocolate        | p   | dark chocolate | chocolate negro | chocolat noir | Zartbitterschokolade
cocoa            | p   | cocoa | cacao | cacao | Kakao
coffee           | p   | coffee | café | café | Kaffee
ladyfingers      | p   | ladyfingers | bizcochos de soletilla | biscuits à la cuillère | Löffelbiskuits
gingerbread      | p   | gingerbread | pan de jengibre | pain d’épices | Lebkuchen
biscuits         | p   | biscuits | galletas | biscuits | Kekse
gelatine         | p   | gelatine | gelatina | gélatine | Gelatine
jam              | p   | jam | mermelada | confiture | Marmelade
redcurrant-jelly | p   | redcurrant jelly | jalea de grosella | gelée de groseille | Johannisbeergelee
chutney          | p   | chutney | chutney | chutney | Chutney
maple-syrup      | p   | maple syrup | sirope de arce | sirop d’érable | Ahornsirup
coconut-water    | p   | coconut water | agua de coco | eau de coco | Kokoswasser
white-wine       | p   | white wine | vino blanco | vin blanc | Weißwein
red-wine         | p   | red wine | vino tinto | vin rouge | Rotwein
sherry           | p   | dry sherry | jerez seco | xérès sec | trockener Sherry
rum              | p   | rum | ron | rhum | Rum
spirits          | p   | brandy | brandy | cognac | Weinbrand
vodka            | p   | vodka | vodka | vodka | Wodka
beer             | p   | beer | cerveza | bière | Bier
`;

const KINDS: Record<string, ItemKind> = { s: "staple", f: "fresh", p: "pantry", x: "skip" };

export const items: Map<string, Item> = new Map(
  ITEMS.split("\n")
    .filter((row) => row.includes("|"))
    .map((row) => {
      const [id, flags, ...names] = row.split("|").map((c) => c.trim());
      const name = Object.fromEntries(locales.map((l, i) => [l, names[i]])) as Record<Locale, string>;
      return [id, { id, kind: KINDS[flags[0]], main: flags.includes("m"), single: flags.includes("1"), name }];
    }),
);

/** What people can have at home that is not on the shelves from the start (lib/kitchen/foods.ts). "Game" can be anything. */
export const offShelf: Item[] = [...items.values()].filter((i) => (i.kind === "fresh" || i.kind === "pantry") && !foodOfItem.has(i.id) && i.id !== "game");

/* ---------- Rules ---------- */

type Rule = [RegExp, string];

/** Tried first, on the whole first part of the line, alternatives ("… or …") included. */
const EARLY: Rule[] = [
  [/poblano/, "poblano"],
  [/coconut\b.*\boil\b/, "oil"],
  [/povidla/, "jam"],
  [/pomegranate molasses/, "pomegranate-molasses"],
  [/pomegranate/, "pomegranate"],
  [/juniper/, "juniper"],
  [/allspice|pimento berr/, "allspice"],
  [/barberr|zereshk/, "barberries"],
  [/ya cai|mustard greens/, "ya-cai"],
  [/strawberry jam|berry jam|lingonberry jam|plum jam|\bjams?\b|marmalade|preserves\b/, "jam"],
  [/redcurrant jelly|cranberry sauce/, "redcurrant-jelly"],
  [/cream crackers/, "bread"],
  [/cream of tartar/, "vinegar"],
  [/liver p[aâ]t[eé]|p[aâ]t[eé]\b/, "liver-pate"],
  [/tortilla chips|nachos/, "tortilla-chips"],
  [/smoked haddock/, "smoked-haddock"],
  [/smoked salmon/, "smoked-salmon"],
  [/poha|flattened rice/, "poha"],
  [/fish heads|fish bones/, "fish-bones"],
  [/english muffins|crumpet/, "muffins"],
  [/maize flour|cornmeal|masarepa|masa harina|arepa flour/, "cornmeal"],
  [/sweet bean sauce/, "sweet-bean-sauce"],
  [/\boats\b|oatmeal/, "oats"],
  [/pandan/, "pandan"],
  [/optional|^serving suggestion/, "optional"],
  [/reserved (marinade|cooking|pasta)|food colou?ring|pickling liquid/, "optional"],
  [/condensed milk/, "condensed-milk"],
  [/evaporated milk/, "evaporated-milk"],
  [/dulce de leche/, "dulce-de-leche"],
  [/savoiardi|ladyfinger|sponge finger/, "ladyfingers"],
  [/espresso|\bcoffee\b/, "coffee"],
  [/gingerbread|printen|speculaas/, "gingerbread"],
  [/^(chicken|beef|lamb|prawn|fish|veal|seafood|vegetable|hot|gluten free)[a-z ]*(stock|broth)/, "stock"],
  [/coconut water/, "coconut-water"],
  [/dashi or water|or sparkling water|^(sparkling |soda )?water(?! spinach| chestnut)|^(cold|warm|hot|ice cold|iced|lukewarm|boiling|sparkling|soda|tap) water(?! prawn)|^ice( cubes?)?$/, "water"],
  [/chicken fat or|duck fat|goose fat/, "oil"],
  [/annatto seeds.*paprika/, "paprika"],
  [/anchov|sprats|ansjovis/, "anchovies"],
  [/shrimp paste|belacan/, "shrimp-paste"],
  [/prawn|shrimp/, "prawns"],
  [/water spinach/, "spinach"],
  [/puff pastry|shortcrust/, "pastry"],
  [/empanada discs/, "pastry-rounds"],
  [/filo|phyllo/, "filo"],
  [/wonton|gyoza|dumpling wrappers/, "wonton"],
  [/baguette to serve/, "baguette"],
  [/crispy fried (shallots|onions)/, "crispy-onions"],
  [/pickled (red )?ginger|beni shoga/, "pickled-ginger"],
  [/preserved lemon/, "preserved-lemon"],
  [/candied .*peel|mixed peel/, "candied-peel"],
  [/pickled jalape|jalape.*(jar|pickled)/, "pickled-jalapeno"],
  [/pickled (chill|turnip|vegetable)/, "pickles"],
  [/roasted chilli paste|nam prik pao/, "thai-chilli-paste"],
  [/sambal/, "sambal"],
  [/harissa/, "harissa"],
  [/chilli paste or sriracha|chilli sauce|chilli crisp/, "chilli-sauce"],
  [/red pepper paste|biber sal/, "red-pepper-paste"],
  [/pork scratchings|chicharr/, "pork-rinds"],
  [/horseradish/, "horseradish"],
  [/edamame/, "edamame"],
  [/tamarind/, "tamarind"],
  [/tortilla|tostada/, "tortillas"],
  [/lettuce leaves and kimchi/, "lettuce"],
  [/smoked (pork )?sausage|kielbasa|lap cheong|chinese sausage/, "smoked-sausage"],
  [/chorizo/, "chorizo"],
  [/star anise/, "star-anise"],
  [/pul biber|aleppo/, "aleppo-pepper"],
  [/ras el hanout/, "ras-el-hanout"],
  [/five.spice/, "five-spice"],
  [/za.?atar/, "zaatar"],
  [/asafoetida/, "garlic-powder"],
  [/whole (sea bream|sea bass|fish|snapper|trout)/, "whole-fish"],
  [/lamb mince|(minced|ground) lamb/, "lamb-mince"],
  [/pork mince|(minced|ground) pork/, "pork-mince"],
  [/beef mince|(minced|ground) (beef|meat)/, "beef-mince"],
  [/(chicken|turkey) mince|(minced|ground) (chicken|turkey)/, "chicken-mince"],
  [/whole chicken/, "whole-chicken"],
  [/chicken breast|chicken fillet/, "chicken-breast"],
  [/chicken.*(thigh|drumstick|leg|piece)|bone.in or boneless chicken/, "chicken-thighs"],
  [/chicken wing/, "chicken-wings"],
  [/kidney bean/, "kidney-beans"],
  [/black bean(?!.*(paste|sauce|ferment))/, "black-beans"],
  [/(cannellini|butter|white|haricot|giant|borlotti|lima|navy) beans|gigantes/, "white-beans"],
  [/dried (broad|fava) beans/, "fava-beans"],
  [/(broad|fava) beans/, "broad-beans"],
  [/pinto beans|refried beans/, "pinto-beans"],
  [/risotto rice|arborio(?!.*pudding)|carnaroli/, "risotto-rice"],
  [/bomba|paella rice/, "paella-rice"],
  [/sushi rice/, "sushi-rice"],
  [/(sticky|glutinous) rice/, "sticky-rice"],
  [/(short grain|pudding) .*rice|rice.*short grain/, "short-rice"],
  [/rice cake|tteok/, "rice-cakes"],
  [/rice paper/, "rice-paper"],
];

/** Tried in this order on shorter and shorter parts of the line, so specific words come before general ones. */
const RULES: Rule[] = [
  [/sumac/, "sumac"],
  [/\bextract\b/, "vanilla"],
  [/sweet potato (glass )?noodle|dangmyeon|glass noodle|cellophane noodle/, "glass-noodles"],
  [/sweet potato/, "sweet-potatoes"],
  [/potato starch/, "starch"],
  [/potato/, "potatoes"],
  [/cauliflower/, "cauliflower"],
  [/rice flour/, "rice-flour"],
  [/chickpea flour|gram flour|besan/, "chickpea-flour"],
  [/tapioca/, "tapioca"],
  [/cassava flour|farinha|manioc flour/, "farofa"],
  [/soda water|sparkling water|\bwater\b|ice cubes?$/, "water"],
  [/kombu/, "kombu"],
  [/dashi|bonito|katsuobushi/, "dashi"],
  [/salt cod|bacalao|bacalhau/, "salt-cod"],
  [/fish sauce/, "fish-sauce"],
  [/oyster sauce/, "oyster-sauce"],
  [/hoisin/, "hoisin"],
  [/gochujang/, "gochujang"],
  [/doubanjiang|chilli bean (paste|sauce)/, "doubanjiang"],
  [/chunjang|black bean paste/, "black-bean-paste"],
  [/kecap manis|sweet soy/, "kecap-manis"],
  [/soy sauce|tamari\b/, "soy-sauce"],
  [/worcestershire/, "worcestershire"],
  [/curry paste|laksa paste/, "curry-paste"],
  [/sriracha|hot sauce|hot pepper sauce|tabasco|piri piri sauce/, "chilli-sauce"],
  [/chipotle/, "chipotle"],
  [/achiote|annatto/, "achiote"],
  [/aj[ií] (panca|amarillo)/, "aji-paste"],
  [/miso/, "miso"],
  [/vinegar/, "vinegar"],
  [/mirin/, "mirin"],
  [/\bsake\b/, "sake"],
  [/shaoxing|rice wine/, "shaoxing"],
  [/sichuan pepper/, "sichuan-pepper"],
  [/berbere/, "berbere"],
  [/garam masala|pav bhaji masala/, "garam-masala"],
  [/saffron/, "saffron"],
  [/sesame oil/, "sesame-oil"],
  [/chill?i oil/, "chilli-oil"],
  [/(stock|broth|bouillon)/, "stock"],
  [/\boil\b(?!.*(anchov|tuna|sardine|sun.dried))/, "oil"],
  [/black pepper|white pepper|ground pepper|peppercorn/, "pepper"],
  [/\bsalt\b(?!.*(anchov|cod|pork))/, "salt"],
  [/coconut milk|coconut cream/, "coconut-milk"],
  [/coconut/, "desiccated-coconut"],
  [/vanilla/, "vanilla"],
  [/peanut butter/, "peanut-butter"],
  [/sesame paste/, "sesame-paste"],
  [/tahini/, "tahini"],
  [/sesame/, "sesame-seeds"],
  [/peanut/, "peanuts"],
  [/pine nut/, "pine-nuts"],
  [/ground almond|almond flour|almond meal/, "ground-almonds"],
  [/almond/, "almonds"],
  [/walnut/, "walnuts"],
  [/cashew/, "cashews"],
  [/pistachio/, "pistachios"],
  [/hazelnut/, "hazelnuts"],
  [/pecan/, "pecans"],
  [/chestnuts(?! mushroom)/, "chestnuts"],
  [/pumpkin seed|pepita/, "pumpkin-seeds"],
  [/poppy seed/, "poppy-seeds"],
  [/chia seed/, "chia-seeds"],
  [/(self.raising|plain|all.purpose|bread|wheat|strong|00|wholemeal|buckwheat|rye|spelt) ?.*flour|^flour/, "flour"],
  [/cornflour|cornstarch/, "starch"],
  [/semolina/, "semolina"],
  [/baking powder|bicarbonate|baking soda/, "baking-powder"],
  [/yeast/, "yeast"],
  [/maple syrup/, "maple-syrup"],
  [/syrup|treacle|molasses/, "syrup"],
  [/sugar/, "sugar"],
  [/honey/, "honey"],
  [/cumin/, "cumin"],
  [/ground coriander|coriander seed/, "ground-coriander"],
  [/turmeric/, "turmeric"],
  [/paprika/, "paprika"],
  [/cinnamon|cassia/, "cinnamon"],
  [/fresh oregano/, "fresh-oregano"],
  [/oregano|marjoram/, "oregano"],
  [/bay lea/, "bay"],
  [/curry powder/, "curry-powder"],
  [/cayenne|chill?i flakes|chill?i powder|gochugaru|dried .*chill?i|chill?i.*dried|(guajillo|ancho|arbol|pasilla) chill/, "dried-chilli"],
  [/cardamom/, "cardamom"],
  [/(ground |whole |^)cloves?\b(?!.*garlic)/, "cloves"],
  [/nutmeg|\bmace\b/, "nutmeg"],
  [/mixed spice|baharat/, "allspice"],
  [/mustard seed/, "mustard-seeds"],
  [/fennel seed/, "fennel-seeds"],
  [/caraway/, "caraway"],
  [/fenugreek/, "fenugreek"],
  [/garlic powder|onion powder|celery salt/, "garlic-powder"],
  [/ground ginger/, "ground-ginger"],
  [/mustard/, "mustard"],
  [/ketchup/, "ketchup"],
  [/mayonnaise/, "mayonnaise"],
  [/dried (thyme|mint|rosemary|dill|herbs|parsley|basil|sage|tarragon)|herbes de provence|italian seasoning/, "dried-herbs"],

  [/sour cream|soured cream|cr[eè]me fra[iî]che|crema\b|clotted cream/, "sour-cream"],
  [/cream cheese/, "cream-cheese"],
  [/ricotta salata/, "pecorino"],
  [/ricotta|cottage cheese/, "ricotta"],
  [/mascarpone/, "mascarpone"],
  [/quark|tvorog|farmer cheese/, "quark"],
  [/buttermilk|kefir/, "buttermilk"],
  [/yogh?urt|kashk|labneh/, "yoghurt"],
  [/pecorino/, "pecorino"],
  [/parmesan|parmigiano|grana padano|italian style.*cheese|hard italian|kefalotyri|graviera/, "parmesan"],
  [/mozzarella/, "mozzarella"],
  [/provolone/, "provolone"],
  [/feta/, "feta"],
  [/queso fresco|queso de mano|queso blanco|fresh (white )?cheese/, "fresh-cheese"],
  [/cotija/, "cotija"],
  [/halloumi/, "halloumi"],
  [/paneer/, "paneer"],
  [/goat.?s? cheese|ch[eè]vre/, "goat-cheese"],
  [/blue cheese|gorgonzola|roquefort|stilton/, "blue-cheese"],
  [/gruy[eè]re|comt[eé]/, "gruyere"],
  [/emmental|bergk/, "emmental"],
  [/gouda|edam/, "gouda"],
  [/cheddar|oaxaca|monterey|melting cheese/, "cheddar"],
  [/\bcheese\b|raclette|brie\b|camembert|manchego/, "cheese"],
  [/ice cream/, "ice-cream"],
  [/double cream|single cream|whipping cream|whipped cream|heavy cream|cooking cream|\bcream\b(?!.*(tartar|sherry))/, "cream"],
  [/\bmilk\b/, "milk"],
  [/\bbutter\b(?! beans)(?! lettuce)|ghee|margarine/, "butter"],
  [/\beggs?\b(?! (?:noodle|pasta|fettuccine|tagliatelle|pappardelle))/, "eggs"],

  [/turkey/, "turkey"],
  [/duck/, "duck"],
  [/chicken/, "chicken"],
  [/mince\b|minced meat/, "mince"],
  [/sausage|merguez|frankfurter|bratwurst/, "sausages"],
  [/bacon|pancetta|guanciale|lardons|speck/, "bacon"],
  [/\bham\b|prosciutto/, "ham"],
  [/\blard\b/, "lard"],
  [/veal/, "veal"],
  [/lamb|mutton|goat(?!.*cheese)/, "lamb"],
  [/pork/, "pork"],
  [/beef (chuck|shin|brisket|cheek|topside|short rib|marrow)|braising steak|stewing|oxtail|brisket|short rib|\bchuck\b/, "beef-stewing"],
  [/sirloin|ribeye|rib.eye|flank|skirt|rump|fillet steak|beef fillet|tenderloin(?!.*pork)|(?<!fish |tuna |salmon |hake |cod |swordfish |cauliflower |cabbage )\bsteaks?\b/, "beef-steak"],
  [/beef/, "beef"],
  [/venison|reindeer|rabbit|wild boar|\bgame\b/, "game"],
  [/salmon/, "salmon"],
  [/mussel/, "mussels"],
  [/clam|cockle/, "clams"],
  [/squid|calamari|cuttlefish/, "squid"],
  [/octopus/, "octopus"],
  [/\bcrab/, "crab"],
  [/scallop/, "scallops"],
  [/lobster|langoustine|crayfish/, "lobster"],
  [/mackerel/, "mackerel"],
  [/sardine/, "sardines"],
  [/trout(?! roe)/, "trout"],
  [/tuna|\bahi\b|swordfish/, "tuna"],
  [/herring/, "herring"],
  [/\broe\b|caviar/, "roe"],
  [/\bcod\b|haddock|white fish|sea bass|sea bream|hake|monkfish|halibut|snapper|\bsole\b|plaice|pollock|tilapia|catfish|pangasius|grouper|gurnard|fish (fillet|steak|cutlet)|^fish\b|firm fish|perch|pike/, "white-fish"],
  [/tempeh/, "tempeh"],
  [/tofu/, "tofu"],

  [/garlic chives/, "chives"],
  [/garlic/, "garlic"],
  [/spring onion|scallion/, "spring-onions"],
  [/shallot/, "shallots"],
  [/\bonions?\b/, "onions"],
  [/leek/, "leeks"],
  [/galangal/, "galangal"],
  [/ginger/, "ginger"],
  [/lemongrass/, "lemongrass"],
  [/lime lea/, "lime-leaves"],
  [/curry lea/, "curry-leaves"],
  [/coriander|cilantro/, "coriander"],
  [/parsley/, "parsley"],
  [/\bmint\b/, "mint"],
  [/\bdill\b/, "dill"],
  [/thai basil|holy basil/, "thai-basil"],
  [/basil/, "basil"],
  [/thyme|bouquet garni/, "thyme"],
  [/rosemary/, "rosemary"],
  [/chives/, "chives"],
  [/tarragon/, "tarragon"],
  [/\bsage\b/, "sage"],
  [/lemon/, "lemons"],
  [/\blimes?\b|calamansi/, "limes"],
  [/orange|clementine|mandarin|tangerine/, "oranges"],
  [/pineapple/, "pineapple"],
  [/mango/, "mango"],
  [/papaya|chayote/, "green-papaya"],
  [/\bpears?\b|nashi|jicama/, "pears"],
  [/\bapples?\b/, "apples"],
  [/plantain/, "plantains"],
  [/banana lea/, "pandan"],
  [/banana/, "bananas"],
  [/kiwi/, "kiwi"],
  [/passion ?fruit/, "passion-fruit"],
  [/cherry tomato/, "tomatoes"],
  [/cherr(y|ies)/, "cherries"],
  [/blueberr/, "blueberries"],
  [/strawberr/, "strawberries"],
  [/raspberr/, "raspberries"],
  [/berries|berry/, "berries"],
  [/peach|nectarine/, "peaches"],
  [/\bplums?\b(?! tom)/, "plums"],
  [/dried apricot/, "dried-apricots"],
  [/apricot/, "peaches"],
  [/\bgrapes?\b/, "grapes"],
  [/melon/, "melon"],
  [/\bfigs?\b/, "figs"],
  [/rhubarb/, "rhubarb"],
  [/tomatillo/, "tomatillos"],
  [/turkish peppers|(red|green|yellow|bell|romano|sweet|pointed|orange) peppers?\b|bell pepper/, "peppers"],
  [/chill?i(es|s)?\b|jalape|serrano|scotch bonnet|habanero|bird.s eye/, "fresh-chilli"],
  [/tomato (pur|paste)|concentrated tomato/, "tomato-paste"],
  [/(chopped|crushed|tinned|canned|whole|peeled|plum|san marzano).*tomatoes.*(can|tin)|passata|tinned tomatoes|canned tomatoes|tin (crushed|chopped)|tomato sauce|whole peeled tomatoes|chopped tomatoes \(/, "canned-tomatoes"],
  [/sun.dried tomato/, "sun-dried-tomato"],
  [/tomato/, "tomatoes"],
  [/carrot/, "carrots"],
  [/celeriac/, "celeriac"],
  [/celery/, "celery"],
  [/parsnip/, "parsnips"],
  [/swede\b|rutabaga/, "swede"],
  [/turnip|kohlrabi/, "turnips"],
  [/beetroot|beets?\b/, "beetroot"],
  [/daikon|mooli|korean radish/, "daikon"],
  [/radish/, "radishes"],
  [/cucumber/, "cucumber"],
  [/aubergine|eggplant/, "aubergines"],
  [/courgette|zucchini/, "courgettes"],
  [/squash|pumpkin/, "squash"],
  [/porcini/, "porcini"],
  [/shiitake/, "shiitake"],
  [/mushroom/, "mushrooms"],
  [/spinach/, "spinach"],
  [/pak choi|bok choy|gai lan|chinese broccoli|steamed greens|choy sum/, "pak-choi"],
  [/broccoli/, "broccoli"],
  [/cavolo nero|\bkale\b|collard/, "kale"],
  [/chard/, "chard"],
  [/brussels sprout/, "brussels-sprouts"],
  [/sauerkraut/, "sauerkraut"],
  [/kimchi/, "kimchi"],
  [/red cabbage/, "red-cabbage"],
  [/napa cabbage|chinese cabbage|chinese leaf/, "napa-cabbage"],
  [/savoy cabbage/, "savoy-cabbage"],
  [/white cabbage/, "white-cabbage"],
  [/cabbage/, "cabbage"],
  [/bean ?sprouts/, "bean-sprouts"],
  [/green beans|long beans|runner beans/, "green-beans"],
  [/split (green |yellow )?peas/, "split-peas"],
  [/\bpeas\b|petits pois|mangetout/, "peas"],
  [/fennel/, "fennel"],
  [/asparagus/, "asparagus"],
  [/artichoke/, "artichokes"],
  [/avocado/, "avocado"],
  [/okra/, "okra"],
  [/corn cobs?|sweetcorn|corn kernels|\bcorn\b(?!.*(flour|starch|husk))/, "sweetcorn"],
  [/rocket|arugula|watercress/, "rocket"],
  [/little gem|lettuce|salad leaves/, "lettuce"],
  [/fresh herbs|microherbs/, "fresh-herbs"],

  [/chickpea/, "chickpeas"],
  [/urad|moong|chana dal/, "dal"],
  [/red lentil|masoor/, "red-lentils"],
  [/lentil|\bdal\b|toor/, "lentils"],
  [/beans?\b/, "beans"],
  [/hominy|pozole/, "hominy"],
  [/grits|polenta/, "polenta"],
  [/couscous/, "couscous"],
  [/bulgur|freekeh/, "bulgur"],
  [/quinoa/, "quinoa"],
  [/barley/, "barley"],
  [/rice noodle|vermicelli|rice stick/, "rice-noodles"],
  [/egg noodle/, "egg-noodles"],
  [/udon/, "udon"],
  [/ramen/, "ramen"],
  [/noodle|soba|reshteh/, "noodles"],
  [/\brice\b/, "rice"],
  [/spaghetti|tonnarelli/, "spaghetti"],
  [/lasagne|lasagna/, "lasagne-sheets"],
  [/gnocchi/, "gnocchi"],
  [/penne|rigatoni|linguine|tagliatelle|fettuccine|bucatini|pasta|macaroni|orecchiette|trofie|ziti|ditalini|busiate|orzo|tortellini|paccheri|cavatappi|farfalle|fusilli|pappardelle|ravioli|conchiglie|casarecce|cavatelli|mafald|bigoli|pici/, "pasta"],
  [/corn husk/, "pandan"],
  [/breadcrumbs|panko/, "breadcrumbs"],
  [/\bnaan|roti\b/, "naan"],
  [/pitt?a\b/, "pitta"],
  [/flatbread|lavash/, "flatbread"],
  [/baguette|ciabatta/, "baguette"],
  [/rolls|\bbuns?\b|bagel/, "rolls"],
  [/bread|sourdough|brioche|challah/, "bread"],
  [/olives/, "olives"],
  [/capers/, "capers"],
  [/gherkin|cornichon/, "gherkins"],
  [/tartare/, "tartare-sauce"],
  [/pickle/, "pickles"],
  [/raisin|sultana|currant/, "raisins"],
  [/prune/, "prunes"],
  [/\bdates?\b/, "dates"],
  [/white wine|vermouth/, "white-wine"],
  [/red wine|marsala|\bport\b|madeira/, "red-wine"],
  [/sherry/, "sherry"],
  [/\brum\b/, "rum"],
  [/vodka|aquavit|\bgin\b|ouzo/, "vodka"],
  [/cognac|brandy|whisk/, "spirits"],
  [/\bbeer\b|lager|\bale\b|stout|guinness/, "beer"],
  [/nori|seaweed|wakame/, "nori"],
  [/cassava|yuca/, "cassava"],
  [/chutney/, "chutney"],
  [/salsa/, "salsa"],
  [/cocoa/, "cocoa"],
  [/chocolate/, "chocolate"],
  [/gelatine?/, "gelatine"],
  [/biscuit|cookie|cracker/, "biscuits"],
];

/** Words that say how something is cut or sold, not what it is. */
const NOT_A_NAME = new Set([
  "boneless", "skinless", "bone in", "bone-in", "skin on", "skin-on", "salt", "small", "large", "medium", "sweet", "soft", "fresh",
  "raw", "cooked", "dried", "thick", "sturdy", "ripe", "firm", "good quality", "centre cut", "finely shredded",
]);

const squeeze = (s: string) => s.replace(/\s+/g, " ").trim();

const known = new Map<string, string | null>();

/** The register's item for an English ingredient line, or null when no rule knows it. */
export function itemFor(line: string): string | null {
  const cached = known.get(line);
  if (cached !== undefined) return cached;
  const found = find(line);
  if (known.size > 20_000) known.clear();
  known.set(line, found);
  return found;
}

function find(line: string): string | null {
  const full = line.toLowerCase();
  if (full.includes("optional")) return "optional";
  const plain = full.replace(/\([^)]*\)/g, " ");
  let head = plain.split(",")[0].trim();
  if (head !== "salt" && (NOT_A_NAME.has(head) || head.length < 3)) head = plain.replace(/,/g, " ");
  head = squeeze(head);

  // "Chopped tomatoes (400 g)" are canned, "ripe tomatoes, chopped" are not.
  if (
    /tomato/.test(head) &&
    !/pur[eé]e|paste|sun.dried|cherry|ripe|cucumber|ketchup|tomato juice/.test(full) &&
    /\b(400|800) ?g|\bcans?\b|\btins?\b|tinned|canned|san marzano|passata|chopped tomatoes$|crushed/.test(full)
  ) {
    return "canned-tomatoes";
  }
  for (const [re, id] of EARLY) if (re.test(head)) return id;
  const beforeOr = head.replace(/\s+or\s+.*$/, "");
  for (const text of [beforeOr, head, squeeze(plain), full]) {
    for (const [re, id] of RULES) if (re.test(text)) return id;
  }
  return null;
}
