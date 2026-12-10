declare module "*.module.scss" {
  const classes: Record<string, string>
  export default classes
}

declare module "virtual:build-info" {
  const info: { builtAt: string; plugin: string }
  export default info
}

declare module "#app/data/*.recipe.txt" {
  const recipe: { title: string; yield: string; ingredients: { name: string; grams: number }[]; steps: string[] }
  export default recipe
}
