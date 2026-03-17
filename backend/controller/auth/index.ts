import { Router } from "express";
import { get_user_status, login, login_with_admin_token, login_with_temp_password, reset_password, send_admin_email, send_reset_email } from "./handler";
import asyncHandler from "express-async-handler"

let router = Router();

router.post("/login", asyncHandler(login))

router.post("/login/temp-password", asyncHandler(login_with_temp_password))

router.post("/user-status", asyncHandler(get_user_status))

router.post("/admin-token", asyncHandler(login_with_admin_token))

router.put("/admin-token", asyncHandler(send_admin_email))

router.post("/reset-token", asyncHandler(reset_password))

router.put("/reset-token", asyncHandler(send_reset_email))

export default router;
