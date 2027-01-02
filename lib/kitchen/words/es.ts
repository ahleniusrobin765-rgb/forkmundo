import type { WordList } from "../words";

/** What people call things in Spanish, in Spain and in Latin America. How a row is read: see ../words.ts. */
export const list: WordList = {
  rows: `
chicken        | pechuga, pechuga de pollo, muslo de pollo, contramuslo, contramuslo de pollo, alita, ala de pollo, filete de pollo, pollo asado, pollo entero, carne de pollo, poyo
mince          | carne molida, carne picada, carne picada de ternera, carne picada de cerdo, carne picada mixta, carne molida de res, carne molida de cerdo, carne para hamburguesas, ternera picada, cerdo picado, pollo picado, picadillo
beef           | ternera, carne de ternera, res, carne de res, vaca, carne de vaca, buey, filete de ternera, filete de res, bistec, bistec de res, bife, entrecot, chuletón, solomillo de ternera, lomo de res, carne para guisar, rosbif, arrachera, asado de tira
pork           | cerdo, carne de cerdo, lomo, lomo de cerdo, chuleta, chuleta de cerdo, costilla, costilla de cerdo, solomillo de cerdo, filete de cerdo, secreto, paleta de cerdo, puerco, carne de puerco, chancho, lechón, magro
bacon          | panceta, bacon, beicon, tocino, tocineta, taquitos de bacon
sausage        | salchicha, chorizo, longaniza, butifarra, salchicha fresca, salchicha de pollo, salchicha de pavo, salchicha de cerdo, frankfurt, chistorra, perrito caliente
lamb           | cordero, carne de cordero, chuleta de cordero, chuletilla de cordero, pierna de cordero, paletilla de cordero, borrego
fish           | pescado, pescado blanco, filete de pescado, merluza, filete de merluza, bacalao, bacalao fresco, lubina, dorada, lenguado, rape, tilapia, corvina, pescadilla, rodaballo, gallo de mar, mero, panga, abadejo
salmon         | salmón, filete de salmón, lomo de salmón
prawns         | gamba, langostino, camarón, gambón, quisquilla
tofu           | tofu ahumado
eggs           | huevo, huevo duro, huevo cocido, clara de huevo, yema de huevo, blanquillo, docena de huevos
milk           | leche, leche entera, leche desnatada, leche semidesnatada, leche descremada, leche fresca
cream          | nata, nata líquida, nata para cocinar, nata para montar, nata montada, crema, crema de leche, crema para batir
yoghurt        | yogur, yogurt, yogur natural, yogur griego, yogures, kéfir
sourcream      | nata agria, crema agria, crema ácida, creme fraiche
cheese         | queso, queso rallado, queso en lonchas, loncha de queso, queso manchego, manchego, queso curado, queso semicurado, queso tierno, queso gouda, queso cheddar, queso edam, edam, queso emmental, queso mozzarella, queso oaxaca, queso chihuahua, queso gruyere, mozarela, brie, camembert, havarti, queso de barra, burrata
parmesan       | parmesano, queso parmesano, parmigiano, grana padano, queso pecorino
feta           | queso feta
onion          | cebolla, cebolla roja, cebolla morada, cebolla blanca, cebolla dulce, chalota, chalote, escalonia
garlic         | ajo, diente de ajo, cabeza de ajo, ajo picado
tomato         | tomate, tomate cherry, tomatito, tomate pera, tomate en rama, tomate maduro, jitomate
potato         | patata, papa, patata nueva
carrot         | zanahoria, zanahoria baby
pepper         | pimiento, pimiento rojo, pimiento verde, pimiento amarillo, pimiento morrón, pimiento asado, pimiento del piquillo, morrón, chile morrón, chile dulce
springonion    | cebolleta, cebollín, cebollita de cambray, cebolla cambray, cebolla de verdeo, cebolla larga, cebollita china, cebolla china, cebolla verde, cebolla tierna
chilli         | chile, chile fresco, ají, guindilla, jalapeño, chile jalapeño, chile serrano, chile habanero, habanero, chile rojo, chile verde
cabbage        | repollo, col, berza, col blanca, col lombarda, lombarda, repollo morado, repollo verde, col de Milán, col picuda
aubergine      | berenjena
mushroom       | champiñón, champiñones, seta, hongo, portobello, setas de ostra, gírgola, níscalo, shiitake
spinach        | espinaca, espinaca baby
courgette      | calabacín, calabacines, calabacita, zapallito, zapallo italiano, zucchini
cucumber       | pepino
celery         | apio, rama de apio
lettuce        | lechuga, lechuga iceberg, lechuga romana, cogollo, cogollos de tudela, ensalada, bolsa de ensalada, ensalada verde, canónigo, hoja de lechuga, mezclum
greenbeans     | judía verde, habichuela verde, ejote, vainita, chaucha, poroto verde, alubia verde
avocado        | aguacate, palta
broccoli       | brócoli, brécol, bimi
corn           | maíz, maíz dulce, mazorca, mazorca de maíz, elote, choclo, lata de maíz, maicitos
lemon          | limón, zumo de limón, jugo de limón
lime           | lima, limón verde, zumo de lima, jugo de lima
ginger         | jengibre, jengibre fresco, raíz de jengibre, kion
coriander      | cilantro, cilantro fresco, culantro
parsley        | perejil, perejil fresco
basil          | albahaca, albahaca fresca
dill           | eneldo, eneldo fresco
thyme          | tomillo, tomillo fresco
mint           | menta, menta fresca, hierbabuena, yerbabuena
orange         | naranja, mandarina, clementina
rice           | arroz, arroz blanco, arroz integral, arroz basmati, arroz jazmín, arroz largo, arroz redondo, arroz cocido
pasta          | macarrón, macarrones, espagueti, espaguetis, tallarines, penne, fusilli, farfalle, tagliatelle, tirabuzones, hélices, plumas, lacitos, caracolas, pasta seca, pasta fresca, pasta corta, pasta larga, orzo, ravioli, raviolis, tortellini
noodles        | fideo, fideos, fideos chinos, fideos de arroz, fideos ramen, ramen, udon, soba, noodles, fideos instantáneos, fideos de huevo
bread          | pan, barra de pan, pan de molde, pan integral, pan tostado, pan de hamburguesa, pan de perrito, baguette, panecillo, hogaza, bolillo, telera, chapata, tostada, bollo de pan
tins           | tomate en lata, lata de tomate, bote de tomate, tomate triturado, tomate natural triturado, tomate en conserva, tomate enlatado, tomate troceado, tomate pelado, tomate entero pelado, passata, salsa de tomate, tomate frito, puré de tomate
coconut        | leche de coco, crema de coco, lata de leche de coco
chickpeas      | garbanzo, bote de garbanzos, garbanzos cocidos
lentils        | lenteja, lenteja roja, lenteja pardina
beans          | alubia, alubia roja, alubia blanca, alubia negra, judía, judía blanca, judía roja, judía negra, judía pinta, judión, frijol, frijol negro, frijol rojo, frijol pinto, frijoles refritos, poroto, poroto negro, caraota, habichuela, habichuela roja, fabes, faba
tortillas      | tortilla, tortilla de maíz, tortilla de trigo, tortilla de harina, tortilla mexicana, tortilla para tacos, tortilla integral, wrap, tortita mexicana, fajita
soy            | salsa de soja, salsa de soya, soja, soya, sillao, salsa soja
fishsauce      | salsa de pescado, nam pla, nuoc mam
wine           | vino, vino blanco, vino tinto, vino rosado, botella de vino, vino para cocinar
olives         | aceituna, aceituna negra, aceituna verde, oliva
peanuts        | cacahuete, cacahuate, maní, maníes

turkey         | pavo, pechuga de pavo, filete de pavo, carne de pavo, fiambre de pavo
duck           | pato, pechuga de pato, magret, magret de pato, confit de pato
ham            | jamón, jamón serrano, jamón ibérico, jamón york, jamón cocido, jamón dulce, taquitos de jamón, loncha de jamón
liver-pate     | paté, paté de hígado
smoked-haddock | eglefino ahumado
salt-cod       | bacalao en salazón, bacalao salado, bacalao desalado
smoked-salmon  | salmón ahumado
tuna           | atún, lata de atún, bonito, atún en lata, atún claro
mackerel       | caballa
sardines       | sardina, lata de sardinas
trout          | trucha
herring        | arenque
mussels        | mejillón, mejillones
clams          | almeja, berberecho
squid          | calamar, anillas de calamar, chipirón, sepia
octopus        | pulpo
crab           | cangrejo, buey de mar
scallops       | vieira, zamburiña
lobster        | bogavante, langosta
anchovies      | anchoa, boquerón, boquerones en vinagre
roe            | huevas, caviar
tempeh         | tempeh
halloumi       | halloumi, queso halloumi
paneer         | paneer, queso paneer
ricotta        | requesón, queso ricotta, ricota
mascarpone     | mascarpone, queso mascarpone
cream-cheese   | queso crema, queso de untar, queso para untar, queso philadelphia, philadelphia
fresh-cheese   | queso fresco, queso blanco, queso de Burgos, queso panela
goat-cheese    | queso de cabra, rulo de cabra
blue-cheese    | queso azul, roquefort, gorgonzola, cabrales
quark          | queso quark, queso batido
buttermilk     | suero de mantequilla, suero de leche, buttermilk
leeks          | puerro, poro
rosemary       | romero
chives         | cebollino
sage           | salvia
tarragon       | estragón
thai-basil     | albahaca tailandesa
fresh-herbs    | hierbas frescas, hierbas aromáticas
sweet-potatoes | boniato, batata, camote, moniato
beetroot       | remolacha, betabel, remolacha cocida
radishes       | rábano, rabanito
daikon         | rábano daikon, rábano blanco, nabo daikon
horseradish    | rábano picante
celeriac       | apionabo, apio nabo
parsnips       | chirivía
turnips        | nabo, colirrábano
swede          | colinabo
cassava        | yuca, mandioca
plantains      | plátano macho, plátano verde
poblano        | chile poblano
tomatillos     | tomatillo, tomate verde, tomate de cáscara
squash         | calabaza, zapallo, auyama, ahuyama, calabaza butternut
kale           | kale, col rizada, berza rizada
chard          | acelga
pak-choi       | pak choi, bok choy, pak choy
napa-cabbage   | col china, repollo chino
cauliflower    | coliflor, arroz de coliflor
brussels-sprouts | coles de Bruselas, col de Bruselas, repollito de Bruselas
bean-sprouts   | brotes de soja, brotes de soya, germinado de soja, soja germinada
peas           | guisante, chícharo, arveja, tirabeque, guisantes congelados
broad-beans    | haba, haba tierna
fennel         | hinojo
asparagus      | espárrago, espárrago verde, espárrago blanco
artichokes     | alcachofa, corazón de alcachofa, alcaucil
okra           | okra, quimbombó
edamame        | edamame
rocket         | rúcula, berro
apples         | manzana
pears          | pera
bananas        | plátano, banana, banano, guineo
pineapple      | piña, ananá
mango          | mango
plums          | ciruela
peaches        | melocotón, melocotones, durazno, nectarina, albaricoque
cherries       | cereza
grapes         | uva
melon          | melón, sandía
figs           | higo
kiwi           | kiwi
passion-fruit  | maracuyá, fruta de la pasión
berries        | frutos rojos, frutos del bosque, mora, frutilla
blueberries    | arándano
strawberries   | fresa
raspberries    | frambuesa
pomegranate    | granada
preserved-lemon | limón encurtido, limón confitado
flatbread      | pan plano
pitta          | pan de pita, pan pita, pita
naan           | pan naan, naan
pastry         | hojaldre, masa de hojaldre, masa quebrada
filo           | pasta filo, masa filo
breadcrumbs    | pan rallado, panko, pan molido
lasagne-sheets | placas de lasaña, láminas de lasaña, lasaña
gnocchi        | ñoqui, ñoquis, gnocchi
tortilla-chips | nacho, totopo
sushi-rice     | arroz para sushi, arroz de sushi
risotto-rice   | arroz para risotto, arroz arborio, arborio
paella-rice    | arroz bomba, arroz para paella
sticky-rice    | arroz glutinoso
rice-flour     | harina de arroz
rice-paper     | papel de arroz, oblea de arroz
couscous       | cuscús, couscous
bulgur         | bulgur, trigo bulgur
quinoa         | quinoa, quinua
barley         | cebada
oats           | avena, copos de avena
polenta        | polenta
cornmeal       | harina de maíz, masa harina
chickpea-flour | harina de garbanzo
split-peas     | guisantes partidos
fava-beans     | habas secas
sun-dried-tomato | tomate seco
coconut-water  | agua de coco
desiccated-coconut | coco rallado
condensed-milk | leche condensada
evaporated-milk | leche evaporada
dulce-de-leche | dulce de leche
capers         | alcaparra
gherkins       | pepinillo, pepinillos en vinagre
pickles        | encurtido
sauerkraut     | chucrut
kimchi         | kimchi
chilli-sauce   | salsa picante, salsa de chile, sriracha, tabasco
chilli-oil     | aceite de chile, aceite picante
sesame-oil     | aceite de sésamo, aceite de ajonjolí
oyster-sauce   | salsa de ostras
hoisin         | salsa hoisin
worcestershire | salsa Worcestershire, salsa Worcester, salsa inglesa, salsa Perrins
curry-paste    | pasta de curry
miso           | miso, pasta de miso
gochujang      | gochujang
tahini         | tahini, tahina, pasta de sésamo
peanut-butter  | mantequilla de cacahuete, crema de cacahuete, mantequilla de maní, crema de cacahuate
almonds        | almendra
ground-almonds | almendra molida, harina de almendra
walnuts        | nuez, nueces
cashews        | anacardo
pistachios     | pistacho
hazelnuts      | avellana
pecans         | nuez pecana, nueces pecanas
chestnuts      | castaña
pine-nuts      | piñón, piñones
sesame-seeds   | semillas de sésamo, sésamo, ajonjolí
pumpkin-seeds  | pipas de calabaza, semillas de calabaza
chia-seeds     | semillas de chía, chía
raisins        | pasa, uva pasa
prunes         | ciruela pasa
dates          | dátil, dátiles
dried-apricots | orejón, orejones, orejones de albaricoque, albaricoque seco
crispy-onions  | cebolla frita, cebolla frita crujiente, cebolla crujiente
chocolate      | chocolate, chocolate negro, tableta de chocolate
cocoa          | cacao, cacao en polvo
coffee         | café
biscuits       | galleta
gelatine       | gelatina
jam            | mermelada, mermelada de fresa, mermelada de melocotón, mermelada de ciruela
ice-cream      | helado de vainilla
beer           | cerveza, lata de cerveza
rum            | ron
lemongrass     | hierba limón, citronela, hierba de limón
lime-leaves    | hoja de lima, hoja de lima kaffir
curry-leaves   | hoja de curry
saffron        | azafrán
tamarind       | tamarindo, pasta de tamarindo

+ | aceite, aceite de oliva, aceite de girasol, aceite vegetal, aceite de oliva virgen extra, pimienta, pimienta negra, pimienta blanca, pimienta molida, pimentón, pimentón dulce, pimentón picante, sal, sal y pimienta, azúcar, azúcar moreno, harina, harina de trigo, mantequilla, margarina, maicena, almidón de maíz, levadura, bicarbonato, vinagre, vinagre de vino, vinagre de arroz, vinagre balsámico, vinagre de manzana, vinagre de jerez
+ | caldo, caldo de pollo, caldo de carne, caldo de verduras, caldo de pescado, cubito de caldo, pastilla de caldo, mostaza, mostaza de Dijon, kétchup, catsup, mayonesa, mahonesa, miel, sirope, concentrado de tomate, pasta de tomate, tomate concentrado, vainilla, extracto de vainilla, especia
+ | hierbas secas, tomillo seco, albahaca seca, perejil seco, eneldo seco, menta seca, cilantro seco, cilantro molido, semillas de cilantro, cilantro en grano, cilantro en polvo, jengibre molido, jengibre en polvo, ajo en polvo, ajo molido, cebolla en polvo, chile seco, chile en polvo, chile molido, copos de chile, guindilla seca, guindilla en copos, cayena, comino, cúrcuma, canela, canela en rama, orégano, laurel, hoja de laurel, curry, curry en polvo, cardamomo, clavo, clavo de olor, nuez moscada, semillas de mostaza, semillas de hinojo, sal de apio, pimienta de Jamaica
- | leche de avena, leche de almendra, leche de soja, leche de soya, leche de arroz, leche de avellana, leche en polvo, bebida de avena, bebida de soja, bebida de almendra, crema de cacao, crema de champiñones, crema de calabaza, crema de verduras, crema de afeitar, crema de manos, crema catalana, aceite de coco, aceite de maíz, coco, jarabe de maíz, palomitas, palomitas de maíz, queso cottage, sin lactosa, sin gluten, sin azúcar, sin sal, sin hueso, sin piel, sin espinas
- | tortilla de patatas, tortilla de papas, tortilla española, tortilla francesa, patatas fritas, papas fritas, patatas bravas, puré de patatas, puré de papas, ensaladilla, ensaladilla rusa, ensalada de pasta, ensalada de patata, ensalada rusa, ensalada de frutas, pan de ajo, té verde, varitas de pescado, palitos de cangrejo, palitos de pescado, rollito de primavera, papel de cocina, tortitas de arroz, tortita de maíz, caza, carne

+              | levadura química, levadura seca, manteca, manteca de cerdo, orégano seco, garam masala, alcaravea, fenogreco
chicken        | alitas de pollo
mince          | carne picada de pollo, carne picada de cordero
beef           | ternera para guisar, ternera blanca
sausage        | salchicha ahumada
fish           | pescado entero
fish-bones     | espinas de pescado
roe            | huevas de pescado
ricotta        | ricotta
cheese         | cheddar, gruyer, emmental, gouda, mozzarella, provolone
cotija         | cotija
parmesan       | pecorino
galangal       | galanga
fresh-oregano  | orégano fresco
pandan         | hojas de pandan
porcini        | boletus secos
green-papaya   | papaya verde
rhubarb        | ruibarbo
candied-peel   | fruta escarchada
muffins        | muffins ingleses
pastry-rounds  | obleas de empanada
wonton         | láminas de wonton
noodles        | fideos de trigo, fideos al huevo, fideos udon, fideos de cristal
rice-cakes     | pasteles de arroz coreanos
rice           | arroz de grano corto
hominy         | maíz pozolero
semolina       | sémola
tapioca        | almidón de tapioca
farofa         | harina de mandioca
poha           | arroz aplanado
dal            | lentejas urad
ya-cai         | ya cai
pickled-jalapeno | jalapeños en vinagre
pickled-ginger | jengibre encurtido
tartare-sauce  | salsa tártara
sambal         | sambal oelek
harissa        | harissa
mirin          | mirin
sake           | sake
shaoxing       | vino de Shaoxing
doubanjiang    | doubanjiang
black-bean-paste | pasta de judía negra
sweet-bean-sauce | salsa de judías dulce
kecap-manis    | kecap manis
thai-chilli-paste | pasta de chile tailandesa
shrimp-paste   | pasta de camarón
sesame-paste   | pasta de sésamo
pomegranate-molasses | melaza de granada
red-pepper-paste | pasta de pimiento rojo
aji-paste      | pasta de ají
chipotle       | chipotle
achiote        | pasta de achiote
salsa          | salsa
dashi          | dashi
kombu          | alga kombu
nori           | alga nori
sichuan-pepper | pimienta de Sichuan
star-anise     | anís estrellado
sumac          | zumaque
aleppo-pepper  | pimienta de Alepo
zaatar         | zaatar
ras-el-hanout  | ras el hanout
five-spice     | cinco especias chinas
berbere        | berbere
juniper        | bayas de enebro
barberries     | agracejos
poppy-seeds    | semillas de amapola
pork-rinds     | chicharrones
ladyfingers    | bizcochos de soletilla
gingerbread    | pan de jengibre
redcurrant-jelly | jalea de grosella
chutney        | chutney
maple-syrup    | sirope de arce
sherry         | jerez seco
spirits        | brandy
vodka          | vodka
`,
  before: `zumo de, jugo de, sopa de, batido de, licuado de, licor de, tarta de, pastel de, bizcocho de, helado de, sorbete de, yogur de, mermelada de, compota de, infusión de, té de, chips de, refresco de, agua de, harina de, aceite de, vinagre de, sabor a, con sabor a, galletas de, croquetas de, empanada de, empanadilla de, semillas de, pipas de, alergia a, alergia al`,
  after: `en polvo, molido, molida, vegano, vegana, veganos, veganas, vegetariano, vegetariana, vegetarianos, vegetarianas, vegetal`,
  no: `no, sin, ni, tampoco, excepto, salvo, menos, nada de, falta, faltan, se acabó, se acabaron, se me acabó, se nos acabó, ningún, ninguna`,
  between: `tengo, tenemos, tiene, hay, queda, quedan, me, nos, se, más, nada, de, del, el, la, los, las, un, una, unos, unas, ni, ningún, ninguna, mi, compré, compramos, he, hemos, comprado, como, comemos, gusta, gustan, quiero, queremos, fresco, fresca, frescos, frescas, mucho menos, buen, buena, suficiente`,
  or: `o, u, ni, tampoco`,
  gone: `no tengo, no tenemos, no hay, no queda, no quedan, no me queda, no me quedan, no nos queda, no nos quedan, se acabó, se acabaron, se ha acabado, se han acabado, se me acabó, falta, faltan, no me gusta, no me gustan, no tengo más`,
};
