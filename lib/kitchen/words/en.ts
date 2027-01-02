import type { WordList } from "../words";

/** What people call things in English, American words included. How a row is read: see ../words.ts. */
export const list: WordList = {
  rows: `
chicken        | hen, drumstick, poussin, chicken leg, chicken piece, chicken strip, chicken fillet, chicken tender, chicken goujon, chicken drumstick, roast chicken, rotisserie chicken
mince          | minced meat, minced beef, minced pork, minced lamb, minced chicken, minced turkey, ground meat, ground beef, ground pork, ground lamb, ground chicken, ground turkey, ground chuck, beef mince, pork mince, lamb mince, turkey mince, hamburger meat, burger meat
beef           | steak, veal, brisket, sirloin, ribeye, rib eye, rump, oxtail, roast beef, beef joint, beef roast, stewing steak, braising steak, short rib, topside, entrecote, stake
pork           | pork chop, porkchop, pork belly, pork loin, pork shoulder, pork tenderloin, pork fillet, pork steak, pork joint, pork rib, tenderloin, spare rib, =ribs, pulled pork
bacon          | pancetta, lardon, guanciale, rasher, speck, streaky bacon, bacon bit
sausage        | banger, bratwurst, frankfurter, hot dog, hotdog, wiener, merguez, chorizo, chipolata, kielbasa, andouille, pork sausage, beef sausage, chicken sausage, turkey sausage, lamb sausage, italian sausage
lamb           | mutton, lamb chop, lamb shank, lamb leg, lamb shoulder, leg of lamb, shoulder of lamb, rack of lamb
fish           | fish, white fish, fish fillet, cod, haddock, hake, pollock, pollack, coley, sea bass, seabass, sea bream, seabream, tilapia, halibut, plaice, monkfish, snapper, catfish, basa, flounder, grouper, sole, whiting, turbot, barramundi
salmon         | salmon fillet, salmon steak
prawns         | shrimp, king prawn, tiger prawn, scampi
tofu           | bean curd, beancurd
eggs           | egg white, egg yolk, boiled egg
milk           | whole milk, skimmed milk, skim milk
cream          | double cream, single cream, whipping cream, whipped cream, heavy cream, cooking cream, half and half
yoghurt        | yogurt, yoghurt, yoghourt, greek yogurt, natural yogurt, skyr, labneh, kefir
sourcream      | soured cream, creme fraiche, clotted cream, smetana
cheese         | edam, monterey jack, pepper jack, swiss cheese, manchego, comte, red leicester, raclette, colby, havarti, jarlsberg, burrata, brie, camembert, grated cheese, sliced cheese, cheese slice, string cheese, cheddar cheese
parmesan       | parmesan cheese, parmigiano, parmigiano reggiano, pecorino romano, grana padano
feta           | feta cheese, greek cheese
onion          | red onion, white onion, brown onion, yellow onion, shallot, banana shallot
garlic         | garlic clove, clove of garlic, garlic bulb, bulb of garlic, head of garlic, minced garlic, garlick
tomato         | cherry tomato, plum tomato, grape tomato, beef tomato, beefsteak tomato, vine tomato, baby tomato, roma tomato, salad tomato
potato         | spud, baby potato, new potato, baking potato, jacket potato
carrot         | baby carrot, carrot stick
pepper         | =peppers, bell pepper, red pepper, green pepper, yellow pepper, orange pepper, sweet pepper, romano pepper, pointed pepper, mini pepper, roasted pepper, roasted red pepper, capsicum, a pepper, one pepper, two pepper, three pepper, 1 pepper, 2 pepper, 3 pepper, half a pepper
springonion    | spring onion, green onion, salad onion, scallion
chilli         | chilli, chillies, chili, chilies, chile, chilli pepper, chili pepper, chile pepper, hot pepper, red chilli, green chilli, jalapeno, jalapeno pepper, serrano, serrano pepper, habanero, scotch bonnet, birds eye chilli, birds eye chili, thai chilli, thai chili
cabbage        | white cabbage, red cabbage, green cabbage, savoy cabbage, pointed cabbage, sweetheart cabbage, hispi cabbage
aubergine      | eggplant, egg plant, brinjal
mushroom       | chestnut mushroom, button mushroom, oyster mushroom, king oyster mushroom, porcini mushroom, portobello, portobello mushroom, portabella, cremini, chanterelle, enoki, shiitake mushroom
spinach        | baby spinach
courgette      | zucchini, baby courgette, zuchini
cucumber       | cuke
celery         | celery stick, celery stalk
lettuce        | iceberg, iceberg lettuce, romaine, romaine lettuce, cos lettuce, little gem, gem lettuce, salad, salad leaves, salad greens, bag of salad, green salad, mixed salad, mixed leaves, lambs lettuce, butter lettuce
greenbeans     | french bean, runner bean, string bean, fine bean, haricot vert, haricots verts
avocado        | avo, avocado pear
broccoli       | tenderstem, tenderstem broccoli, broccolini, brocolli, broccolli
corn           | corn, sweet corn, corn on the cob, corn cob, corncob, ear of corn, ears of corn, baby corn, baby sweetcorn, maize
lemon          | lemon juice
lime           | lime juice
ginger         | fresh ginger, ginger root, root ginger, piece of ginger, ginger paste
coriander      | cilantro, fresh coriander, chinese parsley
parsley        | flat leaf parsley
thyme          | fresh time, sprig of time, sprigs of time
orange         | clementine, mandarin, tangerine, satsuma
rice           | basmati, basmati rice, jasmine rice, long grain rice, brown rice, white rice, wild rice, cooked rice, pudding rice
pasta          | spaghetti, penne, fusilli, macaroni, linguine, tagliatelle, rigatoni, farfalle, fettuccine, orzo, conchiglie, pappardelle, ravioli, tortellini, spag
noodles        | egg noodle, rice noodle, wheat noodle, instant noodle, glass noodle, udon, udon noodle, ramen, ramen noodle, soba, soba noodle, vermicelli, rice vermicelli, chow mein noodle
bread          | loaf, loaves, loaf of bread, toast, sourdough, baguette, french stick, bread roll, roll, bun, burger bun, hot dog bun, bagel, brioche, ciabatta, focaccia, sliced bread
tins           | canned tomato, tinned tomato, chopped tomato, crushed tomato, peeled tomato, diced tomato, tin of tomatoes, tins of tomatoes, can of tomatoes, cans of tomatoes, tin of chopped tomatoes, tins of chopped tomatoes, can of chopped tomatoes, cans of chopped tomatoes, can of crushed tomatoes, can of diced tomatoes, canned chopped tomatoes, tinned chopped tomatoes, tomato sauce, tomato passata, passata
coconut        | coconut milk, coconut cream, creamed coconut, can of coconut milk, tin of coconut milk
chickpeas      | chick pea, garbanzo, garbanzo bean
lentils        | red lentil, green lentil, brown lentil, puy lentil, dal, daal, dahl
beans          | kidney bean, black bean, white bean, butter bean, pinto bean, haricot bean, navy bean, lima bean, cannellini, cannellini bean, borlotti, borlotti bean, black eyed bean, black eyed pea, mixed beans, refried bean
tortillas      | =wraps, tortilla wrap, corn tortilla, flour tortilla, taco shell, soft taco
soy            | soy, soya sauce, light soy, dark soy, light soy sauce, dark soy sauce, tamari, shoyu
fishsauce      | nam pla, nuoc mam
wine           | red wine, white wine, rose wine, cooking wine, bottle of wine, bottle of red wine, bottle of white wine
olives         | black olive, green olive, kalamata, kalamata olive
peanuts        | groundnut, salted peanut, roasted peanut, pea nut

turkey         | turkey breast, turkey steak, turkey leg
duck           | duck breast, duck leg
ham            | prosciutto, parma ham, serrano ham, gammon, sliced ham, cooked ham, jamon
liver-pate     | liver pate, pate
smoked-haddock | smoked haddock
salt-cod       | salted cod, bacalao
smoked-salmon  | smoked salmon, lox
tuna           | tuna steak, tuna fish, tin of tuna, tins of tuna, can of tuna, cans of tuna, tinned tuna, canned tuna
mackerel       | smoked mackerel, mackerel fillet
squid          | calamari, squid ring
clams          | clam
mussels        | mussel
anchovies      | anchovy fillet
paneer         | paneer cheese
cream-cheese   | soft cheese, philadelphia
quark          | farmers cheese
fresh-cheese   | queso fresco, queso blanco
leeks          | leak
goat-cheese    | goat cheese, chevre
rosemary       | sprig of rosemary
sweet-potatoes | sweet potato, yam
beetroot       | beet, cooked beetroot, =beats
radishes       | radish
daikon         | mooli, white radish, daikon radish
swede          | rutabaga
turnips        | kohlrabi
cassava        | yuca
poblano        | poblano, poblano pepper, poblano chilli
squash         | butternut, butternut squash, pumpkin, acorn squash, spaghetti squash
kale           | curly kale, cavolo nero, collard green, spring green
pak-choi       | bok choy, bok choi, pak choy, pak choi, choy sum
cauliflower    | cauliflower rice
bean-sprouts   | bean sprout, beansprout
peas           | garden pea, frozen pea, petit pois, petits pois, sugar snap, sugar snap pea, snow pea, mangetout
broad-beans    | broad bean, fava bean
fennel         | fennel bulb
rocket         | arugula, watercress, rocket salad
edamame        | edamame bean, soy bean, soya bean, soybean
peaches        | nectarine, apricot
melon          | watermelon, cantaloupe, honeydew
berries        | mixed berries, frozen berries, blackberry, cranberry
jam            | strawberry jam, raspberry jam, apricot jam, plum jam, blackcurrant jam, marmalade
muffins        | english muffin
naan           | nan, nan bread, naan bread
pitta          | pita, pita bread, pitta bread
flatbread      | flat bread, lavash
pastry         | puff pastry, shortcrust pastry, shortcrust
filo           | filo, phyllo, filo pastry, phyllo dough
breadcrumbs    | bread crumb, panko, panko breadcrumb
lasagne-sheets | lasagne sheet, lasagna sheet, lasagna noodle, lasagne, lasagna
tortilla-chips | tortilla chip, nacho
sushi-rice     | sushi rice
risotto-rice   | risotto rice, arborio, arborio rice, carnaroli
paella-rice    | paella rice, bomba rice
sticky-rice    | sticky rice, glutinous rice
rice-flour     | rice flour
rice-paper     | rice paper, rice paper wrapper
rice-cakes     | korean rice cake, tteokbokki
couscous       | cous cous
bulgur         | bulgur wheat, bulgar wheat, bulgar
oats           | porridge oat, rolled oat, oatmeal
dal            | urad dal
sun-dried-tomato | sun dried tomato, sundried tomato
coconut-water  | coconut water
desiccated-coconut | desiccated coconut, shredded coconut, coconut flakes
evaporated-milk | evaporated milk
buttermilk     | butter milk
ice-cream      | vanilla ice cream
gherkins       | dill pickle, pickled gherkin, pickled cucumber, cornichon
pickles        | pickled onion, pickled vegetable
chilli-sauce   | chilli sauce, chili sauce, chile sauce, sweet chilli sauce, sweet chili sauce, hot sauce, sriracha, tabasco
chilli-oil     | chilli oil, chili oil
sesame-oil     | sesame oil
worcestershire | worcester sauce, worcestershire
curry-paste    | curry paste, thai curry paste, red curry paste, green curry paste
miso           | miso paste
peanut-butter  | peanut butter
ground-almonds | ground almond, almond flour, almond meal
almonds        | flaked almond, almond flakes
walnuts        | walnut half
cashews        | cashew nut
pecans         | pecan nut
pine-nuts      | pine nut, pine kernel
raisins        | sultana, currant
dates          | =dates, medjool date
crispy-onions  | crispy onion, fried onion
chocolate      | chocolate, chocolate bar, bar of chocolate, dark chocolate, milk chocolate, cooking chocolate
jam            | jam
beer           | lager, stout, bottle of beer, can of beer
rum            | rum
lemongrass     | lemon grass
lime-leaves    | lime leaf, lime leaves, kaffir lime leaves, makrut lime leaves
curry-leaves   | curry leaf
fresh-herbs    | =herbs, fresh herb

+ | oil, olive oil, extra virgin olive oil, vegetable oil, sunflower oil, rapeseed oil, canola oil, cooking oil, pepper, black pepper, white pepper, ground pepper, peppercorn, salt, salt and pepper, sugar, brown sugar, caster sugar, icing sugar, flour, plain flour, bread flour, self raising flour, butter, margarine, cornflour, corn flour, cornstarch, corn starch, baking powder, baking soda, yeast, vinegar, balsamic, balsamic vinegar, cider vinegar, apple cider vinegar, rice vinegar, wine vinegar, red wine vinegar, white wine vinegar, rice wine vinegar
+ | stock, stock cube, chicken stock, beef stock, vegetable stock, fish stock, chicken broth, beef broth, vegetable broth, bone broth, broth, bouillon, mustard, dijon mustard, ketchup, tomato ketchup, mayo, mayonnaise, honey, syrup, golden syrup, tomato paste, tomato puree, vanilla, vanilla extract, vanilla essence, vanilla bean, spice
+ | dried herb, dried thyme, dried basil, dried oregano, dried parsley, dried dill, dried mint, dried coriander, dried cilantro, ground coriander, coriander seed, coriander powder, ground ginger, ginger powder, garlic powder, garlic granules, garlic salt, onion powder, chilli powder, chili powder, chilli flakes, chili flakes, red pepper flakes, dried chilli, dried chili, dried chillies, dried chilies, crushed chillies, cayenne, cayenne pepper, paprika, smoked paprika, cumin, turmeric, cinnamon, cinnamon stick, oregano, bay leaf, bay leaves, curry powder, cardamom, clove, garam masala, nutmeg, allspice, mustard seed, fennel seed, celery salt, celery seed
- | oat milk, oatmilk, almond milk, soy milk, soya milk, rice milk, cashew milk, hazelnut milk, hemp milk, milk powder, powdered milk, almond butter, cashew butter, garlic butter, apple butter, ice cream, cottage cheese, mac and cheese, corned beef, butter chicken, coconut, coconut oil, corn oil, corn syrup, corn flakes, popcorn, pop corn, coffee bean, baked bean, jelly bean, green tea, game
- | cream of tartar, cream of mushroom soup, cream of chicken soup, cream of tomato soup, cream of celery soup, sausage roll, spring roll, egg roll, kitchen roll, toilet roll, roll of foil, crab stick, orange squash, lemon squash, ginger beer, ginger ale, egg mayo, egg mayonnaise, mashed potato, rice cake, potato chips, fish and chips, garlic bread, banana bread, mint sauce, green thumb, mushroom ketchup, chocolate milk, hot chocolate, chocolate spread, chocolate cake, chocolate biscuit, chocolate cookie, chocolate chip cookie, chocolate ice cream, chocolate egg

+              | dried yeast, lard, ghee, caraway seeds, fenugreek
chicken        | chicken thighs, chicken breast, whole chicken, chicken wings
mince          | chicken mince
turkey         | turkey
duck           | duck
beef           | beef steak, stewing beef
ham            | ham
sausage        | smoked sausage
fish           | whole fish
salt-cod       | salt cod
mackerel       | mackerel
tuna           | tuna
sardines       | sardines
trout          | trout
herring        | herring
squid          | squid
octopus        | octopus
crab           | crab
scallops       | scallops
lobster        | lobster
fish-bones     | fish bones
roe            | fish roe
tempeh         | tempeh
cream-cheese   | cream cheese
ricotta        | ricotta
mascarpone     | mascarpone
quark          | quark
fresh-cheese   | fresh white cheese
cheese         | cheddar, Gruyère, Emmental, Gouda, mozzarella, provolone
cotija         | cotija
goat-cheese    | goat's cheese
blue-cheese    | blue cheese
parmesan       | pecorino
halloumi       | halloumi
paneer         | paneer
onion          | shallots
leeks          | leeks
galangal       | galangal
curry-leaves   | curry leaves
mint           | fresh mint
thai-basil     | Thai basil
thyme          | fresh thyme
rosemary       | rosemary
chives         | chives
tarragon       | tarragon
sage           | sage
fresh-oregano  | fresh oregano
pandan         | pandan leaves
celeriac       | celeriac
parsnips       | parsnips
swede          | swede
turnips        | turnips
beetroot       | beetroot
daikon         | daikon
poblano        | poblano chillies
squash         | squash
mushroom       | shiitake
porcini        | dried porcini
kale           | kale
chard          | chard
cauliflower    | cauliflower
brussels-sprouts | Brussels sprouts
napa-cabbage   | Chinese cabbage
peas           | peas
edamame        | edamame
fennel         | fennel
asparagus      | asparagus
artichokes     | artichokes
okra           | okra
rocket         | rocket
tomatillos     | tomatillos
horseradish    | horseradish
plantains      | plantains
cassava        | cassava
green-papaya   | green papaya
apples         | apples
pears          | pears
bananas        | bananas
pineapple      | pineapple
mango          | mango
plums          | plums
peaches        | peaches
cherries       | cherries
grapes         | grapes
melon          | melon
figs           | figs
rhubarb        | rhubarb
kiwi           | kiwi
passion-fruit  | passion fruit
berries        | berries
blueberries    | blueberries
strawberries   | strawberries
raspberries    | raspberries
pomegranate    | pomegranate
candied-peel   | candied peel
naan           | naan
pastry-rounds  | pastry rounds
wonton         | wonton wrappers
gnocchi        | gnocchi
rice           | short-grain rice
bulgur         | bulgur
quinoa         | quinoa
barley         | barley
oats           | oats
polenta        | polenta
hominy         | hominy
cornmeal       | cornmeal
semolina       | semolina
tapioca        | tapioca flour
farofa         | cassava flour
chickpea-flour | chickpea flour
poha           | flattened rice
condensed-milk | condensed milk
dulce-de-leche | dulce de leche
fava-beans     | dried fava beans
split-peas     | split peas
capers         | capers
anchovies      | anchovies
gherkins       | gherkins
pickles        | pickles
ya-cai         | ya cai
pickled-jalapeno | pickled jalapeños
pickled-ginger | pickled ginger
preserved-lemon | preserved lemon
sauerkraut     | sauerkraut
kimchi         | kimchi
tartare-sauce  | tartare sauce
oyster-sauce   | oyster sauce
hoisin         | hoisin sauce
worcestershire | Worcestershire sauce
sambal         | sambal oelek
harissa        | harissa
mirin          | mirin
sake           | sake
shaoxing       | Shaoxing wine
miso           | miso
gochujang      | gochujang
doubanjiang    | doubanjiang
black-bean-paste | black bean paste
sweet-bean-sauce | sweet bean sauce
kecap-manis    | kecap manis
thai-chilli-paste | Thai chilli paste
shrimp-paste   | shrimp paste
tamarind       | tamarind paste
tahini         | tahini
sesame-paste   | sesame paste
pomegranate-molasses | pomegranate molasses
red-pepper-paste | red pepper paste
aji-paste      | ají paste
chipotle       | chipotle
achiote        | achiote paste
salsa          | salsa
dashi          | dashi
kombu          | kombu
nori           | nori
saffron        | saffron
sichuan-pepper | Sichuan pepper
star-anise     | star anise
sumac          | sumac
aleppo-pepper  | Aleppo pepper
zaatar         | za'atar
ras-el-hanout  | ras el hanout
five-spice     | five-spice powder
berbere        | berbere
juniper        | juniper berries
barberries     | barberries
almonds        | almonds
walnuts        | walnuts
cashews        | cashews
pistachios     | pistachios
hazelnuts      | hazelnuts
pecans         | pecans
chestnuts      | chestnuts
sesame-seeds   | sesame seeds
pumpkin-seeds  | pumpkin seeds
poppy-seeds    | poppy seeds
chia-seeds     | chia seeds
raisins        | raisins
prunes         | prunes
dried-apricots | dried apricots
crispy-onions  | crispy fried shallots
pork-rinds     | pork scratchings
cocoa          | cocoa
coffee         | coffee
ladyfingers    | ladyfingers
gingerbread    | gingerbread
biscuits       | biscuits
gelatine       | gelatine
redcurrant-jelly | redcurrant jelly
chutney        | chutney
maple-syrup    | maple syrup
sherry         | dry sherry
spirits        | brandy
vodka          | vodka
beer           | beer
`,
  before: `vegan, vegetarian, veggie, plant based, meat free, meatless, mock, artificial`,
  after: `soup, juice, powder, crisp, chip, cake, pie, jelly, cordial, syrup, tea, pizza, burger, nugget, finger, sandwich, casserole, curry, smoothie, milkshake, sorbet, flavour, flavoured, flavor, flavored, seasoning, extract, essence, oil, vinegar, spread, dip, muffin, crumble, cookie, biscuit, cracker, cereal, lasagne, lasagna, allergy, food, salad`,
  no: `no, not, dont, doesnt, didnt, havent, hasnt, isnt, arent, without, nor, never, except, apart from, out of, ran out of, run out of, no more, zero`,
  between: `any, more, the, a, an, have, has, got, get, of, my, our, fresh, left, some, single, proper, whole, good, buy, bought, eat, like, want, is, are, there, big, small, skimmed, frozen`,
  or: `or, nor`,
  gone: `is gone, are gone, is finished, are finished, is out, is empty, has run out, have run out, ran out, is missing, are missing, i dont have, we dont have, i dont have any, we dont have any, i havent got, we havent got, i dont like, we dont like, not anymore`,
};
