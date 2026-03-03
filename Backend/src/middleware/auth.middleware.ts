import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import jwt from "jsonwebtoken";
import userModel from "../models/user.model";

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: any; // Replace 'any' with IUser interface if possible, but keep simple for now
        }
    }
}

const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            res.status(401).json({
                message: "Unauthorized user"
            });
            return;
        }

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);

        const user = await userModel.findById(decoded.id);

        if (!user) {
            console.log("User not found in DB with ID:", decoded.id);
            res.status(401).json({
                message: "Unauthorized user"
            });
            return;
        }

        req.user = user;

        next();

    } catch (err: any) {
        console.error("Auth Middleware Error:", err.message);
        res.status(401).json({
            message: "Unauthorized user"
        });
    }
};

export default authMiddleware;
