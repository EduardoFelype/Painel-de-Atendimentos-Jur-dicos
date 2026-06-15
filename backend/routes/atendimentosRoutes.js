import { Router } from "express";
import {
  listarAtendimentos,
  buscarAtendimentoPorId,
  buscarResumo,
} from "../controllers/atendimentosController.js";

const router = Router();

// IMPORTANTE: a rota /resumo precisa vir ANTES de /:id,
// senão o Express vai entender "resumo" como se fosse um valor de :id
router.get("/atendimentos/resumo", buscarResumo);

router.get("/atendimentos/:id", buscarAtendimentoPorId);

router.get("/atendimentos", listarAtendimentos);

export default router;
