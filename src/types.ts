export type ThemeName = 'cold' | 'warm' | 'dark';

export type ComponentCategory =
  | 'Layout'
  | 'Componentes'
  | 'Tabelas'
  | 'Dashboard'
  | 'Navegação'
  | 'Comportamento';

export type DemoSection =
  | 'dashboard'
  | 'forms'
  | 'tables'
  | 'charts'
  | 'navigation'
  | 'components'
  | 'layout'
  | 'behavior'
  | 'settings';

export interface ComponentDoc {
  id: string;
  name: string;
  technicalName: string;
  category: ComponentCategory;
  type: string;
  library: string;
  purpose: string;
  bestPractices: string[];
  whenToUse: string;
  whenToAvoid: string;
  examples: string[];
  commonProps: string[];
  events: string[];
  reactCode: string;
  antCode: string;
  htmlCode: string;
  cssCode: string;
  tsCode: string;
  aiPrompt: string;
}
