import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import { createTypeController, getAllReports, updateReportStatus, toggleLike, addComment } from "../controller/WasteType.Controller";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.post('/image',
    authMiddleware,
    upload.single('image'),
    createTypeController
);

router.get('/list',
    authMiddleware,
    getAllReports
);

router.patch('/:id/status',
    authMiddleware,
    updateReportStatus
);

router.post('/:id/like',
    authMiddleware,
    toggleLike
);

router.post('/:id/comment',
    authMiddleware,
    addComment
);

export default router;
