import db from "../../utils/db";
import {
  DELETE_ADMIN_LOGIN,
  GET_ADMIN_TOKEN_USER,
  GET_USER,
  GET_USER_BY_RESET_TOKEN,
  UPDATE_ADMIN_LOGIN,
  UPDATE_PASSWORD_BY_RESET_TOKEN,
  UPDATE_RESET_TOKEN,
  UPDATE_USER_WITH_TEMP_PASSWORD,
} from "./sql";
import { sign } from "jsonwebtoken";
import config from "config";
import bcrypt from "bcrypt";
import { getUnauthorized } from "../../utils/httpErrors";
import resend from "../../utils/email";
import { formatDate } from "../../utils/datetime";

import { EntityRight, Right } from "../../types/auth";

export async function get_user(email: string) {
  const query = ((await db.query(GET_USER, [email])) as any)[0];
  if (!query || !query[0]) {
    return null;
  }
  const user = query[0];
  let entity_rights: { [index: string]: EntityRight } = {};
  query.forEach((element: any) => {
    entity_rights[element.entity_code] = {
      id: element.id,
      code: element.entity_code,
      rights: [
        {
          id: element.right_id,
          code: element.right_code,
        },
        ...(entity_rights[element.entity_code]?.rights ?? []),
      ],
    };
  });
  if (!user?.entity_rights) {
    user.entity_rights = {};
  }
  user.entity_rights = entity_rights;
  return user;
}

export async function get_admin_token_user(token: string, otp: string) {
  const query = (
    (await db.query(GET_ADMIN_TOKEN_USER, [token, otp])) as any
  )[0];
  if (!query || !query[0]) {
    return null;
  }
  const user = query[0];
  let entity_rights: { [index: string]: EntityRight } = {};
  query.forEach((element: any) => {
    entity_rights[element.entity_code] = {
      id: element.id,
      code: element.entity_code,
      rights: [
        {
          id: element.right_id,
          code: element.right_code,
        },
        ...(entity_rights[element.entity_code]?.rights ?? []),
      ],
    };
  });
  if (!user?.entity_rights) {
    user.entity_rights = {};
  }
  user.entity_rights = entity_rights;
  await db.query(DELETE_ADMIN_LOGIN, [user.email]);
  return user;
}

export function generate_jwt(user: any) {
  const body = { id: user.id, email: user.email, name: user.name, is_admin: user.is_admin };
  return sign({ user: body }, config.get("jwt.secret"));
}

export async function update_user_with_temp_password(
  user: any,
  new_password: string
) {

  const user_id = user.id;

  const password = await bcrypt.hash(new_password, 12);

  await db.query(UPDATE_USER_WITH_TEMP_PASSWORD, [password, user_id]);
}

function generateToken() {
  let passwordLength = 64;
  const allowedCharacters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@!$";
  let tempPassword = "";
  for (let i = 0; i < passwordLength; i++) {
    tempPassword += allowedCharacters.charAt(
      Math.floor(Math.random() * allowedCharacters.length)
    );
  }
  // console.log(tempPassword)
  return tempPassword;
}

function generateOtp() {
  let passwordLength = 6;
  const allowedCharacters = "0123456789";
  let tempPassword = "";
  for (let i = 0; i < passwordLength; i++) {
    tempPassword += allowedCharacters.charAt(
      Math.floor(Math.random() * allowedCharacters.length)
    );
  }
  console.log(tempPassword)
  return tempPassword;
}

export async function send_admin_email_service(email: string) {
  const conn = await db.getConnection();

  try {
    conn.beginTransaction();

    const user = await get_user(email);
    if (!user) {
      throw getUnauthorized("User not found");
    }

    if (!user?.is_admin) {
      throw getUnauthorized("User is not an admin");
    }

    const token = generateToken();
    const token_expiry = new Date();
    token_expiry.setMinutes(token_expiry.getMinutes() + 10);
    console.log(token_expiry)
    const otp = generateOtp();

    await conn.query(UPDATE_ADMIN_LOGIN, [
      token,
      formatDate(token_expiry),
      otp,
      email,
    ]);

    const email_result = await resend.emails.send({
      from: "Support <support@nutrasupplements.in>",
      to: email,
      subject: "Admin OTP",
      text: `
        Use the below otp to continue:
        ${otp}
      `,
    });
    // console.log(otp);

    if (email_result.error) {
      throw email_result.error;
    }

    conn.commit();

    return token;
  } catch (err: NodeJS.ErrnoException | any) {
    conn.rollback();
    throw err;
  }
}

export async function send_reset_email_service(email: string) {
  const conn = await db.getConnection();

  try {
    conn.beginTransaction();

    const user = await get_user(email);
    if (!user) {
      throw getUnauthorized("User not found");
    }

    const token = generateToken();
    const token_expiry = new Date();
    token_expiry.setMinutes(token_expiry.getMinutes() + 10);

    await conn.query(UPDATE_RESET_TOKEN, [
      token,
      formatDate(token_expiry),
      email,
    ]);

    const email_result = await resend.emails.send({
      from: "Support <support@nutrasupplements.in>",
      to: email,
      subject: "Reset Password",
      text: `
        Follow the below link to reset password:
        ${config.get('frontend.url')}/reset-password?token=${token}
      `,
    });

    if (email_result.error) {
      throw email_result.error;
    }

    conn.commit();
  } catch (err: NodeJS.ErrnoException | any) {
    conn.rollback();
    throw err;
  }
}

export async function reset_password_service(
  token: string,
  new_password: string
) {
  const user = (await db.query(GET_USER_BY_RESET_TOKEN, [token]))[0];
  if (!user) {
    throw getUnauthorized("User not found");
  }

  const password = await bcrypt.hash(new_password, 12);
  await db.query(UPDATE_PASSWORD_BY_RESET_TOKEN, [token, password]);

  return user;
}

export async function clean_user_object(user: any) {
  user.password = undefined;
  user.entity_code = undefined;
  user.entity_id = undefined;
  user.right_id = undefined;
  user.right_code = undefined;
  return user;
}
