import { Request, Response } from "express";
import { sendError, sendResponse } from "../utils/response";

export const testFunc = async (req: Request, res: Response) => {
    setTimeout(async () => {
        try {
            sendResponse(res, true);
        } catch (error: any) {
            console.error("Database diagnostic:", {
                message: error.message,
                code: error.code,
                name: error.name
            });

            return sendError(res, "Error");
        } 
    }, 1000);
};