/**
 * Where everything stands that is not on the shelves from the start (lib/kitchen/foods.ts), which is most of the
 * ingredient register (lib/kitchen/register.ts), and what it looks like there. What is not named here is a jar in the
 * cupboard.
 */
import { foods, type ShelfId } from "./foods";

/** shelf | drawing in assets/foods.svg | register items */
const ROWS = `
meat     | chicken     | turkey duck
meat     | ham         | ham
meat     | salmon      | smoked-salmon
meat     | fish        | mackerel tuna sardines trout herring smoked-haddock salt-cod
meat     | tofu        | tempeh
meat     | tray        | game liver-pate mussels clams squid octopus crab scallops lobster fish-bones roe
dairy    | milk        | buttermilk
dairy    | cheese      | blue-cheese
dairy    | feta        | halloumi paneer cotija goat-cheese
dairy    | tub         | cream-cheese ricotta mascarpone quark fresh-cheese ice-cream
veg      | leek        | leeks
veg      | cauliflower | cauliflower
veg      | peas        | peas edamame broad-beans
veg      | sweetpotato | sweet-potatoes
veg      | squash      | squash
veg      | beetroot    | beetroot
veg      | radish      | radishes
veg      | turnip      | turnips swede celeriac
veg      | parsnip     | parsnips daikon horseradish
veg      | asparagus   | asparagus
veg      | greenpepper | poblano
veg      | cabbage     | brussels-sprouts
veg      | lettuce     | napa-cabbage
veg      | greens      | kale chard pak-choi bean-sprouts fennel artichokes okra rocket tomatillos cassava
fresh    | apple       | apples
fresh    | pear        | pears
fresh    | banana      | bananas plantains
fresh    | grapes      | grapes
fresh    | strawberry  | strawberries
fresh    | berries     | berries blueberries raspberries
fresh    | cherry      | cherries
fresh    | peach       | peaches
fresh    | plum        | plums
fresh    | mango       | mango
fresh    | pineapple   | pineapple
fresh    | melon       | melon
fresh    | kiwi        | kiwi
fresh    | fruit       | green-papaya figs rhubarb passion-fruit pomegranate
fresh    | ginger      | galangal
fresh    | basil       | thai-basil
fresh    | thyme       | rosemary
fresh    | herbs       | lemongrass lime-leaves curry-leaves chives tarragon sage fresh-oregano fresh-herbs pandan
cupboard | tortillas   | flatbread pitta naan
cupboard | bread       | muffins
cupboard | rice        | sushi-rice sticky-rice risotto-rice paella-rice
cupboard | lentils     | dal split-peas
cupboard | mushroom    | porcini
cupboard | nuts        | almonds walnuts cashews pistachios hazelnuts pecans chestnuts
cupboard | chocolate   | chocolate
cupboard | bottle      | oyster-sauce hoisin worcestershire chilli-sauce chilli-oil sesame-oil kecap-manis mirin sake shaoxing maple-syrup pomegranate-molasses coconut-water sherry rum spirits vodka beer
cupboard | packet      | pastry filo pastry-rounds wonton candied-peel tortilla-chips breadcrumbs lasagne-sheets gnocchi rice-paper rice-cakes rice-flour bulgur couscous quinoa barley oats polenta hominy cornmeal semolina tapioca farofa chickpea-flour poha desiccated-coconut fava-beans dashi kombu nori ground-almonds pine-nuts sesame-seeds pumpkin-seeds poppy-seeds chia-seeds raisins prunes dates dried-apricots barberries crispy-onions pork-rinds cocoa coffee ladyfingers gingerbread biscuits gelatine`;

type Place = { shelf: ShelfId; pic: string };

const places = new Map<string, Place>(
  ROWS.trim()
    .split("\n")
    .flatMap((row) => {
      const [shelf, pic, items] = row.split("|").map((c) => c.trim());
      return items.split(" ").map((id): [string, Place] => [id, { shelf: shelf as ShelfId, pic }]);
    }),
);

const JAR: Place = { shelf: "cupboard", pic: "jar" };

/** Where a thing from the register stands, and as what. */
export const placeOf = (id: string): Place => places.get(id) ?? JAR;

/** These show what kind of thing it is, but not which. */
const ANYTHING = new Set(["tray", "tub", "greens", "fruit", "herbs", "packet", "bottle", "jar"]);

/** The drawing of a food, when there is one that says which food it is. */
export function pictureOf(f: { food: number; id: string }): string | null {
  if (f.food >= 0) return foods[f.food].id;
  const { pic } = placeOf(f.id);
  return ANYTHING.has(pic) ? null : pic;
}
