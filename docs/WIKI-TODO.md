# WIKI-TODO

## Fixes

## Diverse Design / Features

- (2) Add user system
- (3) Improve look of recipe and form to be more readable
- Think about exclusion on the filters (at least ingredient)
- Last added, last seen and top used the past rolling 6 months on the meal planning page
- Equipement options in search ?
- Search by source ?
- Turn instructions into enriched text
- Optional ingredients/variations : This ingredient OR that ingredient (Tofu OR chicken)

## Translation

Common decision 26/09/17 :

- units : automatically converted & updated if change happen in one "language"
- database strings : translated at creation by a service (keep a way of identifying it visually for validation by user) and only modified by the user after that (no re-translation in the other language every time a string is updated by user in one language). Where to store ?
- non-database strings : translated by dev at creation. Where to store ?

## Database structure

- How to handle user data : 1 database per user or a join table ?

### Ingredient conversion

#### Decided

- The original value of quantity and unit is stored in the database

#### To decide

- How to handle prefered unit for ingredient ? By user or by recipe-ingredient relation ? Can the user want g in a recipe and cups in another for example ? (maybe if an ingredient can have very small and very large quantities)
- Have an equivalence table page ? Can the user change those equivalences ?
- Conversion in the front or in the back ? I(ML) think in the back because it would be better that they are llm generated (too many possible ingredient to do it manually) so it is better handled in the back. Also if the user can change its conversions, then it will be stored in database and so it is better to convert directly in the back.

## AI importer

- Handle several images if recipe comes from a book that has it on several pages
