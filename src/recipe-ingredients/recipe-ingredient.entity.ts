import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { Ingredient } from '../ingredients/ingredient.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';

@Entity('recipe_ingredient')
export class RecipeIngredient extends BaseEntity {
  @Column()
  quantity: number;

  @ManyToOne(() => Recipe, { nullable: false, onDelete: 'CASCADE' })
  recipe: Recipe;

  @ManyToOne(() => Ingredient, { nullable: false, onDelete: 'CASCADE' })
  ingredient: Ingredient;
}
