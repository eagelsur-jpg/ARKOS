export class DependencyGraphModel {
  private readonly graph = new Map<string, Set<string>>();

  add(from:string,to:string){
    if(from===to) return;
    if(!this.graph.has(from)) this.graph.set(from,new Set());
    this.graph.get(from)!.add(to);
  }

  packages(): readonly string[] {
    return [...this.graph.keys()].sort();
  }

  dependencies(pkg:string): readonly string[] {
    return [...(this.graph.get(pkg)??[])].sort();
  }
}
