/**
 * What the fridge on "What can I cook with what I have?" is stocked with. Each food is one drawing in
 * assets/foods.svg (same id) and stands for one or more things in the ingredient register: someone who ticks
 * "Chicken" has chicken for a dish made with thighs or with breast. Used on the server and in the browser.
 */
import type { Locale } from "../i18n";

/** id | register items it stands for | English | Spanish | French | German (short: it sits under a small picture) */
const ROWS = {
  meat: `
chicken     | chicken chicken-thighs chicken-breast whole-chicken chicken-wings | Chicken | Pollo | Poulet | Hähnchen
mince       | mince beef-mince pork-mince lamb-mince chicken-mince | Mince | Carne picada | Viande hachée | Hackfleisch
beef        | beef beef-steak beef-stewing veal | Beef | Ternera | Bœuf | Rindfleisch
pork        | pork | Pork | Cerdo | Porc | Schwein
bacon       | bacon | Bacon | Panceta | Lardons | Speck
sausage     | sausages smoked-sausage chorizo | Sausages | Salchichas | Saucisses | Würstchen
lamb        | lamb | Lamb | Cordero | Agneau | Lamm
fish        | white-fish whole-fish | White fish | Pescado blanco | Poisson blanc | Weißfisch
salmon      | salmon | Salmon | Salmón | Saumon | Lachs
prawns      | prawns | Prawns | Gambas | Crevettes | Garnelen
tofu        | tofu | Tofu | Tofu | Tofu | Tofu`,
  dairy: `
eggs        | eggs | Eggs | Huevos | Œufs | Eier
milk        | milk | Milk | Leche | Lait | Milch
cream       | cream | Cream | Nata | Crème | Sahne
yoghurt     | yoghurt | Yogurt | Yogur | Yaourt | Joghurt
sourcream   | sour-cream | Sour cream | Nata agria | Crème fraîche | Saure Sahne
cheese      | cheese cheddar gruyere emmental gouda provolone mozzarella | Cheese | Queso | Fromage | Käse
parmesan    | parmesan pecorino | Parmesan | Parmesano | Parmesan | Parmesan
feta        | feta | Feta | Feta | Feta | Feta`,
  veg: `
onion       | onions shallots | Onions | Cebollas | Oignons | Zwiebeln
garlic      | garlic | Garlic | Ajo | Ail | Knoblauch
tomato      | tomatoes | Tomatoes | Tomates | Tomates | Tomaten
potato      | potatoes | Potatoes | Patatas | Pommes de terre | Kartoffeln
carrot      | carrots | Carrots | Zanahorias | Carottes | Karotten
pepper      | peppers | Peppers | Pimientos | Poivrons | Paprika
springonion | spring-onions | Spring onions | Cebolletas | Oignons nouveaux | Lauchzwiebeln
chilli      | fresh-chilli | Fresh chilli | Chile fresco | Piment frais | Frische Chili
cabbage     | white-cabbage cabbage savoy-cabbage red-cabbage | Cabbage | Repollo | Chou | Kohl
aubergine   | aubergines | Aubergine | Berenjena | Aubergine | Aubergine
mushroom    | mushrooms shiitake | Mushrooms | Champiñones | Champignons | Pilze
spinach     | spinach | Spinach | Espinacas | Épinards | Spinat
courgette   | courgettes | Courgette | Calabacín | Courgette | Zucchini
cucumber    | cucumber | Cucumber | Pepino | Concombre | Gurke
celery      | celery | Celery | Apio | Céleri | Sellerie
lettuce     | lettuce | Lettuce | Lechuga | Salade | Blattsalat
greenbeans  | green-beans | Green beans | Judías verdes | Haricots verts | Grüne Bohnen
avocado     | avocado | Avocado | Aguacate | Avocat | Avocado
broccoli    | broccoli | Broccoli | Brócoli | Brocoli | Brokkoli
corn        | sweetcorn | Sweetcorn | Maíz | Maïs | Mais`,
  fresh: `
lemon       | lemons | Lemons | Limones | Citrons | Zitronen
lime        | limes | Limes | Limas | Citrons verts | Limetten
ginger      | ginger | Ginger | Jengibre | Gingembre | Ingwer
coriander   | coriander | Coriander | Cilantro | Coriandre | Koriander
parsley     | parsley | Parsley | Perejil | Persil | Petersilie
basil       | basil | Basil | Albahaca | Basilic | Basilikum
dill        | dill | Dill | Eneldo | Aneth | Dill
thyme       | thyme | Thyme | Tomillo | Thym | Thymian
mint        | mint | Mint | Menta | Menthe | Minze
orange      | oranges | Oranges | Naranjas | Oranges | Orangen`,
  cupboard: `
rice        | rice short-rice | Rice | Arroz | Riz | Reis
pasta       | pasta spaghetti | Pasta | Pasta | Pâtes | Nudeln
noodles     | noodles rice-noodles egg-noodles udon ramen glass-noodles | Noodles | Fideos | Nouilles | Asia-Nudeln
bread       | bread baguette rolls | Bread | Pan | Pain | Brot
tins        | canned-tomatoes | Canned tomatoes | Tomate en lata | Tomates en boîte | Dosentomaten
coconut     | coconut-milk | Coconut milk | Leche de coco | Lait de coco | Kokosmilch
chickpeas   | chickpeas | Chickpeas | Garbanzos | Pois chiches | Kichererbsen
lentils     | red-lentils lentils | Lentils | Lentejas | Lentilles | Linsen
beans       | kidney-beans black-beans white-beans pinto-beans beans | Beans | Alubias | Haricots | Bohnen
tortillas   | tortillas | Tortillas | Tortillas | Tortillas | Tortillas
soy         | soy-sauce | Soy sauce | Salsa de soja | Sauce soja | Sojasauce
fishsauce   | fish-sauce | Fish sauce | Salsa de pescado | Sauce nuoc-mâm | Fischsauce
wine        | white-wine red-wine | Wine | Vino | Vin | Wein
olives      | olives | Olives | Aceitunas | Olives | Oliven
peanuts     | peanuts | Peanuts | Cacahuetes | Cacahuètes | Erdnüsse`,
};

export type ShelfId = keyof typeof ROWS;
export type Food = { id: string; items: string[]; name: Record<Locale, string> };

const read = (rows: string): Food[] =>
  rows
    .trim()
    .split("\n")
    .map((row) => {
      const [id, items, en, es, fr, de] = row.split("|").map((c) => c.trim());
      return { id, items: items.split(" "), name: { en, es, fr, de } };
    });

export const shelves = (Object.keys(ROWS) as ShelfId[]).map((id) => ({ id, foods: read(ROWS[id]) }));

/** Every food, in shelf order. Its place in this list is the number used in the kitchen data. */
export const foods: Food[] = shelves.flatMap((s) => s.foods);

export const foodIndex = new Map(foods.map((f, i) => [f.id, i]));

/** Register item → the food that stands for it. */
export const foodOfItem = new Map(foods.flatMap((f, i) => f.items.map((item) => [item, i] as const)));

/** What the fridge holds before anyone has touched it. */
export const startFoods = ["chicken", "eggs", "potato", "onion", "garlic", "tomato", "lemon", "soy"];
