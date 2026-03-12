import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import tarefasRouter from "./tarefas";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(tarefasRouter);

export default router;
