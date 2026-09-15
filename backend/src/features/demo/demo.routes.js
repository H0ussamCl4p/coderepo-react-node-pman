import { Router } from "express";
import { demoController } from "./demo.controller.js";

export const demoRouter = Router();

demoRouter.all("/echo", demoController.echo);
demoRouter.all("/auth", demoController.checkAuth);
demoRouter.get("/status/:code", demoController.simulateStatus);
demoRouter.get("/delay/:ms", demoController.simulateDelay);

demoRouter.get("/items", demoController.listItems);
demoRouter.post("/items", demoController.createItem);
demoRouter.get("/items/:id", demoController.getItem);
demoRouter.put("/items/:id", demoController.updateItem);
demoRouter.delete("/items/:id", demoController.deleteItem);
