import {describe,it,expect,vi} from "vitest";
import {ResourceManager,type OctopusResource} from "../resource-manager.js";
function resource(costPolicy: OctopusResource["costPolicy"]) {
 const execute=vi.fn(async()=>({resourceId:"test",status:"success" as const,output:{}}));
 const r:OctopusResource={id:"test",name:"Test",costPolicy,status:async()=>"available",execute};
 return {manager:new ResourceManager([r]),execute};
}
describe("resource cost policy",()=>{
 it("runs declared free resources without approval",async()=>{
  const {manager,execute}=resource("verified-free");
  expect((await manager.execute({resourceId:"test",input:{}})).status).toBe("success");
  expect(execute).toHaveBeenCalledOnce();
 });
 it("does not trust caller claims of free use",async()=>{
  const {manager,execute}=resource(undefined);
  expect((await manager.execute({resourceId:"test",input:{},estimatedCost:"free"})).status).toBe("authorization-required");
  expect(execute).not.toHaveBeenCalled();
 });
 it("preserves sensitive approval",async()=>{
  const {manager}=resource("verified-free");
  expect((await manager.execute({resourceId:"test",input:{},sensitive:true})).status).toBe("authorization-required");
 });
});
