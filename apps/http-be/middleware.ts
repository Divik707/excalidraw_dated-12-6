import type { NextFunction } from "express";
import type { Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

export function authenticate(req: Request, res: Response, next: NextFunction) {
    const header = req.headers["authorization"] ?? " ";
    const token = header.split(" ")[1];
    if(!token) {
        return res.status(401).json({ message: "token not found" })
    } else {
        const decoded = jwt.verify(token, process.env.jwt_secret ?? "secret") as JwtPayload;
        if(decoded) {
            req.userId = decoded.userId;
            next()
        }
        else {
            return res.status(403).json({ message: "unauthenticated" })
        }
    }
}