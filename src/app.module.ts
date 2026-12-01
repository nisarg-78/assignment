import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { EquipmentModule } from './equipment/equipment.module.js';
import { IngredientsModule } from './ingredients/ingredients.module.js';
import { MenuItemsModule } from './menu-items/menu-items.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { RecipeIngredientsModule } from './recipe-ingredients/recipe-ingredients.module.js';
import { RecipeStepsModule } from './recipe-steps/recipe-steps.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';

@Module({
  imports: [
    DatabaseModule,
    RestaurantsModule,
    EquipmentModule,
    MenuItemsModule,
    IngredientsModule,
    RecipeStepsModule,
    RecipeIngredientsModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
