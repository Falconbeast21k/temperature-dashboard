declare module "plotly.js-dist" {
  interface PlotlyStatic {
    newPlot(
      div: string | HTMLElement,
      data: any[],
      layout?: any,
      config?: any
    ): Promise<void>;
    [key: string]: any;
  }
  
  const Plotly: PlotlyStatic;
  export = Plotly;
}
