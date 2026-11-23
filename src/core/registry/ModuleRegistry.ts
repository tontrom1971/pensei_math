import { IMathModule } from '../contracts/IMathModule';
import { AdditionModule } from '../../modules/addition';
import { SubtractionModule } from '../../modules/subtraction';
import { MultiplicationModule } from '../../modules/multiplication';
import { DivisionModule } from '../../modules/division';
import { FractionModule } from '../../modules/fractions';
import { DecimalModule } from '../../modules/decimals';
import {
  WordProblemAddSubModule,
  WordProblemMulDivModule,
  WordProblemFractionsModule,
  WordProblemDecimalsModule
} from '../../modules/wordproblems';

class MathModuleRegistry {
  private modules: Map<string, IMathModule> = new Map();

  constructor() {
    // Register all standard math modules in authentic pedagogical sequence:
    // Core arithmetic operations paired immediately with their corresponding Word Problem units

    // 1. Addition & Subtraction Core
    this.register(new AdditionModule());
    this.register(new SubtractionModule());
    this.register(new WordProblemAddSubModule());

    // 2. Multiplication & Division Core
    this.register(new MultiplicationModule());
    this.register(new DivisionModule());
    this.register(new WordProblemMulDivModule());

    // 3. Fractions Core
    this.register(new FractionModule());
    this.register(new WordProblemFractionsModule());

    // 4. Decimals Core
    this.register(new DecimalModule());
    this.register(new WordProblemDecimalsModule());
  }

  register(module: IMathModule) {
    if (this.modules.has(module.id)) {
      console.warn(`Module with id "${module.id}" is already registered. Overwriting.`);
    }
    this.modules.set(module.id, module);
  }

  get(id: string): IMathModule | undefined {
    return this.modules.get(id);
  }

  getAll(): IMathModule[] {
    return Array.from(this.modules.values());
  }

  getByCategory(category: string): IMathModule[] {
    return this.getAll().filter((m) => m.category === category);
  }
}

export const moduleRegistry = new MathModuleRegistry();
