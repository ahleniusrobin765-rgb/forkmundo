import sheet from "@/assets/foods.svg";

/** One of the food drawings (see lib/kitchen/foods.ts). Always next to its name, so it says nothing to a screen reader. */
export function FoodPic({ id }: { id: string }) {
  return (
    <svg className="food-pic" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <use href={`${sheet.src}#${id}`} />
    </svg>
  );
}
