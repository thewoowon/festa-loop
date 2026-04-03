declare module "ml-regression" {
  export class MultivariateLinearRegression {
    constructor(x: number[][], y: number[][]);
    predict(x: number[]): number[];
  }
}
