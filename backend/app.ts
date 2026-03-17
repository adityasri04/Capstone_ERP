import express, { json, urlencoded } from "express";
import cookieParser from "cookie-parser";
import logger from "morgan";
import cors from "cors";

import router from "./controller";

import startServer from "./utils/server";
import authMiddleware from "./common/authMiddleware";

let app = express();

app.use(logger("dev"));
app.use(cors());
app.use(json());
app.use(urlencoded({ extended: false }));
app.use(cookieParser());

app.use("/", authMiddleware, router)

// error handler
app.use(function(err: any, _req: any, res: any, _next: any) {
    const error = {
        message: err.message,
        error: err.error,
        status: err.status || 500,
    };

    console.log(err);

    // render the error page
    res.status(err.status || 500);
    return res.json(error);
});

startServer(app);

export default app;
