import { readFileSync, existsSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "typescript";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && context.parentURL?.endsWith(".ts")) {
      const candidate=new URL(specifier+".ts",context.parentURL);
      if (existsSync(candidate)) return nextResolve(candidate.href,context);
    }
    return nextResolve(specifier,context);
  },
  load(url, context, nextLoad) {
    if (!url.endsWith(".ts") || !url.startsWith("file:")) return nextLoad(url,context);
    const input=readFileSync(new URL(url),"utf8");
    const {outputText}=ts.transpileModule(input,{
      compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},
    });
    return {format:"module",source:outputText,shortCircuit:true};
  },
});
