import { dogBreeds } from "@/lib/dog-breeds";

export function BreedFilter() {
  return (
    <label className={"refined-field breed-field"}>
      <span>{"Rasa (w typie)"}</span>
      <select id={"breed"} aria-label={"Rasa (w typie)"}>
        <option value={"all"}>{"Wszystkie rasy"}</option>
        {dogBreeds.map((breed) => (
          <option key={breed} value={breed}>
            {breed}
          </option>
        ))}
      </select>
    </label>
  );
}
