import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { Equipment } from '../equipment/equipment.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';

@Entity('recipe_step')
export class RecipeStep extends BaseEntity {
  @Column()
  description: string;

  @Column()
  duration: number;

  @ManyToOne(() => Recipe, { nullable: false, onDelete: 'CASCADE' })
  recipe: Recipe;

  // the machine (or staff member, modeled as equipment) this step occupies
  @ManyToOne(() => Equipment, { nullable: true, onDelete: 'SET NULL' })
  equipment?: Equipment;
}
