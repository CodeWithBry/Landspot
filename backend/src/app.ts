/// <reference path="./types/express.d.ts" />
import express from "express";
import cors from "cors";
import "dotenv/config";
import AuthRouter from "./routes/authRoute";
import ListingsRouter from "./routes/listingsRoute";
import CloudinaryRouter from "./routes/cloudinaryRoute";
import FavoritesRouter from "./routes/favoritesRoute"
import MailsRoute from "./routes/mailsRoute";
import UserSettingsRoute from "./routes/settingsRoute";
import OTPRoute from "./routes/otpRoute";
import cookieParser from "cookie-parser";

export const app = express();

const allowedOrigins = [
    'http://localhost:3000',
    'https://landspot.vercel.app'
];

app.use(cors({ 
    origin: allowedOrigins,
    credentials: true,
}))
app.use(express.json())
app.use(cookieParser());

app.use('/api/auth', AuthRouter);
app.use('/api/listings', ListingsRouter);
app.use('/api/cloudinary', CloudinaryRouter);
app.use('/api/favorites', FavoritesRouter);
app.use('/api/mails', MailsRoute);
app.use('/api/user-settings', UserSettingsRoute)
app.use('/api/otp', OTPRoute)